import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import {
  Search,
  MapPin,
  SlidersHorizontal,
  Building2,
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  Clock3,
  Banknote,
  CalendarDays,
  Mail,
  ExternalLink,
  Share2,
  CheckCircle2,
  X,
  ArrowUpRight,
} from "lucide-react";

import PageHeader from "../shared/PageHeader";

// --------------------------------------------------
// JOB DATA TYPE
// --------------------------------------------------

type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  salaryMin: number;
  experience: string;
  jobType: string;
  workMode: string;
  postedAt: string;
  postedDays: number;
  source: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
};

// --------------------------------------------------
// SAMPLE JOB DATA
// --------------------------------------------------

const JOBS: Job[] = [
  {
    id: "1",
    title: "Frontend Developer",
    company: "Tech Mahindra",
    location: "Noida, Uttar Pradesh",
    salary: "₹4 - 7 LPA",
    salaryMin: 4,
    experience: "1-2 years",
    jobType: "Full-time",
    workMode: "Hybrid",
    postedAt: "2 days ago",
    postedDays: 2,
    source: "LinkedIn",
    description:
      "We are looking for a passionate Frontend Developer to join our engineering team. The ideal candidate should have experience building responsive web applications using React.js and modern JavaScript. You will work closely with designers and backend developers to deliver high-quality digital products.",
    responsibilities: [
      "Develop responsive and interactive web applications.",
      "Build reusable components using React.js.",
      "Integrate REST APIs with frontend applications.",
      "Optimize application performance and loading speed.",
      "Collaborate with designers and backend developers.",
    ],
    requirements: [
      "1-2 years of frontend development experience.",
      "Strong understanding of JavaScript and React.js.",
      "Knowledge of HTML, CSS and Tailwind CSS.",
      "Experience working with REST APIs.",
      "Familiarity with Git and GitHub.",
    ],
    skills: ["React.js", "JavaScript", "HTML", "CSS", "Tailwind CSS"],
  },
  {
    id: "2",
    title: "MERN Stack Developer",
    company: "Cognizant",
    location: "Gurugram, Haryana",
    salary: "₹5 - 9 LPA",
    salaryMin: 5,
    experience: "1-3 years",
    jobType: "Full-time",
    workMode: "On-site",
    postedAt: "1 day ago",
    postedDays: 1,
    source: "Naukri",
    description:
      "Cognizant is looking for a MERN Stack Developer to develop and maintain modern web applications. The candidate will be responsible for frontend development, backend APIs and database integration.",
    responsibilities: [
      "Develop applications using the MERN stack.",
      "Create and maintain RESTful APIs.",
      "Implement authentication and authorization.",
      "Manage MongoDB databases and queries.",
      "Write maintainable and reusable code.",
    ],
    requirements: [
      "Experience with React.js and Node.js.",
      "Good understanding of Express.js and MongoDB.",
      "Knowledge of JavaScript ES6+.",
      "Understanding of JWT authentication.",
    ],
    skills: ["React.js", "Node.js", "Express.js", "MongoDB", "JWT"],
  },
  {
    id: "3",
    title: "React.js Developer",
    company: "Infosys",
    location: "Bengaluru, Karnataka",
    salary: "₹4.5 - 8 LPA",
    salaryMin: 4.5,
    experience: "1-2 years",
    jobType: "Full-time",
    workMode: "Remote",
    postedAt: "Today",
    postedDays: 0,
    source: "Indeed",
    description:
      "We are hiring a React.js Developer to build scalable frontend applications. The candidate should have practical knowledge of React hooks, component architecture and responsive design.",
    responsibilities: [
      "Build modern frontend interfaces.",
      "Create reusable React components.",
      "Integrate backend APIs.",
      "Improve frontend performance.",
    ],
    requirements: [
      "Experience with React.js.",
      "Knowledge of JavaScript and CSS.",
      "Understanding of responsive web design.",
      "Experience with Git.",
    ],
    skills: ["React.js", "JavaScript", "CSS", "HTML", "Git"],
  },
  {
    id: "4",
    title: "Junior Software Engineer",
    company: "Wipro",
    location: "Delhi, India",
    salary: "₹3.5 - 6 LPA",
    salaryMin: 3.5,
    experience: "Fresher",
    jobType: "Full-time",
    workMode: "On-site",
    postedAt: "3 days ago",
    postedDays: 3,
    source: "Foundit",
    description:
      "An opportunity for an aspiring software engineer to work with an experienced development team. The candidate will contribute to software development, testing and maintenance activities.",
    responsibilities: [
      "Write and maintain application code.",
      "Debug and troubleshoot software issues.",
      "Participate in code reviews.",
      "Work with team members on development tasks.",
    ],
    requirements: [
      "Knowledge of JavaScript or another programming language.",
      "Basic database knowledge.",
      "Understanding of software development fundamentals.",
      "Good problem-solving skills.",
    ],
    skills: ["JavaScript", "SQL", "HTML", "CSS", "Git"],
  },
  {
    id: "5",
    title: "Next.js Developer",
    company: "Innovaccer",
    location: "Noida, Uttar Pradesh",
    salary: "₹6 - 10 LPA",
    salaryMin: 6,
    experience: "2-3 years",
    jobType: "Full-time",
    workMode: "Hybrid",
    postedAt: "4 days ago",
    postedDays: 4,
    source: "LinkedIn",
    description:
      "We are seeking a Next.js Developer to build high-performance web applications. You will work with modern React architecture, server-side rendering and API integrations.",
    responsibilities: [
      "Develop production-ready Next.js applications.",
      "Build reusable UI components.",
      "Implement server-side rendering.",
      "Optimize application performance and SEO.",
    ],
    requirements: [
      "Experience with Next.js and React.js.",
      "Strong JavaScript and TypeScript knowledge.",
      "Understanding of API integration.",
      "Knowledge of frontend architecture.",
    ],
    skills: ["Next.js", "React.js", "TypeScript", "Node.js", "SEO"],
  },
  {
    id: "6",
    title: "Backend Developer - Node.js",
    company: "Paytm",
    location: "Noida, Uttar Pradesh",
    salary: "₹5 - 9 LPA",
    salaryMin: 5,
    experience: "1-3 years",
    jobType: "Full-time",
    workMode: "On-site",
    postedAt: "5 days ago",
    postedDays: 5,
    source: "Indeed",
    description:
      "Join our backend engineering team to develop reliable and scalable APIs. You will work on server-side application development, database management and API optimization.",
    responsibilities: [
      "Develop backend APIs using Node.js.",
      "Design and maintain database models.",
      "Implement secure authentication.",
      "Optimize backend application performance.",
    ],
    requirements: [
      "Good knowledge of Node.js and Express.js.",
      "Experience with MongoDB.",
      "Understanding of REST API development.",
      "Knowledge of authentication and security.",
    ],
    skills: ["Node.js", "Express.js", "MongoDB", "REST API", "JWT"],
  },
  {
    id: "7",
    title: "Web Developer Intern",
    company: "Zomato",
    location: "Gurugram, Haryana",
    salary: "₹15K - 25K / month",
    salaryMin: 1.8,
    experience: "Fresher",
    jobType: "Internship",
    workMode: "Hybrid",
    postedAt: "Today",
    postedDays: 0,
    source: "Naukri",
    description:
      "An internship opportunity for aspiring web developers to work with an engineering team and gain practical experience in frontend development.",
    responsibilities: [
      "Assist in developing frontend components.",
      "Fix UI issues and improve responsiveness.",
      "Integrate APIs into web applications.",
      "Learn and follow development practices.",
    ],
    requirements: [
      "Basic HTML, CSS and JavaScript knowledge.",
      "Familiarity with React.js.",
      "Good communication skills.",
      "Willingness to learn.",
    ],
    skills: ["HTML", "CSS", "JavaScript", "React.js", "Git"],
  },
  {
    id: "8",
    title: "Full Stack Developer",
    company: "HCLTech",
    location: "Pune, Maharashtra",
    salary: "₹7 - 12 LPA",
    salaryMin: 7,
    experience: "2-3 years",
    jobType: "Full-time",
    workMode: "Remote",
    postedAt: "1 week ago",
    postedDays: 7,
    source: "LinkedIn",
    description:
      "We are looking for an experienced Full Stack Developer to develop and maintain scalable web applications using modern frontend and backend technologies.",
    responsibilities: [
      "Develop full-stack web applications.",
      "Build backend services and REST APIs.",
      "Integrate frontend with backend services.",
      "Maintain application quality and performance.",
    ],
    requirements: [
      "Experience with React.js and Node.js.",
      "Knowledge of MongoDB.",
      "Understanding of application architecture.",
      "Experience with Git.",
    ],
    skills: ["React.js", "Node.js", "MongoDB", "TypeScript", "Git"],
  },
];

// --------------------------------------------------
// MAIN COMPONENT
// --------------------------------------------------

export default function FindJobs() {
  const [searchParams] = useSearchParams();

  const [keyword, setKeyword] = useState(searchParams.get("q") ?? "");
  const [location, setLocation] = useState("");

  const [workMode, setWorkMode] = useState("All");
  const [jobType, setJobType] = useState("All");
  const [experience, setExperience] = useState("All");
  const [datePosted, setDatePosted] = useState("Any time");
  const [salary, setSalary] = useState("Any salary");

  const [sortBy, setSortBy] = useState("Most relevant");

  const [selectedJobId, setSelectedJobId] = useState("1");
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // --------------------------------------------------
  // FILTER JOBS
  // --------------------------------------------------

  const fetchJobs = async () => {
    try {
      const response = await axios.get(`https://jobicy.com/api/jobs/`);
      console.log(response.data.jobs[0]);
    } catch (error) {
      console.log(error);
      alert(`internal server error in fetch job`);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filteredJobs = JOBS.filter((job) => {
    const searchText =
      `${job.title} ${job.company} ${job.skills.join(" ")}`.toLowerCase();

    const matchesKeyword = searchText.includes(keyword.toLowerCase());

    const matchesLocation = job.location
      .toLowerCase()
      .includes(location.toLowerCase());

    const matchesWorkMode = workMode === "All" || job.workMode === workMode;

    const matchesJobType = jobType === "All" || job.jobType === jobType;

    const matchesExperience =
      experience === "All" || job.experience === experience;

    const matchesDate =
      datePosted === "Any time" ||
      (datePosted === "Last 24 hours" && job.postedDays === 0) ||
      (datePosted === "Last 3 days" && job.postedDays <= 3) ||
      (datePosted === "Last 7 days" && job.postedDays <= 7);

    const matchesSalary =
      salary === "Any salary" ||
      (salary === "Above 5 LPA" && job.salaryMin >= 5) ||
      (salary === "Above 8 LPA" && job.salaryMin >= 8);

    const matchesSaved = !showSavedOnly || savedJobs.includes(job.id);

    return (
      matchesKeyword &&
      matchesLocation &&
      matchesWorkMode &&
      matchesJobType &&
      matchesExperience &&
      matchesDate &&
      matchesSalary &&
      matchesSaved
    );
  });

  // --------------------------------------------------
  // SORT JOBS
  // --------------------------------------------------

  const results = [...filteredJobs].sort((a, b) => {
    if (sortBy === "Newest first") {
      return a.postedDays - b.postedDays;
    }

    return 0;
  });

  // Selected job
  const selectedJob =
    results.find((job) => job.id === selectedJobId) ?? results[0];

  // --------------------------------------------------
  // DARK THEME CLASSES
  // --------------------------------------------------

  const panel = "rounded-xl border border-white/[0.08] bg-[#10111c]";

  const field =
    "h-10 w-full rounded-lg border border-white/10 bg-[#0b0c16] px-3 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10";

  const secondaryButton =
    "flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:border-violet-500/40 hover:bg-violet-500/10 hover:text-white";

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="min-w-0 space-y-5 text-slate-100">
      {/* PAGE HEADER */}

      <PageHeader
        title="Find Jobs"
        description="Discover opportunities from multiple job platforms in one place."
      />

      {/* SEARCH AND FILTER PANEL */}

      <section className={`${panel} p-4 sm:p-5`}>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_1fr_auto]"
        >
          {/* KEYWORD */}

          <div className="min-w-0">
            <label className="mb-2 block text-xs font-medium text-slate-400">
              What
            </label>

            <div className="relative">
              <Search
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Job title, skills or company"
                className={`${field} h-11 pl-10`}
              />
            </div>
          </div>

          {/* LOCATION */}

          <div className="min-w-0">
            <label className="mb-2 block text-xs font-medium text-slate-400">
              Where
            </label>

            <div className="relative">
              <MapPin
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, state or remote"
                className={`${field} h-11 pl-10`}
              />
            </div>
          </div>

          {/* SEARCH BUTTON */}

          <div className="flex items-end">
            <button
              type="submit"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 px-6 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:brightness-110 md:w-auto"
            >
              <Search size={17} />
              Find jobs
            </button>
          </div>
        </form>

        {/* FILTERS - ALWAYS OPEN */}

        <div className="mt-5 border-t border-white/[0.07] pt-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <SlidersHorizontal size={17} className="text-violet-400" />

              <h3 className="text-sm font-semibold text-slate-200">
                Refine your search
              </h3>

              <span className="rounded-md bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium text-violet-300">
                FILTERS
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setKeyword("");
                setLocation("");
                setWorkMode("All");
                setJobType("All");
                setExperience("All");
                setDatePosted("Any time");
                setSalary("Any salary");
                setSortBy("Most relevant");
                setShowSavedOnly(false);
              }}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-violet-300"
            >
              <X size={14} />
              Clear all filters
            </button>
          </div>

          {/* FILTER GRID */}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs text-slate-400">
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

            <div className="min-w-0">
              <label className="mb-1.5 block text-xs text-slate-400">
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

            <div className="min-w-0">
              <label className="mb-1.5 block text-xs text-slate-400">
                Experience
              </label>

              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className={field}
              >
                <option value="All">Any experience</option>
                <option value="Fresher">Fresher</option>
                <option value="1-2 years">1-2 years</option>
                <option value="1-3 years">1-3 years</option>
                <option value="2-3 years">2-3 years</option>
              </select>
            </div>

            <div className="min-w-0">
              <label className="mb-1.5 block text-xs text-slate-400">
                Date posted
              </label>

              <select
                value={datePosted}
                onChange={(e) => setDatePosted(e.target.value)}
                className={field}
              >
                <option>Any time</option>
                <option>Last 24 hours</option>
                <option>Last 3 days</option>
                <option>Last 7 days</option>
              </select>
            </div>

            <div className="min-w-0">
              <label className="mb-1.5 block text-xs text-slate-400">
                Minimum salary
              </label>

              <select
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                className={field}
              >
                <option>Any salary</option>
                <option>Above 5 LPA</option>
                <option>Above 8 LPA</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS HEADER */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Job opportunities
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {results.length} jobs matching your search
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSavedOnly(!showSavedOnly)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
              showSavedOnly
                ? "border-violet-500/40 bg-violet-500/10 text-violet-300"
                : "border-white/10 bg-[#10111c] text-slate-400 hover:text-white"
            }`}
          >
            <Bookmark size={14} />
            Saved ({savedJobs.length})
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-9 max-w-[145px] rounded-lg border border-white/10 bg-[#10111c] px-2 text-xs text-slate-300 outline-none focus:border-violet-500"
          >
            <option>Most relevant</option>
            <option>Newest first</option>
          </select>
        </div>
      </div>

      {/* JOB RESULTS */}

      {results.length > 0 ? (
        <div className="grid min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          {/* LEFT: JOB LIST */}

          <div className="min-w-0 space-y-3 xl:max-h-[780px] xl:overflow-y-auto xl:pr-2">
            {results.map((job) => (
              <article
                key={job.id}
                onClick={() => setSelectedJobId(job.id)}
                className={`cursor-pointer rounded-xl border p-4 transition-all ${
                  selectedJob?.id === job.id
                    ? "border-violet-500/50 bg-violet-500/[0.07] shadow-lg shadow-violet-950/10"
                    : "border-white/[0.08] bg-[#10111c] hover:border-white/20 hover:bg-[#141522]"
                }`}
              >
                {/* COMPANY AND TITLE */}

                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                      <Building2 size={20} className="text-violet-300" />
                    </div>

                    <div className="min-w-0">
                      <h3 className="break-words text-sm font-semibold text-violet-300 transition hover:text-violet-200 sm:text-base">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-sm font-medium text-slate-200">
                        {job.company}
                      </p>

                      <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-400">
                        <MapPin size={13} className="mt-0.5 shrink-0" />
                        {job.location}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    title="Save job"
                    onClick={(e) => {
                      e.stopPropagation();

                      setSavedJobs((previous) =>
                        previous.includes(job.id)
                          ? previous.filter((id) => id !== job.id)
                          : [...previous, job.id],
                      );
                    }}
                    className="shrink-0 rounded-lg border border-transparent p-2 text-slate-400 transition hover:border-violet-500/20 hover:bg-violet-500/10 hover:text-violet-300"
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
                  <Banknote size={16} className="shrink-0 text-slate-400" />

                  <span className="text-sm font-semibold text-slate-200">
                    {job.salary}
                  </span>
                </div>

                {/* JOB TAGS */}

                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2 py-1 text-[11px] text-slate-300">
                    {job.jobType}
                  </span>

                  <span className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2 py-1 text-[11px] text-slate-300">
                    {job.workMode}
                  </span>

                  <span className="rounded-md border border-white/[0.07] bg-white/[0.04] px-2 py-1 text-[11px] text-slate-300">
                    {job.experience}
                  </span>
                </div>

                {/* DESCRIPTION */}

                <p className="mt-4 line-clamp-2 text-xs leading-6 text-slate-400">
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

          {/* RIGHT: JOB DETAILS */}

          {selectedJob && (
            <div className="min-w-0 overflow-hidden rounded-xl border border-white/[0.08] bg-[#10111c] xl:sticky xl:top-4">
              <div className="max-h-none overflow-y-visible p-4 sm:p-5 xl:max-h-[780px] xl:overflow-y-auto">
                {/* JOB HEADER */}

                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="break-words text-lg font-bold leading-snug text-white sm:text-xl">
                      {selectedJob.title}
                    </h2>

                    <p className="mt-2 text-sm font-medium text-slate-200">
                      {selectedJob.company}
                    </p>

                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin size={14} />
                      {selectedJob.location}
                    </p>
                  </div>

                  <button
                    type="button"
                    title="Save job"
                    onClick={() =>
                      setSavedJobs((previous) =>
                        previous.includes(selectedJob.id)
                          ? previous.filter((id) => id !== selectedJob.id)
                          : [...previous, selectedJob.id],
                      )
                    }
                    className="shrink-0 rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-slate-400 transition hover:border-violet-500/40 hover:text-violet-300"
                  >
                    {savedJobs.includes(selectedJob.id) ? (
                      <BookmarkCheck size={19} className="text-violet-400" />
                    ) : (
                      <Bookmark size={19} />
                    )}
                  </button>
                </div>

                {/* ACTION BUTTONS */}

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      alert(
                        `Application action for ${selectedJob.title} at ${selectedJob.company}. Connect the original application URL to enable real applications.`,
                      )
                    }
                    className="flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    Apply now
                    <ExternalLink size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      alert(
                        `Email action prepared for ${selectedJob.title} at ${selectedJob.company}. Connect an email service to send it.`,
                      )
                    }
                    className={secondaryButton}
                  >
                    <Mail size={15} />
                    Send email
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      alert(
                        `Share job: ${selectedJob.title} at ${selectedJob.company}`,
                      )
                    }
                    className={secondaryButton}
                    title="Share job"
                  >
                    <Share2 size={15} />
                  </button>
                </div>

                {/* DIVIDER */}

                <div className="my-5 border-t border-white/[0.08]" />

                {/* JOB OVERVIEW */}

                <section>
                  <h3 className="text-sm font-semibold text-white">
                    Job overview
                  </h3>

                  <div className="mt-4 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
                    <div className="flex items-start gap-3">
                      <Banknote
                        size={17}
                        className="mt-0.5 shrink-0 text-violet-400"
                      />

                      <div className="min-w-0">
                        <p className="text-xs text-slate-500">Salary</p>
                        <p className="mt-1 text-sm font-medium text-slate-200">
                          {selectedJob.salary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <BriefcaseBusiness
                        size={17}
                        className="mt-0.5 shrink-0 text-violet-400"
                      />

                      <div>
                        <p className="text-xs text-slate-500">
                          Employment type
                        </p>
                        <p className="mt-1 text-sm font-medium text-slate-200">
                          {selectedJob.jobType}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock3
                        size={17}
                        className="mt-0.5 shrink-0 text-violet-400"
                      />

                      <div>
                        <p className="text-xs text-slate-500">Experience</p>
                        <p className="mt-1 text-sm font-medium text-slate-200">
                          {selectedJob.experience}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <CalendarDays
                        size={17}
                        className="mt-0.5 shrink-0 text-violet-400"
                      />

                      <div>
                        <p className="text-xs text-slate-500">Date posted</p>
                        <p className="mt-1 text-sm font-medium text-slate-200">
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

                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    {selectedJob.description}
                  </p>
                </section>

                {/* RESPONSIBILITIES */}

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

                {/* REQUIREMENTS */}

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

                {/* SKILLS */}

                <section className="mt-6">
                  <h3 className="text-sm font-semibold text-white">
                    Required skills
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedJob.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-violet-500/20 bg-violet-500/[0.08] px-3 py-1.5 text-xs font-medium text-violet-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>

                {/* JOB SOURCE */}

                <section className="mt-6 rounded-lg border border-white/[0.07] bg-[#0b0c16] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-slate-500">
                        Job listing source
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-200">
                        {selectedJob.source}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-[11px] text-slate-500">Posted</p>

                      <p className="mt-1 text-sm font-medium text-slate-300">
                        {selectedJob.postedAt}
                      </p>
                    </div>
                  </div>
                </section>

                <p className="mt-4 text-center text-[11px] text-slate-500">
                  Job information is provided for demonstration purposes.
                </p>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* EMPTY STATE */

        <div className={`${panel} px-5 py-16 text-center`}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]">
            <Search size={25} className="text-slate-400" />
          </div>

          <h3 className="mt-4 font-semibold text-white">No jobs found</h3>

          <p className="mt-2 text-sm text-slate-400">
            We couldn't find jobs matching your search criteria.
          </p>

          <button
            type="button"
            onClick={() => {
              setKeyword("");
              setLocation("");
              setWorkMode("All");
              setJobType("All");
              setExperience("All");
              setDatePosted("Any time");
              setSalary("Any salary");
              setShowSavedOnly(false);
            }}
            className="mt-5 text-sm font-semibold text-violet-400 hover:text-violet-300"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  );
}
