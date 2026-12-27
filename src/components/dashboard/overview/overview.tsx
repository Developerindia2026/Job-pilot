import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bot,
  Briefcase,
  CalendarClock,
  FileText,
  Mic,
  Search,
  Send,
  Target,
  TrendingUp,
  LogOut,
  Upload,
  type LucideIcon,
} from "lucide-react";
import PageHeader from "../shared/PageHeader";
import { JOBS } from "../shared/sampleData";
import { btnPrimary, btnSecondary, card } from "../shared/styles";
import { useState, useEffect } from "react";
import axios from "axios";

/*
  OVERVIEW PAGE (/dashboard)
  Sections: stats · recommended jobs · quick actions · recent activity · application pipeline
  All numbers are sample data (UI only).
*/

/* ---------- Sample data for this page ---------- */

const STATS = [
  {
    label: "Jobs found",
    value: "248",
    change: "+32 this week",
    icon: Briefcase,
  },
  { label: "Applications", value: "18", change: "+4 this week", icon: Send },
  {
    label: "Interviews",
    value: "4",
    change: "2 upcoming",
    icon: CalendarClock,
  },
  {
    label: "Profile strength",
    value: "82%",
    change: "Add 2 skills to reach 90%",
    icon: Target,
  },
];

const QUICK_ACTIONS: { label: string; icon: LucideIcon; to: string }[] = [
  {
    label: "Find jobs",
    icon: Search,
    to: "/dashboard/job-management/find-jobs",
  },
  {
    label: "Upload resume",
    icon: Upload,
    to: "/dashboard/resume-management/upload-resume",
  },
  {
    label: "AI email writer",
    icon: Bot,
    to: "/dashboard/ai-studio/ai-email-writer",
  },
  {
    label: "Mock interview",
    icon: Mic,
    to: "/dashboard/interview-preparation/ai-mock-interview",
  },
];

const ACTIVITY = [
  {
    text: "Offer received from Meesho",
    time: "Today, 10:20 AM",
    color: "bg-emerald-400",
  },
  {
    text: "Interview scheduled with CRED",
    time: "Yesterday, 4:00 PM",
    color: "bg-violet-400",
  },
  {
    text: "Application email sent to Razorpay",
    time: "25 Nov",
    color: "bg-indigo-400",
  },
  {
    text: 'Resume "Frontend – main" updated',
    time: "24 Nov",
    color: "bg-fuchsia-400",
  },
];

const PIPELINE = [
  { stage: "Saved", count: 12 },
  { stage: "Applied", count: 18 },
  { stage: "Interviewing", count: 4 },
  { stage: "Offer", count: 1 },
];
const PIPELINE_MAX = 18; // biggest count, used to size the bars

export default function Overview() {
  const URL = import.meta.env.VITE_FRONTKEY;

  const [userName, setUserName] = useState("");
  const recommended = JOBS.slice(0, 4);

  const fetchUsername = async () => {
    try {
      const response = await axios.get(`${URL}/dashboard/username`, {
        withCredentials: true,
      });
      setUserName(response.data.data.username);
    } catch (error: any) {
      if (error.response.status === 401) {
        window.location.replace("/login");
        return;
      }
    }
  };

  useEffect(() => {
    fetchUsername();
  }, []);

  return (
    <>
      <PageHeader
        title={`Good Morning ${userName}`}
        description="Here's what's happening with your job search today."
      >
        <Link
          to="/dashboard/resume-management/upload-resume"
          className={btnSecondary}
        >
          <FileText size={16} /> Upload resume
        </Link>
        <Link to="/dashboard/job-management/find-jobs" className={btnPrimary}>
          <Search size={16} /> Find jobs
        </Link>
      </PageHeader>

      {/* ---------- Stats ---------- */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {STATS.map(({ label, value, change, icon: Icon }) => (
          <div key={label} className={`${card} p-4 sm:p-5`}>
            <div className="flex items-start justify-between">
              <p className="text-sm text-slate-400">{label}</p>
              <span className="hidden rounded-lg bg-violet-500/15 p-2 text-violet-300 sm:block">
                <Icon size={16} />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              {value}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
              <TrendingUp size={12} className="shrink-0 text-emerald-400" />{" "}
              {change}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-3">
        {/* ---------- Recommended jobs ---------- */}
        <section className={`${card} p-4 sm:p-5 lg:col-span-2`}>
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-white">Recommended jobs</h2>
              <p className="text-xs text-slate-500">
                Ranked by how well they match your profile
              </p>
            </div>
            <Link
              to="/dashboard/job-management/recommended-jobs"
              className="flex shrink-0 items-center gap-1 text-sm whitespace-nowrap text-violet-400 hover:text-white"
            >
              View all <ArrowRight size={14} />
            </Link>
          </div>

          <ul className="divide-y divide-white/5">
            {recommended.map((job) => (
              <li key={job.id} className="flex items-center gap-3 py-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] font-bold text-violet-300">
                  {job.company[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {job.title}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {job.company} · {job.workMode} · {job.salary}
                  </p>
                </div>
                <span className="shrink-0 rounded-md bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                  {job.match}%
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Quick actions ---------- */}
        <section className={`${card} p-4 sm:p-5`}>
          <h2 className="mb-3 font-semibold text-white">Quick actions</h2>
          <div className="grid grid-cols-2 gap-3">
            {QUICK_ACTIONS.map(({ label, icon: Icon, to }) => (
              <Link
                key={label}
                to={to}
                className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-2 py-4 text-center text-sm text-slate-300 transition hover:-translate-y-0.5 hover:border-violet-500/40 hover:text-white"
              >
                <Icon size={20} className="text-violet-400" />
                {label}
              </Link>
            ))}
          </div>
        </section>

        {/* ---------- Recent activity ---------- */}
        <section className={`${card} p-4 sm:p-5 lg:col-span-2`}>
          <h2 className="mb-4 font-semibold text-white">Recent activity</h2>
          <ul className="space-y-4">
            {ACTIVITY.map((item) => (
              <li key={item.text} className="flex gap-3">
                <span
                  className={`mt-1.5 size-2.5 shrink-0 rounded-full ${item.color}`}
                />
                <div>
                  <p className="text-sm text-slate-200">{item.text}</p>
                  <p className="text-xs text-slate-500">{item.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Application pipeline ---------- */}
        <section className={`${card} p-4 sm:p-5`}>
          <h2 className="mb-4 font-semibold text-white">
            Application pipeline
          </h2>
          <ul className="space-y-4">
            {PIPELINE.map(({ stage, count }) => (
              <li key={stage}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="text-slate-400">{stage}</span>
                  <span className="font-semibold text-white">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-white/[0.06]">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-indigo-500 to-fuchsia-500"
                    style={{ width: `${(count / PIPELINE_MAX) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
