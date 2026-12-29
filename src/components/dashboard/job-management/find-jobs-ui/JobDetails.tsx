import { useState } from "react";
import {
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ExternalLink,
  MapPin,
  Share2,
} from "lucide-react";
import type { Job } from "../find-jobs";
import { btnPrimary, btnSecondary } from "../../shared/styles";
import CompanyLogo from "./CompanyLogo";
import SaveButton from "./SaveButton";

/*
  All the details of one job.
  Desktop: shown next to the list. Phones / tablets: shown in a panel (see find-jobs.tsx).
*/
type JobDetailsProps = {
  job: Job;
  saved: boolean;
  onToggleSave: () => void;
};

export default function JobDetails({ job, saved, onToggleSave }: JobDetailsProps) {
  const [copied, setCopied] = useState(false);

  const overview = [
    { label: "Salary", value: job.salary, icon: Banknote },
    { label: "Employment type", value: job.jobType, icon: BriefcaseBusiness },
    { label: "Work mode", value: job.workMode, icon: Clock3 },
    { label: "Date posted", value: job.postedAt, icon: CalendarDays },
  ];

  // Phones open the share menu. Browsers without one copy the link instead.
  async function shareJob() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: job.title,
          text: `${job.title} at ${job.company}`,
          url: job.applyLink,
        });
      } else {
        await navigator.clipboard.writeText(job.applyLink);
        setCopied(true);
      }
    } catch (error) {
      // also happens when the user closes the share menu
      console.log("Share cancelled:", error);
    }
  }

  return (
    <div className="p-4 sm:p-6">
      {/* ---------- Title ---------- */}
      <div className="flex items-start gap-3">
        <CompanyLogo logo={job.logo} />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold break-words text-white sm:text-xl">
            {job.title}
          </h2>
          <p className="mt-1 text-sm break-words text-slate-300">
            {job.company}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
            <MapPin size={13} className="shrink-0" /> {job.location}
          </p>
        </div>
        <SaveButton saved={saved} onClick={onToggleSave} />
      </div>

      {/* ---------- Actions ---------- */}
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          disabled={!job.applyLink}
          onClick={() =>
            window.open(job.applyLink, "_blank", "noopener,noreferrer")
          }
          className={`${btnPrimary} flex-1 disabled:pointer-events-none disabled:opacity-50 sm:flex-none`}
        >
          Apply now <ExternalLink size={15} />
        </button>
        <button
          type="button"
          disabled={!job.applyLink}
          onClick={shareJob}
          className={`${btnSecondary} disabled:pointer-events-none disabled:opacity-50`}
        >
          <Share2 size={15} /> {copied ? "Link copied" : "Share"}
        </button>
      </div>

      {/* ---------- Overview ---------- */}
      <dl className="mt-6 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        {overview.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3"
          >
            <Icon size={17} className="mt-0.5 shrink-0 text-violet-400" />
            <div className="min-w-0">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="mt-0.5 text-sm break-words text-slate-200">
                {value}
              </dd>
            </div>
          </div>
        ))}
      </dl>

      {/* ---------- Description ---------- */}
      <section className="mt-6 border-t border-white/10 pt-5">
        <h3 className="text-sm font-semibold text-white">
          Full job description
        </h3>
        <p className="mt-3 text-sm leading-7 break-words whitespace-pre-line text-slate-400">
          {job.description}
        </p>
      </section>

      <DetailsList title="Key responsibilities" items={job.responsibilities} />

      {/* job.skills already includes everything in job.requirements */}
      <DetailsList title="Requirements and skills" items={job.skills} />

      <p className="mt-6 border-t border-white/10 pt-4 text-xs text-slate-500">
        Job listing source:{" "}
        <span className="font-medium text-slate-300">{job.source}</span>
      </p>
    </div>
  );
}

// A title with a list of points. Shows nothing when the list is empty.
function DetailsList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;

  return (
    <section className="mt-6">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((item, index) => (
          <li
            key={index}
            className="flex items-start gap-2.5 text-sm leading-6 text-slate-400"
          >
            <CheckCircle2 size={15} className="mt-1 shrink-0 text-violet-400" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
