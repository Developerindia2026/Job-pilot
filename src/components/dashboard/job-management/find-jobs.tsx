import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Search, SlidersHorizontal } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import JobCard from '../shared/JobCard';
import { JOBS } from '../shared/sampleData';
import { btnPrimary, card, chip, input } from '../shared/styles';

/*
  FIND JOBS (/dashboard/job-management/find-jobs)
  Search box + work-mode filter + list of jobs.
  Filtering happens on the sample data in the browser (UI only, no backend).
  Tip: Search History links here with ?q=react to fill the search box.
*/

const WORK_MODES = ['All', 'Remote', 'Hybrid', 'On-site'] as const;
type WorkModeFilter = (typeof WORK_MODES)[number];

export default function FindJobs() {
  const [searchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get('q') ?? '');
  const [location, setLocation] = useState('');
  const [workMode, setWorkMode] = useState<WorkModeFilter>('All');

  // Keep only the jobs that match the search box and the chosen work mode
  const results = JOBS.filter((job) => {
    const text = `${job.title} ${job.company} ${job.skills.join(' ')}`.toLowerCase();
    const matchesKeyword = text.includes(keyword.toLowerCase());
    const matchesLocation = job.location.toLowerCase().includes(location.toLowerCase());
    const matchesMode = workMode === 'All' || job.workMode === workMode;
    return matchesKeyword && matchesLocation && matchesMode;
  });

  return (
    <>
      <PageHeader title="Find Jobs" description="Search jobs from LinkedIn, Naukri, Indeed and 10+ more sources." />

      {/* ---------- Search bar ---------- */}
      <form onSubmit={(e) => e.preventDefault()} className={`${card} grid gap-3 p-3 sm:grid-cols-[1fr_1fr_auto] sm:p-4`}>
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Job title, company or skill"
            className={`${input} pl-10`}
          />
        </div>
        <div className="relative">
          <MapPin size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City, e.g. Bengaluru"
            className={`${input} pl-10`}
          />
        </div>
        <button type="submit" className={btnPrimary}>
          <Search size={16} /> Search
        </button>
      </form>

      {/* ---------- Filters ---------- */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SlidersHorizontal size={16} className="mr-1 text-slate-500" />
        {WORK_MODES.map((mode) => (
          <button key={mode} type="button" onClick={() => setWorkMode(mode)} className={chip(workMode === mode)}>
            {mode}
          </button>
        ))}
        <p className="w-full text-sm text-slate-500 sm:ml-auto sm:w-auto">{results.length} jobs found</p>
      </div>

      {/* ---------- Results ---------- */}
      {results.length > 0 ? (
        <div className="mt-4 grid gap-4 xl:grid-cols-2">
          {results.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className={`${card} mt-4 px-6 py-16 text-center`}>
          <p className="font-semibold text-white">No jobs match your search</p>
          <p className="mt-1 text-sm text-slate-400">Try a different keyword or remove a filter.</p>
        </div>
      )}
    </>
  );
}
