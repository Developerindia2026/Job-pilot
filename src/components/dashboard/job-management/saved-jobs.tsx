import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CalendarClock, Trash2 } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { JOBS } from '../shared/sampleData';
import { btnPrimary, btnSecondary, card } from '../shared/styles';

/*
  SAVED JOBS (/dashboard/job-management/saved-jobs)
  Jobs the user bookmarked. "Remove" only removes it from this list on screen (UI only).
*/

// Sample: 4 saved jobs with the date they close
const INITIAL_SAVED = JOBS.slice(0, 4).map((job, i) => ({
  ...job,
  savedOn: ['2 Dec', '30 Nov', '28 Nov', '27 Nov'][i],
  closesIn: ['3 days', '1 week', '2 weeks', '5 days'][i],
}));

export default function SavedJobs() {
  const [saved, setSaved] = useState(INITIAL_SAVED);

  function removeJob(id: number) {
    setSaved(saved.filter((job) => job.id !== id));
  }

  return (
    <>
      <PageHeader title="Saved Jobs" description={`${saved.length} jobs saved to apply later.`} />

      {saved.length === 0 ? (
        // Empty state
        <div className={`${card} flex flex-col items-center px-6 py-16 text-center`}>
          <Bookmark size={28} className="text-violet-400" />
          <p className="mt-3 font-semibold text-white">No saved jobs</p>
          <p className="mt-1 text-sm text-slate-400">Tap the bookmark on any job to save it here.</p>
          <Link to="/dashboard/job-management/find-jobs" className={`${btnPrimary} mt-5`}>
            Find jobs
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {saved.map((job) => (
            <li key={job.id} className={`${card} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5`}>
              {/* Job info */}
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-fuchsia-500 font-bold text-white">
                  {job.company[0]}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{job.title}</p>
                  <p className="truncate text-sm text-slate-400">
                    {job.company} · {job.workMode} · {job.salary}
                  </p>
                </div>
              </div>

              {/* Dates */}
              <div className="flex gap-6 text-sm sm:w-56">
                <div>
                  <p className="text-xs text-slate-500">Saved</p>
                  <p className="text-slate-300">{job.savedOn}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Closes in</p>
                  <p className="flex items-center gap-1 text-amber-300">
                    <CalendarClock size={13} /> {job.closesIn}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button type="button" onClick={() => removeJob(job.id)} className={btnSecondary} aria-label={`Remove ${job.title}`}>
                  <Trash2 size={15} />
                </button>
                <button type="button" className={`${btnPrimary} flex-1 sm:flex-none`}>
                  Apply
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
