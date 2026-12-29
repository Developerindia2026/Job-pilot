import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BellPlus, History, MapPin, RotateCcw, Search, Trash2 } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { btnPrimary, btnSecondary, card, input } from '../shared/styles';

/*
  SEARCH HISTORY (/dashboard/job-management/search-history)
  Past job searches, grouped by day.
  - "Run again" opens Find Jobs with the same search.
  - The bell opens Job Alerts with the same search already filled in.

  UI only: sample data. New searches are not added here yet, that needs the backend.
*/

type SearchItem = {
  id: number;
  keyword: string;
  location: string;
  results: number;
  day: 'Today' | 'Yesterday' | 'Earlier';
  time: string;
};

const DAYS = ['Today', 'Yesterday', 'Earlier'];

const SAMPLE_HISTORY: SearchItem[] = [
  { id: 1, keyword: 'React Developer', location: 'Bengaluru', results: 42, day: 'Today', time: '9:15 AM' },
  { id: 2, keyword: 'TypeScript', location: 'India', results: 65, day: 'Today', time: '8:50 AM' },
  { id: 3, keyword: 'Frontend Intern', location: 'Pune', results: 18, day: 'Yesterday', time: '6:40 PM' },
  { id: 4, keyword: 'Next.js', location: 'Hyderabad', results: 9, day: 'Earlier', time: '24 Dec' },
  { id: 5, keyword: 'Full Stack Engineer', location: 'Mumbai', results: 27, day: 'Earlier', time: '21 Dec' },
];

export default function SearchHistory() {
  const [history, setHistory] = useState(SAMPLE_HISTORY);
  const [filter, setFilter] = useState('');
  const [confirmClear, setConfirmClear] = useState(false); // is "Clear everything?" showing?

  const visibleItems = history.filter((item) =>
    `${item.keyword} ${item.location}`.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  function clearHistory() {
    setHistory([]);
    setConfirmClear(false);
  }

  return (
    <>
      <PageHeader title="Search History" description="Your recent job searches. Run any of them again in one click.">
        {history.length > 0 && !confirmClear && (
          <button type="button" onClick={() => setConfirmClear(true)} className={btnSecondary}>
            <Trash2 size={15} /> Clear history
          </button>
        )}
        {confirmClear && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-slate-300">Clear everything?</span>
            <button type="button" onClick={clearHistory} className={btnPrimary}>
              Yes, clear
            </button>
            <button type="button" onClick={() => setConfirmClear(false)} className={btnSecondary}>
              Cancel
            </button>
          </div>
        )}
      </PageHeader>

      {history.length > 0 && (
        <div className="relative mb-6">
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500" />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter your searches"
            placeholder="Filter your searches…"
            className={`${input} pl-10`}
          />
        </div>
      )}

      {/* ---------- One group per day ---------- */}
      <div className="space-y-6">
        {DAYS.map((day) => {
          const items = visibleItems.filter((item) => item.day === day);
          if (items.length === 0) return null;

          return (
            <section key={day}>
              <h2 className="mb-2 text-sm font-semibold text-slate-400">{day}</h2>
              <ul className={`${card} divide-y divide-white/5`}>
                {items.map((item) => {
                  // The same search, as the end of a link
                  const query = `?q=${encodeURIComponent(item.keyword)}&location=${encodeURIComponent(item.location)}`;

                  return (
                    <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-medium break-words text-white">{item.keyword}</h3>
                        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-slate-500">
                          <MapPin size={13} /> {item.location} · {item.results} results · {item.time}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <Link
                          to={`/dashboard/job-management/find-jobs${query}`}
                          aria-label={`Search ${item.keyword} again`}
                          className={`${btnSecondary} mr-auto`}
                        >
                          <RotateCcw size={14} /> Run again
                        </Link>
                        <Link
                          to={`/dashboard/job-management/job-alerts${query}`}
                          aria-label={`Create an alert for ${item.keyword}`}
                          title="Create alert"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white"
                        >
                          <BellPlus size={17} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setHistory(history.filter((other) => other.id !== item.id))}
                          aria-label={`Delete ${item.keyword} from history`}
                          title="Delete"
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-rose-400"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      {/* ---------- Empty ---------- */}
      {history.length > 0 && visibleItems.length === 0 && (
        <p className={`${card} px-4 py-12 text-center text-sm text-slate-400`}>No searches match “{filter}”.</p>
      )}
      {history.length === 0 && (
        <div className={`${card} flex flex-col items-center px-6 py-16 text-center`}>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <History size={24} />
          </span>
          <h2 className="mt-4 font-semibold text-white">No searches yet</h2>
          <p className="mt-1 text-sm text-slate-400">Your job searches will show up here.</p>
          <Link to="/dashboard/job-management/find-jobs" className={`${btnPrimary} mt-5`}>
            Find jobs
          </Link>
        </div>
      )}
    </>
  );
}
