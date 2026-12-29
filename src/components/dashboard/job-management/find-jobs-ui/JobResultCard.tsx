import { ArrowUpRight, Banknote, Clock3, MapPin } from "lucide-react";
import type { Job } from "../find-jobs";
import { card, tag } from "../../shared/styles";
import CompanyLogo from "./CompanyLogo";
import SaveButton from "./SaveButton";

/*
  One job in the results list. Click it to see its details.
*/
type JobResultCardProps = {
  job: Job;
  selected: boolean;
  saved: boolean;
  onSelect: () => void;
  onToggleSave: () => void;
};

export default function JobResultCard({
  job,
  selected,
  saved,
  onSelect,
  onToggleSave,
}: JobResultCardProps) {
  // Only show the details we really have
  const tags = [job.jobType, job.workMode].filter(
    (value) => value !== "Not specified",
  );

  // Green only when the salary is known
  const salaryColor =
    job.salary === "Salary not disclosed"
      ? "bg-white/[0.06] text-slate-400"
      : "bg-emerald-500/10 text-emerald-300";

  return (
    <article
      onClick={onSelect}
      className={`${card} cursor-pointer p-4 transition hover:border-violet-500/40 sm:p-5 ${
        // the highlight is only useful on desktop, where the details are next to the list
        selected ? "xl:border-violet-500/60 xl:ring-1 xl:ring-violet-500/40" : ""
      }`}
    >
      {/* ---------- Logo, title, company ---------- */}
      <div className="flex items-start gap-3">
        <CompanyLogo logo={job.logo} />

        <div className="min-w-0 flex-1">
          <h3 className="font-semibold break-words text-white">
            {/* A real button, so the job can also be opened with the keyboard */}
            <button type="button" className="text-left hover:text-violet-300">
              {job.title}
            </button>
          </h3>
          <p className="mt-0.5 text-sm break-words text-slate-300">
            {job.company}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
            <MapPin size={13} className="shrink-0" />
            <span className="min-w-0 truncate">{job.location}</span>
          </p>
        </div>

        <SaveButton saved={saved} onClick={onToggleSave} />
      </div>

      {/* ---------- Salary + tags ---------- */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ${salaryColor}`}
        >
          <Banknote size={13} /> {job.salary}
        </span>
        {tags.map((value) => (
          <span key={value} className={tag}>
            {value}
          </span>
        ))}
      </div>

      <p className="mt-3 line-clamp-2 text-sm leading-relaxed break-words text-slate-400">
        {job.description}
      </p>

      {/* ---------- Footer ---------- */}
      <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/5 pt-3 text-xs">
        <span className="flex min-w-0 items-center gap-1.5 text-slate-500">
          <Clock3 size={12} className="shrink-0" />
          <span className="truncate">
            {job.postedAt} · {job.source}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 font-medium text-violet-300">
          View details <ArrowUpRight size={13} />
        </span>
      </div>
    </article>
  );
}
