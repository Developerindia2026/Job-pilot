import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CalendarClock, Check, Search, Trash2 } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { getSavedJobs, isJobApplied, JOBS, markJobApplied, setSavedJobs, type SavedJob } from '../shared/sampleData';
import { btnPrimary, btnSecondary, card, input } from '../shared/styles';

/*
  SAVED JOBS (/dashboard/job-management/saved-jobs)
  Jobs the user bookmarked on the Recommended Jobs and Remote Jobs pages.

  UI only: the list is kept in memory (see shared/sampleData.ts) and resets on refresh.
  Jobs bookmarked on Find Jobs do not show here yet, because they need the backend.
*/

const SORT_OPTIONS = ['Recently saved', 'Closing soon', 'Best match'];
const CLOSING_SOON_DAYS = 5; // shown in red

export default function SavedJobs() {
  const [saved, setSaved] = useState(getSavedJobs);
  const [listBeforeRemove, setListBeforeRemove] = useState<SavedJob[] | null>(null); // for "Undo"
  const [appliedIds, setAppliedIds] = useState(() => JOBS.map((job) => job.id).filter(isJobApplied));
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState(SORT_OPTIONS[0]);

  // Join each saved item with its job details
  const jobs = saved
    .flatMap(({ jobId, savedOn }) => {
      const job = JOBS.find((item) => item.id === jobId);
      return job ? [{ ...job, savedOn }] : [];
    })
    .filter((job) => `${job.title} ${job.company}`.toLowerCase().includes(search.trim().toLowerCase()));

  if (sortBy === 'Closing soon') jobs.sort((a, b) => a.closesInDays - b.closesInDays);
  if (sortBy === 'Best match') jobs.sort((a, b) => b.match - a.match);

  // Update the list on this page and the shared list
  function updateSaved(newList: SavedJob[]) {
    setSaved(newList);
    setSavedJobs(newList);
  }

  function removeJob(id: number) {
    setListBeforeRemove(saved);
    updateSaved(saved.filter((item) => item.jobId !== id));
  }

  function undoRemove() {
    if (listBeforeRemove) updateSaved(listBeforeRemove);
    setListBeforeRemove(null);
  }

  function applyToJob(id: number) {
    markJobApplied(id);
    setAppliedIds([...appliedIds, id]);
  }

  return (
    <>
      <PageHeader title="Saved Jobs" description={`Jobs you want to apply to later: ${saved.length}`} />

      {/* ---------- "Removed" message ---------- */}
      {listBeforeRemove && (
        <div role="status" className={`${card} mb-4 flex items-center justify-between gap-3 px-4 py-3 text-sm`}>
          Job removed from your list.
          <button type="button" onClick={undoRemove} className="font-semibold text-violet-300 hover:underline">
            Undo
          </button>
        </div>
      )}

      {/* ---------- Search + sort ---------- */}
      {saved.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search saved jobs"
              placeholder="Search saved jobs…"
              className={`${input} pl-10`}
            />
          </div>
          <div className="sm:w-48">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort saved jobs" className={input}>
              {SORT_OPTIONS.map((option) => (
                <option key={option} className="bg-ink-900">
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* ---------- Jobs ---------- */}
      <ul className="space-y-3">
        {jobs.map((job) => {
          const applied = appliedIds.includes(job.id);

          return (
            <li key={job.id} className={`${card} flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center`}>
              {/* Job info */}
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-fuchsia-500 font-bold text-white">
                  {job.company[0]}
                </span>
                <div className="min-w-0">
                  <h2 className="font-semibold break-words text-white">{job.title}</h2>
                  <p className="text-sm text-slate-400">
                    {job.company} · {job.workMode} · {job.salary}
                  </p>
                </div>
              </div>

              {/* Dates */}
              <dl className="flex gap-8 text-sm md:w-48">
                <div>
                  <dt className="text-xs text-slate-500">Saved</dt>
                  <dd className="text-slate-300">{job.savedOn}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Closes in</dt>
                  <dd
                    className={`flex items-center gap-1 ${
                      job.closesInDays <= CLOSING_SOON_DAYS ? 'text-rose-400' : 'text-slate-300'
                    }`}
                  >
                    <CalendarClock size={13} /> {job.closesInDays} days
                  </dd>
                </div>
              </dl>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => removeJob(job.id)}
                  aria-label={`Remove ${job.title}`}
                  className={btnSecondary}
                >
                  <Trash2 size={15} />
                </button>
                <button
                  type="button"
                  disabled={applied}
                  onClick={() => applyToJob(job.id)}
                  className={`${applied ? btnSecondary : btnPrimary} flex-1 disabled:pointer-events-none md:w-28`}
                >
                  {applied && <Check size={15} />} {applied ? 'Applied' : 'Apply'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* ---------- Empty ---------- */}
      {saved.length > 0 && jobs.length === 0 && (
        <p className={`${card} px-4 py-12 text-center text-sm text-slate-400`}>No saved jobs match “{search}”.</p>
      )}
      {saved.length === 0 && (
        <div className={`${card} flex flex-col items-center px-6 py-16 text-center`}>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <Bookmark size={24} />
          </span>
          <h2 className="mt-4 font-semibold text-white">No saved jobs</h2>
          <p className="mt-1 text-sm text-slate-400">Tap the bookmark on a recommended job to save it here.</p>
          <Link to="/dashboard/job-management/recommended-jobs" className={`${btnPrimary} mt-5`}>
            See recommended jobs
          </Link>
        </div>
      )}
    </>
  );
}
