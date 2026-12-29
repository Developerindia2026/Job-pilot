import { useState } from 'react';
import { Bookmark, Check, Clock, EyeOff, MapPin } from 'lucide-react';
import { getProfile, isJobApplied, isJobSaved, markJobApplied, toggleSavedJob, type Job } from './sampleData';
import { btnPrimary, btnSecondary, card, tag } from './styles';

/*
  One job in a list. Used by Recommended Jobs and Remote Jobs.
  - Bookmark: the job also shows on the Saved Jobs page.
  - Apply: only marks the job as applied for now (UI only, nothing is sent).
  - onHide (optional): shows a "Not interested" button.
*/
type JobCardProps = {
  job: Job;
  onHide?: () => void;
};

export default function JobCard({ job, onHide }: JobCardProps) {
  const [saved, setSaved] = useState(isJobSaved(job.id));
  const [applied, setApplied] = useState(isJobApplied(job.id));

  const userSkills = getProfile().skills.map((skill) => skill.toLowerCase());

  // green for strong matches, violet for the rest
  const matchColor =
    job.match >= 85 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-violet-500/15 text-violet-300';

  function handleSave() {
    toggleSavedJob(job.id);
    setSaved(!saved);
  }

  function handleApply() {
    markJobApplied(job.id);
    setApplied(true);
  }

  return (
    <article className={`${card} flex h-full gap-4 p-4 transition hover:border-violet-500/40 sm:p-5`}>
      {/* Company letter as a logo */}
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-fuchsia-500 font-bold text-white">
        {job.company[0]}
      </span>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Title + buttons */}
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold break-words text-white">{job.title}</h3>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-sm text-slate-400">
              {job.company} <span className="text-slate-600">·</span>
              <span className="flex items-center gap-1">
                <MapPin size={13} /> {job.location}
              </span>
            </p>
          </div>
          {onHide && (
            <button
              type="button"
              onClick={onHide}
              aria-label={`Not interested in ${job.title}`}
              title="Not interested"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white"
            >
              <EyeOff size={17} />
            </button>
          )}
          <button
            type="button"
            onClick={handleSave}
            aria-label={saved ? `Remove ${job.title} from saved` : `Save ${job.title}`}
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

        {/* Skills: a tick means the skill is in the user's profile */}
        <div className="mt-3 mb-4 flex flex-wrap gap-1.5">
          {job.skills.map((skill) => {
            const hasSkill = userSkills.includes(skill.toLowerCase());
            return (
              <span
                key={skill}
                title={hasSkill ? 'You have this skill' : 'Not in your profile'}
                className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs ${
                  hasSkill ? 'border-emerald-500/30 text-emerald-300' : 'border-white/10 text-slate-400'
                }`}
              >
                {hasSkill && <Check size={12} />} {skill}
              </span>
            );
          })}
        </div>

        {/* Footer: match score, time, apply (mt-auto keeps it at the bottom of the card) */}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/5 pt-3">
          <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${matchColor}`}>{job.match}% match</span>
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Clock size={12} /> {job.posted} · {job.source}
          </span>
          <button
            type="button"
            disabled={applied}
            onClick={handleApply}
            className={`${applied ? btnSecondary : btnPrimary} ml-auto disabled:pointer-events-none`}
          >
            {applied && <Check size={15} />} {applied ? 'Applied' : 'Apply'}
          </button>
        </div>
      </div>
    </article>
  );
}
