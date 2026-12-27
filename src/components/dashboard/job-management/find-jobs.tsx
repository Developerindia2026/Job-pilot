import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

import {
  Search,
  MapPin,
  Building2,
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  Clock3,
  Banknote,
  CalendarDays,
  ExternalLink,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  X,
} from "lucide-react";

import PageHeader from "../shared/PageHeader";

// ----------------------------------------
// JOB TYPE - NORMALIZED SERPAPI RESPONSE
// ----------------------------------------

type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  experience: string;
  jobType: string;
  workMode: string;
  postedAt: string;
  source: string;
  description: string;
  skills: string[];
  responsibilities: string[];
  requirements: string[];
  applyLink: string;
  logo: string;
};

type SerpJob = {
  job_id?: string;
  title?: string;
  company_name?: string;
  location?: string;
  via?: string;
  description?: string;
  thumbnail?: string;
  detected_extensions?: {
    posted_at?: string;
    schedule_type?: string;
    salary?: string;
    work_from_home?: boolean;
    qualifications?: string[];
    [key: string]: unknown;
  };
  extensions?: string[];
  apply_options?: {
    title?: string;
    link?: string;
  }[];
  job_highlights?: {
    title?: string;
    items?: string[];
  }[];
};

// ----------------------------------------
// NORMALIZE SERPAPI JOB DATA
// ----------------------------------------

const normalizeJob = (job: SerpJob, index: number): Job => {
  const extensions = job.detected_extensions || {};

  const highlights = job.job_highlights || [];

  const responsibilities =
    highlights.find((item) => item.title?.toLowerCase().includes("responsibil"))
      ?.items || [];

  const requirements =
    highlights.find((item) =>
      ["qualification", "requirement"].some((word) =>
        item.title?.toLowerCase().includes(word),
      ),
    )?.items || [];

  const skills = [
    ...new Set(
      highlights
        .filter((item) =>
          /qualification|requirement|skill/i.test(item.title || ""),
        )
        .flatMap((item) => item.items || []),
    ),
  ];

  return {
    id:
      job.job_id ||
      job.apply_options?.[0]?.link ||
      `${job.company_name || "company"}-${job.title || "job"}-${index}`,

    title: job.title || "Untitled Position",

    company: job.company_name || "Company not specified",

    location: job.location || "Location not specified",

    salary: extensions.salary || "Salary not disclosed",

    experience: "Not specified",

    jobType: extensions.schedule_type || "Not specified",

    workMode: extensions.work_from_home ? "Remote" : "Not specified",

    postedAt: extensions.posted_at || "Date not specified",

    source: job.via || "Google Jobs",

    description: job.description || "No description available.",

    skills,

    responsibilities,

    requirements,

    applyLink: job.apply_options?.[0]?.link || "",

    logo: job.thumbnail || "",
  };
};

// ----------------------------------------
// MAIN COMPONENT
// ----------------------------------------

export default function FindJobs() {
  const key = import.meta.env.VITE_FRONTKEY;

  const [searchParams] = useSearchParams();

  const [jobs, setJobs] = useState<Job[]>([]);

  const [keyword, setKeyword] = useState(searchParams.get("q") || "");

  const [location, setLocation] = useState("");

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [selectedJobId, setSelectedJobId] = useState("");

  const [savedJobs, setSavedJobs] = useState<string[]>([]);

  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const [workMode, setWorkMode] = useState("All");

  const [jobType, setJobType] = useState("All");

  const [sortBy, setSortBy] = useState("Most relevant");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [pageCache, setPageCache] = useState<
    Record<number, { jobs: Job[]; nextToken: string | null }>
  >({});

  // Keep the last submitted search for retry. Typing does not change it.
  const lastSearch = useRef({
    keyword: "Software Developer",
    location: "India",
  });

  // ----------------------------------------
  // FETCH JOBS FROM BACKEND
  // ----------------------------------------

  const fetchJobs = async (
    searchKeyword = "Software Developer",
    searchLocation = "India",
    token: string | null = null,
    page = 1,
  ) => {
    const normalizedKeyword = searchKeyword.trim() || "Software Developer";
    const normalizedLocation = searchLocation.trim() || "India";

    lastSearch.current = {
      keyword: normalizedKeyword,
      location: normalizedLocation,
    };

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${key}/dashboard/job-management/find-jobs`,
        {
          params: {
            q: normalizedKeyword,
            location: normalizedLocation,
            ...(token && { next_page_token: token }),
          },
          withCredentials: true,
        },
      );

      const jobsArray = response.data?.data;

      if (!Array.isArray(jobsArray)) {
        throw new Error("Invalid jobs response");
      }

      const formattedJobs = jobsArray.map((job: SerpJob, index: number) =>
        normalizeJob(job, index),
      );

      const newNextToken = response.data?.next_page_token || null;

      setJobs(formattedJobs);
      setSelectedJobId(formattedJobs[0]?.id || "");
      setCurrentPage(page);
      setNextPageToken(newNextToken);

      setPageCache((previous) => ({
        ...(page === 1 ? {} : previous),
        [page]: {
          jobs: formattedJobs,
          nextToken: newNextToken,
        },
      }));
    } catch (err) {
      console.error("Fetch Jobs Error:", err);
      setError("Unable to fetch jobs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleNextPage = () => {
    if (loading) return;
    handlePageClick(currentPage + 1);
  };

  const handlePageClick = (page: number) => {
    if (loading || page === currentPage) return;

    const cachedPage = pageCache[page];

    if (cachedPage) {
      setJobs(cachedPage.jobs);
      setNextPageToken(cachedPage.nextToken);
      setCurrentPage(page);
      setSelectedJobId(cachedPage.jobs[0]?.id || "");
      setError("");
      return;
    }

    // Fetch only the next sequential page because SerpApi uses page tokens.
    const previousPage = pageCache[page - 1];
    if (previousPage?.nextToken) {
      fetchJobs(
        lastSearch.current.keyword,
        lastSearch.current.location,
        previousPage.nextToken,
        page,
      );
    }
  };

  const handlePreviousPage = () => {
    if (currentPage <= 1 || loading) return;
    handlePageClick(currentPage - 1);
  };

  // Initial API call
  useEffect(() => {
    fetchJobs("Software Developer", "India");
  }, []);

  // ----------------------------------------
  // FILTER JOBS
  // ----------------------------------------

  const filteredJobs = useMemo(() => {
    let filtered = jobs.filter((job) => {
      const matchesWorkMode = workMode === "All" || job.workMode === workMode;

      const matchesJobType =
        jobType === "All" ||
        job.jobType.toLowerCase() === jobType.toLowerCase();

      const matchesSaved = !showSavedOnly || savedJobs.includes(job.id);

      return matchesWorkMode && matchesJobType && matchesSaved;
    });

    if (sortBy === "Newest first") {
      filtered = [...filtered].reverse();
    }

    return filtered;
  }, [jobs, workMode, jobType, showSavedOnly, savedJobs, sortBy]);

  // ----------------------------------------
  // SELECTED JOB
  // ----------------------------------------

  const selectedJob =
    filteredJobs.find((job) => job.id === selectedJobId) || filteredJobs[0];

  // ----------------------------------------
  // SAVE JOB
  // ----------------------------------------

  const toggleSaveJob = (id: string) => {
    setSavedJobs((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id],
    );
  };

  // ----------------------------------------
  // STYLING
  // ----------------------------------------

  const panel = "rounded-xl border border-white/[0.08] bg-[#10111c]";

  const field =
    "h-11 w-full rounded-lg border border-white/10 bg-[#0b0c16] px-3 text-sm text-slate-200 outline-none focus:border-violet-500";

  const secondaryButton =
    "flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm text-slate-300 transition hover:border-violet-500/40 hover:text-white";

  // ----------------------------------------
  // UI
  // ----------------------------------------

  return (
    <div className="min-w-0 space-y-5 text-slate-100">
      <PageHeader
        title="Find Jobs"
        description="Discover opportunities from multiple job platforms in one place."
      />

      {/* SEARCH PANEL */}

      <section className={`${panel} p-4 sm:p-5`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();

            setPageCache({});
            setCurrentPage(1);
            setNextPageToken(null);

            fetchJobs(
              keyword.trim() || "Software Developer",
              location.trim() || "India",
            );
          }}
          className="grid grid-cols-1 items-end gap-3 sm:gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
        >
          <div className="min-w-0">
            <label
              htmlFor="job-keyword"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              What
            </label>

            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="job-keyword"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className={`${field} pl-10`}
                placeholder="Job title, skills or company"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="job-location"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              Where
            </label>

            <div className="relative">
              <MapPin
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="job-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={`${field} pl-10`}
                placeholder="City, state or country"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="min-w-0 md:pb-0">
            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:ring-offset-2 focus:ring-offset-[#10111c] disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
            >
              {loading ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Search size={17} />
              )}

              {loading ? "Searching..." : "Find jobs"}
            </button>
          </div>
        </form>

        {/* FILTERS */}

        {/* <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.07] pt-4 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs text-slate-400">
              Work mode
            </label>

            <select
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value)}
              className={field}
            >
              <option value="All">All work modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs text-slate-400">
              Job type
            </label>

            <select
              value={jobType}
              onChange={(e) => setJobType(e.target.value)}
              className={field}
            >
              <option value="All">All job types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>
          </div>
        </div> */}
      </section>

      {/* RESULTS HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Job opportunities
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {loading
              ? "Searching for jobs..."
              : `${filteredJobs.length} jobs found`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowSavedOnly(!showSavedOnly)}
            className={secondaryButton}
          >
            <Bookmark size={15} />
            Saved ({savedJobs.length})
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-10 rounded-lg border border-white/10 bg-[#10111c] px-3 text-xs text-slate-300"
          >
            <option>Most relevant</option>
            <option>Newest first</option>
          </select>
        </div>
      </div>

      {/* ERROR STATE */}

      {error && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm text-red-300">
          {error}
          <button
            type="button"
            onClick={() =>
              fetchJobs(lastSearch.current.keyword, lastSearch.current.location)
            }
            className="ml-3 font-semibold text-violet-300 underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {/* JOB RESULTS */}

      {filteredJobs.length > 0 && (
        <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          {/* LEFT JOB LIST */}

          <div className="min-w-0 space-y-3 xl:max-h-[780px] xl:overflow-y-auto xl:pr-2">
            {filteredJobs.map((job) => (
              <article
                key={job.id}
                onClick={() => setSelectedJobId(job.id)}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  selectedJob?.id === job.id
                    ? "border-violet-500/50 bg-violet-500/[0.07]"
                    : "border-white/[0.08] bg-[#10111c] hover:border-white/20"
                }`}
              >
                {/* COMPANY */}

                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
                      {job.logo ? (
                        <img
                          src={job.logo}
                          alt={job.company}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <Building2 size={20} className="text-violet-300" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-semibold text-violet-300 sm:text-base">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-200">
                        {job.company}
                      </p>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                        <MapPin size={13} />
                        {job.location}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSaveJob(job.id);
                    }}
                    className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-violet-500/10 hover:text-violet-300"
                  >
                    {savedJobs.includes(job.id) ? (
                      <BookmarkCheck size={18} className="text-violet-400" />
                    ) : (
                      <Bookmark size={18} />
                    )}
                  </button>
                </div>

                {/* SALARY */}

                <div className="mt-4 flex items-center gap-2">
                  <Banknote size={16} className="text-slate-400" />

                  <span className="text-sm font-semibold text-slate-200">
                    {job.salary}
                  </span>
                </div>

                {/* TAGS */}

                <div className="mt-3 flex flex-wrap gap-2">
                  {[job.jobType, job.workMode]
                    .filter((value) => value !== "Not specified")
                    .map((value) => (
                      <span
                        key={value}
                        className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2 py-1 text-[11px] text-slate-300"
                      >
                        {value}
                      </span>
                    ))}
                </div>

                {/* DESCRIPTION */}

                <p className="mt-4 line-clamp-3 text-xs leading-6 text-slate-400">
                  {job.description}
                </p>

                {/* FOOTER */}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                  <span className="text-[11px] text-slate-500">
                    {job.postedAt} · {job.source}
                  </span>

                  <span className="flex items-center gap-1 text-xs font-medium text-violet-300">
                    View details
                    <ArrowUpRight size={13} />
                  </span>
                </div>
              </article>
            ))}
          </div>

          {/* RIGHT JOB DETAILS */}

          {selectedJob && (
            <div className="min-w-0 overflow-hidden rounded-xl border border-white/[0.08] bg-[#10111c] xl:sticky xl:top-4">
              <div className="max-h-none overflow-y-visible p-4 sm:p-5 xl:max-h-[780px] xl:overflow-y-auto">
                {/* HEADER */}

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-bold text-white sm:text-xl">
                      {selectedJob.title}
                    </h2>

                    <p className="mt-2 text-sm text-slate-200">
                      {selectedJob.company}
                    </p>

                    <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin size={14} />
                      {selectedJob.location}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleSaveJob(selectedJob.id)}
                    className="shrink-0 rounded-lg border border-white/10 p-2.5 text-slate-400 hover:text-violet-300"
                  >
                    {savedJobs.includes(selectedJob.id) ? (
                      <BookmarkCheck size={19} className="text-violet-400" />
                    ) : (
                      <Bookmark size={19} />
                    )}
                  </button>
                </div>

                {/* ACTIONS */}

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    disabled={!selectedJob.applyLink}
                    onClick={() =>
                      window.open(
                        selectedJob.applyLink,
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                    className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Apply now
                    <ExternalLink size={15} />
                  </button>

                  <button
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: selectedJob.title,
                          text: `${selectedJob.title} at ${selectedJob.company}`,
                          url: selectedJob.applyLink,
                        });
                      } else {
                        navigator.clipboard.writeText(selectedJob.applyLink);
                      }
                    }}
                    className={secondaryButton}
                  >
                    Share job
                  </button>
                </div>

                <div className="my-5 border-t border-white/[0.08]" />

                {/* OVERVIEW */}

                <section>
                  <h3 className="text-sm font-semibold text-white">
                    Job overview
                  </h3>

                  <div className="mt-4 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <Banknote size={17} className="text-violet-400" />

                      <div>
                        <p className="text-xs text-slate-500">Salary</p>

                        <p className="mt-1 text-sm text-slate-200">
                          {selectedJob.salary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <BriefcaseBusiness
                        size={17}
                        className="text-violet-400"
                      />

                      <div>
                        <p className="text-xs text-slate-500">
                          Employment type
                        </p>

                        <p className="mt-1 text-sm text-slate-200">
                          {selectedJob.jobType}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock3 size={17} className="text-violet-400" />

                      <div>
                        <p className="text-xs text-slate-500">Work mode</p>

                        <p className="mt-1 text-sm text-slate-200">
                          {selectedJob.workMode}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CalendarDays size={17} className="text-violet-400" />

                      <div>
                        <p className="text-xs text-slate-500">Date posted</p>

                        <p className="mt-1 text-sm text-slate-200">
                          {selectedJob.postedAt}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                {/* DESCRIPTION */}

                <section className="mt-6 border-t border-white/[0.08] pt-5">
                  <h3 className="text-sm font-semibold text-white">
                    Full job description
                  </h3>

                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-400">
                    {selectedJob.description}
                  </p>
                </section>

                {/* RESPONSIBILITIES */}

                {selectedJob.responsibilities.length > 0 && (
                  <section className="mt-6">
                    <h3 className="text-sm font-semibold text-white">
                      Key responsibilities
                    </h3>

                    <ul className="mt-3 space-y-3">
                      {selectedJob.responsibilities.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2.5 text-sm leading-6 text-slate-400"
                        >
                          <CheckCircle2
                            size={15}
                            className="mt-1 shrink-0 text-violet-400"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* REQUIREMENTS */}

                {selectedJob.requirements.length > 0 && (
                  <section className="mt-6">
                    <h3 className="text-sm font-semibold text-white">
                      Requirements
                    </h3>

                    <ul className="mt-3 space-y-3">
                      {selectedJob.requirements.map((item, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2.5 text-sm leading-6 text-slate-400"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {/* SKILLS */}

                {selectedJob.skills.length > 0 && (
                  <section className="mt-6">
                    <h3 className="text-sm font-semibold text-white">
                      Job requirements / skills
                    </h3>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {selectedJob.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="rounded-md border border-violet-500/20 bg-violet-500/[0.08] px-3 py-1.5 text-xs text-violet-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {/* SOURCE */}

                <section className="mt-6 rounded-lg border border-white/[0.07] bg-[#0b0c16] p-4">
                  <p className="text-[11px] text-slate-500">
                    Job listing source
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-200">
                    {selectedJob.source}
                  </p>
                </section>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PAGINATION */}

      {filteredJobs.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <button
            type="button"
            onClick={handlePreviousPage}
            disabled={currentPage === 1 || loading}
            className="flex h-10 items-center gap-1 rounded-lg border border-white/10 px-3 text-sm text-slate-300 transition hover:border-violet-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          {(() => {
            const cachedPages = Object.keys(pageCache).map(Number);
            const highestCachedPage = Math.max(1, ...cachedPages);
            const lastVisiblePage = pageCache[highestCachedPage]?.nextToken
              ? highestCachedPage + 1
              : highestCachedPage;
            const firstVisiblePage = Math.max(
              1,
              Math.min(currentPage - 1, lastVisiblePage - 2),
            );
            const pages = Array.from(
              { length: Math.min(3, lastVisiblePage) },
              (_, index) => firstVisiblePage + index,
            ).filter((page) => page <= lastVisiblePage);

            return (
              <>
                {pages.map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => handlePageClick(page)}
                    disabled={loading}
                    aria-current={currentPage === page ? "page" : undefined}
                    className={`h-10 min-w-10 rounded-lg border px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      currentPage === page
                        ? "border-violet-500 bg-violet-600 text-white"
                        : "border-white/10 text-slate-300 hover:border-violet-500 hover:text-white"
                    }`}
                  >
                    {page}
                  </button>
                ))}

                {lastVisiblePage > pages[pages.length - 1] && (
                  <MoreHorizontal size={18} className="text-slate-500" />
                )}
              </>
            );
          })()}

          <button
            type="button"
            onClick={handleNextPage}
            disabled={
              loading || (!pageCache[currentPage]?.nextToken && !nextPageToken)
            }
            className="flex h-10 items-center gap-1 rounded-lg border border-white/10 px-3 text-sm text-slate-300 transition hover:border-violet-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            More
            <MoreHorizontal size={15} />
          </button>

          <button
            type="button"
            onClick={handleNextPage}
            disabled={
              loading || (!pageCache[currentPage]?.nextToken && !nextPageToken)
            }
            className="flex h-10 items-center gap-1 rounded-lg border border-white/10 px-3 text-sm text-slate-300 transition hover:border-violet-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* EMPTY STATE */}

      {!loading && !error && filteredJobs.length === 0 && (
        <div className={`${panel} px-5 py-16 text-center`}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]">
            <Search size={25} className="text-slate-400" />
          </div>

          <h3 className="mt-4 font-semibold text-white">No jobs found</h3>

          <p className="mt-2 text-sm text-slate-400">
            We couldn't find jobs matching your search.
          </p>

          <button
            onClick={() => {
              setKeyword("");
              setLocation("");
              setWorkMode("All");
              setJobType("All");
              setShowSavedOnly(false);
            }}
            className="mt-5 text-sm font-semibold text-violet-400"
          >
            <X size={14} className="mr-1 inline" />
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
