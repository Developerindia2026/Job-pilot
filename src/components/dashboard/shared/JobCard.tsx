import { useState } from 'react';
import { Bookmark, Clock, MapPin } from 'lucide-react';
import type { Job } from './sampleData';
import { btnPrimary, card, tag } from './styles';

/*
  One job in a list. Used by Find Jobs, Recommended Jobs and Remote Jobs.
  The bookmark button only changes how it looks for now (UI only).
*/
export default function JobCard({ job }: { job: Job }) {
  const [saved, setSaved] = useState(false);

  // green for strong matches, violet for the rest
  const matchColor =
    job.match >= 85 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-violet-500/15 text-violet-300';

  return (
    <article className={`${card} p-4 transition hover:border-violet-500/40 hover:bg-white/[0.05] sm:p-5`}>
      <div className="flex gap-4">
        {/* Company letter as a logo */}
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-fuchsia-500 font-bold text-white">
          {job.company[0]}
        </span>

        <div className="min-w-0 flex-1">
          {/* Title + save button */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-semibold text-white">{job.title}</h3>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-400">
                {job.company} <span className="text-slate-600">·</span>
                <MapPin size={13} /> {job.location}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSaved(!saved)}
              aria-label={saved ? 'Remove from saved' : 'Save job'}
              className={`rounded-lg p-2 transition hover:bg-white/10 ${saved ? 'text-violet-400' : 'text-slate-500'}`}
            >
              <Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Details */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className={tag}>{job.workMode}</span>
            <span className={tag}>{job.type}</span>
            <span className={tag}>{job.experience}</span>
            <span className={tag}>{job.salary}</span>
          </div>

          {/* Skills */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {job.skills.map((skill) => (
              <span key={skill} className="rounded-md border border-violet-500/20 px-2 py-0.5 text-xs text-violet-300">
                {skill}
              </span>
            ))}
          </div>

          {/* Footer: match score, time, apply */}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/5 pt-3">
            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${matchColor}`}>
              {job.match}% match
            </span>
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <Clock size={12} /> {job.posted} · {job.source}
            </span>
            <button type="button" className={`${btnPrimary} ml-auto px-3 py-1.5 text-xs`}>
              Apply
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
