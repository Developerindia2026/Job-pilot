import { useState } from 'react';
import { Link } from 'react-router-dom';
import { History, RotateCcw, Search } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { btnSecondary, card, tag } from '../shared/styles';

/*
  SEARCH HISTORY (/dashboard/job-management/search-history)
  Past job searches. "Run again" opens Find Jobs with the same keyword (?q=...).
*/

const INITIAL_HISTORY = [
  { id: 1, keyword: 'React', filters: ['Bengaluru', 'Remote'], results: 42, time: 'Today, 9:15 AM' },
  { id: 2, keyword: 'Frontend', filters: ['Internship'], results: 18, time: 'Yesterday, 6:40 PM' },
  { id: 3, keyword: 'Next.js', filters: ['Worldwide', 'Contract'], results: 9, time: '28 Nov' },
  { id: 4, keyword: 'Full Stack', filters: ['Hybrid', '3–5 yrs'], results: 27, time: '26 Nov' },
];

export default function SearchHistory() {
  const [history, setHistory] = useState(INITIAL_HISTORY);

  return (
    <>
      <PageHeader title="Search History" description="Your recent job searches. Run any of them again in one click.">
        {history.length > 0 && (
          <button type="button" onClick={() => setHistory([])} className={btnSecondary}>
            Clear history
          </button>
        )}
      </PageHeader>

      {history.length === 0 ? (
        <div className={`${card} flex flex-col items-center px-6 py-16 text-center`}>
          <History size={28} className="text-violet-400" />
          <p className="mt-3 font-semibold text-white">No searches yet</p>
          <p className="mt-1 text-sm text-slate-400">Your job searches will show up here.</p>
        </div>
      ) : (
        <ul className={`${card} divide-y divide-white/5`}>
          {history.map((item) => (
            <li key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
              <span className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-slate-400 sm:flex">
                <Search size={17} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="font-medium text-white">“{item.keyword}”</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  {item.filters.map((filter) => (
                    <span key={filter} className={tag}>
                      {filter}
                    </span>
                  ))}
                  <span className="text-xs text-slate-500">
                    · {item.results} results · {item.time}
                  </span>
                </div>
              </div>

              <Link
                to={`/dashboard/job-management/find-jobs?q=${encodeURIComponent(item.keyword)}`}
                className={`${btnSecondary} self-start sm:self-auto`}
              >
                <RotateCcw size={14} /> Run again
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
