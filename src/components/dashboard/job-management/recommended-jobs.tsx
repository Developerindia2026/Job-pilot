import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../shared/PageHeader';
import JobCard from '../shared/JobCard';
import { JOBS } from '../shared/sampleData';
import { btnSecondary, card } from '../shared/styles';

/*
  RECOMMENDED JOBS (/dashboard/job-management/recommended-jobs)
  Jobs that match the profile best (80%+), highest match first.
*/

const PROFILE_STRENGTH = 82; // sample value

export default function RecommendedJobs() {
  // copy the list with [...JOBS] before sorting, so the shared sample data is not changed
  const recommended = [...JOBS].filter((job) => job.match >= 80).sort((a, b) => b.match - a.match);

  return (
    <>
      <PageHeader title="Recommended Jobs" description="Picked for you based on your skills, experience and preferences." />

      {/* ---------- Profile tip ---------- */}
      <div className={`${card} mb-6 flex flex-col gap-4 bg-linear-to-r from-indigo-600/15 to-fuchsia-600/10 p-4 sm:flex-row sm:items-center sm:p-5`}>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-fuchsia-600">
          <Sparkles size={20} className="text-white" />
        </span>
        <div className="flex-1">
          <p className="font-semibold text-white">Your profile is {PROFILE_STRENGTH}% complete</p>
          <p className="text-sm text-slate-400">Add 2 more skills to get sharper recommendations.</p>
          <div className="mt-2 h-1.5 max-w-xs rounded-full bg-white/10">
            <div className="h-full rounded-full bg-linear-to-r from-indigo-500 to-fuchsia-500" style={{ width: `${PROFILE_STRENGTH}%` }} />
          </div>
        </div>
        <Link to="/dashboard/settings/my-profile" className={btnSecondary}>
          Improve profile
        </Link>
      </div>

      {/* ---------- Jobs ---------- */}
      <div className="grid gap-4 xl:grid-cols-2">
        {recommended.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>
    </>
  );
}
