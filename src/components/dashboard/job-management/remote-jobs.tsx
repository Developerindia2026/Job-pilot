import { useState } from 'react';
import { Globe, Search } from 'lucide-react';
import JobCard from '../shared/JobCard';
import PageHeader from '../shared/PageHeader';
import { JOBS } from '../shared/sampleData';
import { btnSecondary, card, chip, input } from '../shared/styles';

/*
  REMOTE JOBS (/dashboard/job-management/remote-jobs)
  Only remote jobs. Filters: search, where the company hires from, and job type.

  UI only: the jobs come from shared/sampleData.ts
*/

const REGIONS = ['Anywhere', 'India only', 'Worldwide'];
const JOB_TYPES = ['All job types', 'Full-time', 'Contract', 'Internship'];

export default function RemoteJobs() {
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState(REGIONS[0]);
  const [jobType, setJobType] = useState(JOB_TYPES[0]);

  const jobs = JOBS.filter((job) => {
    if (job.workMode !== 'Remote') return false;
    if (region === 'Worldwide' && job.location !== 'Worldwide') return false;
    if (region === 'India only' && job.location === 'Worldwide') return false;
    if (jobType !== JOB_TYPES[0] && job.type !== jobType) return false;

    // Search in the title, company and skills
    const allText = `${job.title} ${job.company} ${job.skills.join(' ')}`.toLowerCase();
    return allText.includes(search.trim().toLowerCase());
  });

  function clearFilters() {
    setSearch('');
    setRegion(REGIONS[0]);
    setJobType(JOB_TYPES[0]);
  }

  return (
    <>
      <PageHeader title="Remote Jobs" description="Work from home roles from India and around the world." />

      {/* ---------- Filters ---------- */}
      <section className={`${card} space-y-4 p-4 sm:p-5`}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search remote jobs"
              placeholder="Job title, company or skill"
              className={`${input} pl-10`}
            />
          </div>
          <div className="sm:w-44">
            <select value={jobType} onChange={(e) => setJobType(e.target.value)} aria-label="Job type" className={input}>
              {JOB_TYPES.map((type) => (
                <option key={type} className="bg-ink-900">
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div role="group" aria-label="Region" className="flex flex-wrap gap-2">
          {REGIONS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={region === item}
              onClick={() => setRegion(item)}
              className={chip(region === item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <p role="status" className="my-4 text-sm text-slate-500">
        Jobs found: {jobs.length}
      </p>

      {/* ---------- Jobs ---------- */}
      <div className="grid gap-4 xl:grid-cols-2">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>

      {jobs.length === 0 && (
        <div className={`${card} flex flex-col items-center px-6 py-16 text-center`}>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <Globe size={24} />
          </span>
          <h2 className="mt-4 font-semibold text-white">No remote jobs found</h2>
          <p className="mt-1 text-sm text-slate-400">Try another search or region.</p>
          <button type="button" onClick={clearFilters} className={`${btnSecondary} mt-5`}>
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
