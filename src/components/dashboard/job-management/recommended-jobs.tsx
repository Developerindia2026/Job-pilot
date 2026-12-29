import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import JobCard from '../shared/JobCard';
import PageHeader from '../shared/PageHeader';
import { getProfile, getProfileSteps, getProfileStrength, JOBS } from '../shared/sampleData';
import { btnSecondary, card, chip, input } from '../shared/styles';

/*
  RECOMMENDED JOBS (/dashboard/job-management/recommended-jobs)
  Jobs that match the profile best, highest match first.
  The user can filter them, or hide the ones they do not like.

  UI only: the jobs come from shared/sampleData.ts
*/

const MIN_MATCH = 75; // jobs below this are not recommended

const MATCH_FILTERS = [
  { label: 'All matches', min: MIN_MATCH },
  { label: '80% and up', min: 80 },
  { label: '90% and up', min: 90 },
];

const JOB_TYPES = ['All job types', 'Full-time', 'Contract', 'Internship'];

export default function RecommendedJobs() {
  const [minMatch, setMinMatch] = useState(MIN_MATCH);
  const [jobType, setJobType] = useState(JOB_TYPES[0]);
  const [hiddenIds, setHiddenIds] = useState<number[]>([]); // "Not interested" jobs

  const profile = getProfile();
  const strength = getProfileStrength(profile);
  const nextStep = getProfileSteps(profile).find((step) => !step.done); // undefined when the profile is complete

  // filter() makes a new list, so sort() does not change the shared sample data
  const jobs = JOBS.filter((job) => job.match >= minMatch)
    .filter((job) => jobType === JOB_TYPES[0] || job.type === jobType)
    .filter((job) => !hiddenIds.includes(job.id))
    .sort((a, b) => b.match - a.match);

  return (
    <>
      <PageHeader title="Recommended Jobs" description="Picked for you based on your skills, experience and preferences." />

      {/* ---------- Profile tip ---------- */}
      {nextStep && (
        <section className={`${card} mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5`}>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-fuchsia-600">
            <Sparkles size={20} className="text-white" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold text-white">Your profile is {strength}% complete</h2>
            <p className="text-sm text-slate-400">
              Next step: {nextStep.label} (+{nextStep.points}%)
            </p>
            <div className="mt-2 h-1.5 max-w-xs rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-linear-to-r from-indigo-500 to-fuchsia-500"
                style={{ width: `${strength}%` }}
              />
            </div>
          </div>
          <Link to={`/dashboard/profile/${profile.id}`} className={btnSecondary}>
            Improve profile
          </Link>
        </section>
      )}

      {/* ---------- Filters ---------- */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Match" className="flex flex-wrap gap-2">
          {MATCH_FILTERS.map((filter) => (
            <button
              key={filter.label}
              type="button"
              aria-pressed={minMatch === filter.min}
              onClick={() => setMinMatch(filter.min)}
              className={chip(minMatch === filter.min)}
            >
              {filter.label}
            </button>
          ))}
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

      <p role="status" className="my-4 text-sm text-slate-500">
        Jobs found: {jobs.length}
        {hiddenIds.length > 0 && (
          <>
            {' '}
            · {hiddenIds.length} hidden{' '}
            <button type="button" onClick={() => setHiddenIds([])} className="font-medium text-violet-300 hover:underline">
              Show again
            </button>
          </>
        )}
      </p>

      {/* ---------- Jobs ---------- */}
      <div className="grid gap-4 xl:grid-cols-2">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} onHide={() => setHiddenIds([...hiddenIds, job.id])} />
        ))}
      </div>

      {jobs.length === 0 && (
        <div className={`${card} px-6 py-16 text-center`}>
          <h2 className="font-semibold text-white">No jobs match these filters</h2>
          <p className="mt-1 text-sm text-slate-400">Try a lower match or another job type.</p>
        </div>
      )}
    </>
  );
}
