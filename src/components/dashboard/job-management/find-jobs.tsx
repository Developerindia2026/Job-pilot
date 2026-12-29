import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

import { Bookmark, Loader2, MapPin, Search, X } from "lucide-react";

import PageHeader from "../shared/PageHeader";
import { btnPrimary, btnSecondary, card, input } from "../shared/styles";
import JobDetails from "./find-jobs-ui/JobDetails";
import JobResultCard from "./find-jobs-ui/JobResultCard";
import JobsLoading from "./find-jobs-ui/JobsLoading";
import Pagination from "./find-jobs-ui/Pagination";

/*
  FIND JOBS (/dashboard/job-management/find-jobs)
  This file: loads the jobs from the backend, and puts the page together.
  The smaller parts (job card, job details, pagination) are in ./find-jobs-ui

  Desktop (1280px+): list on the left, details of the selected job on the right.
  Phones / tablets: only the list. Tapping a job opens its details in a panel.
*/

// ----------------------------------------
// JOB TYPE - NORMALIZED SERPAPI RESPONSE
// ----------------------------------------

export type Job = {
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

  const [location, setLocation] = useState(searchParams.get("location") || "");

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
  const [pageCache, setPageCache] = useState<
    Record<number, { jobs: Job[]; nextToken: string | null }>
  >({});

  // Phones / tablets: the panel with the job details
  const detailsPanel = useRef<HTMLDialogElement>(null);

  // Top of the results, to scroll back up after changing the page
  const resultsTop = useRef<HTMLDivElement>(null);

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

  const handlePageClick = (page: number) => {
    if (loading || page === currentPage) return;

    const cachedPage = pageCache[page];

    if (cachedPage) {
      setJobs(cachedPage.jobs);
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

  // Initial API call. Links like /find-jobs?q=React&location=Pune search for that straight away.
  // Empty values fall back to "Software Developer" and "India" inside fetchJobs.
  useEffect(() => {
    fetchJobs(keyword, location);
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
  // PAGE ACTIONS
  // ----------------------------------------

  const openJob = (id: string) => {
    setSelectedJobId(id);

    // On desktop the details are already next to the list
    const isDesktop = window.matchMedia("(min-width: 1280px)").matches;
    if (!isDesktop) detailsPanel.current?.showModal();
  };

  const changePage = (page: number) => {
    handlePageClick(page);
    resultsTop.current?.scrollIntoView();
  };

  // The backend gives a token when there is one more page after the newest one we loaded
  const newestLoadedPage = Math.max(1, ...Object.keys(pageCache).map(Number));
  const lastPage = pageCache[newestLoadedPage]?.nextToken
    ? newestLoadedPage + 1
    : newestLoadedPage;

  // ----------------------------------------
  // UI
  // ----------------------------------------

  return (
    <div className="min-w-0 space-y-5">
      <PageHeader
        title="Find Jobs"
        description="Discover opportunities from multiple job platforms in one place."
      />

      {/* ---------- Search ---------- */}
      <section className={`${card} p-4 sm:p-5`}>
        <form
          onSubmit={(e) => {
            e.preventDefault();

            setPageCache({});
            setCurrentPage(1);

            fetchJobs(
              keyword.trim() || "Software Developer",
              location.trim() || "India",
            );
          }}
          className="grid items-end gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-[1fr_1fr_auto]"
        >
          <div>
            <label
              htmlFor="job-keyword"
              className="mb-1.5 block text-sm font-medium text-slate-300"
            >
              What
            </label>
            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
              />
              <input
                id="job-keyword"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className={`${input} pl-10`}
                placeholder="Job title, skills or company"
                autoComplete="off"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="job-location"
              className="mb-1.5 block text-sm font-medium text-slate-300"
            >
              Where
            </label>
            <div className="relative">
              <MapPin
                size={17}
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500"
              />
              <input
                id="job-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className={`${input} pl-10`}
                placeholder="City, state or country"
                autoComplete="off"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`${btnPrimary} h-[42px] px-6 disabled:pointer-events-none disabled:opacity-60 sm:col-span-2 lg:col-span-1`}
          >
            {loading ? (
              <Loader2 size={17} className="animate-spin" />
            ) : (
              <Search size={17} />
            )}
            {loading ? "Searching..." : "Find jobs"}
          </button>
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
              className={input}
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
              className={input}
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

      {/* ---------- Results header ---------- */}
      {/* scroll-mt keeps it below the sticky top bar when we scroll to it */}
      <div
        ref={resultsTop}
        className="flex scroll-mt-20 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 className="text-lg font-semibold text-white">
            Job opportunities
          </h2>
          <p className="text-sm text-slate-500" role="status">
            {loading
              ? "Searching for jobs..."
              : `${filteredJobs.length} jobs on this page`}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={showSavedOnly}
            onClick={() => setShowSavedOnly(!showSavedOnly)}
            className={`${btnSecondary} flex-1 whitespace-nowrap aria-pressed:border-violet-500 aria-pressed:bg-violet-500/15 sm:flex-none`}
          >
            <Bookmark size={15} fill={showSavedOnly ? "currentColor" : "none"} />
            Saved ({savedJobs.length})
          </button>

          <div className="flex-1 sm:w-44 sm:flex-none">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort jobs"
              className={input}
            >
              <option className="bg-ink-900">Most relevant</option>
              <option className="bg-ink-900">Newest first</option>
            </select>
          </div>
        </div>
      </div>

      {/* ---------- Error ---------- */}
      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
        >
          {error}
          <button
            type="button"
            onClick={() =>
              fetchJobs(lastSearch.current.keyword, lastSearch.current.location)
            }
            className="font-semibold underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {/* ---------- Loading ---------- */}
      {loading && <JobsLoading />}

      {/* ---------- Results ---------- */}
      {!loading && selectedJob && (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          <div className="min-w-0 space-y-3">
            {filteredJobs.map((job) => (
              <JobResultCard
                key={job.id}
                job={job}
                selected={job.id === selectedJob.id}
                saved={savedJobs.includes(job.id)}
                onSelect={() => openJob(job.id)}
                onToggleSave={() => toggleSaveJob(job.id)}
              />
            ))}
          </div>

          {/* Desktop: details stay on screen while the list scrolls */}
          <aside
            key={selectedJob.id}
            className={`${card} sticky top-20 hidden max-h-[calc(100dvh-6rem)] min-w-0 overflow-y-auto [scrollbar-width:thin] xl:block`}
          >
            <JobDetails
              job={selectedJob}
              saved={savedJobs.includes(selectedJob.id)}
              onToggleSave={() => toggleSaveJob(selectedJob.id)}
            />
          </aside>
        </div>
      )}

      {/* Phones: panel from the bottom. Tablets: panel on the right.
          <dialog> is a built-in HTML popup: Escape closes it, and it keeps the keyboard focus inside. */}
      <dialog
        ref={detailsPanel}
        aria-label="Job details"
        onClick={(e) => {
          // a click on the dialog itself (not on its content) is a click on the dark background
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="fixed inset-x-0 top-auto bottom-0 h-[90dvh] max-h-none w-full max-w-none overflow-hidden rounded-t-2xl border border-white/10 bg-ink-900 text-slate-300 backdrop:bg-black/60 sm:top-0 sm:left-auto sm:h-dvh sm:w-[32rem] sm:rounded-none"
      >
        <div className="flex h-full flex-col">
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3 sm:px-6">
            <p className="text-sm font-semibold text-white">Job details</p>
            <button
              type="button"
              onClick={() => detailsPanel.current?.close()}
              aria-label="Close job details"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain">
            {selectedJob && (
              <JobDetails
                key={selectedJob.id}
                job={selectedJob}
                saved={savedJobs.includes(selectedJob.id)}
                onToggleSave={() => toggleSaveJob(selectedJob.id)}
              />
            )}
          </div>
        </div>
      </dialog>

      {/* ---------- Pagination ---------- */}
      {filteredJobs.length > 0 && (
        <Pagination
          currentPage={currentPage}
          lastPage={lastPage}
          loading={loading}
          onPageChange={changePage}
        />
      )}

      {/* ---------- Empty ---------- */}
      {!loading && !error && filteredJobs.length === 0 && (
        <div
          className={`${card} flex flex-col items-center px-5 py-16 text-center`}
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <Search size={24} />
          </span>
          <h3 className="mt-4 font-semibold text-white">
            {showSavedOnly ? "No saved jobs on this page" : "No jobs found"}
          </h3>
          <p className="mt-2 text-sm text-slate-400">
            {showSavedOnly
              ? "Use the bookmark icon on a job to save it."
              : "We couldn't find jobs matching your search."}
          </p>
          <button
            type="button"
            onClick={() => {
              setKeyword("");
              setLocation("");
              setWorkMode("All");
              setJobType("All");
              setShowSavedOnly(false);
            }}
            className={`${btnSecondary} mt-5`}
          >
            <X size={14} /> Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
