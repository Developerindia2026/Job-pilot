import { useState } from 'react';
import { CalendarDays, Check, Flag } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { card, chip } from '../shared/styles';

/*
  AI CAREER ROADMAP (/dashboard/ai-studio/ai-career-roadmap)
  The user picks a goal and gets steps with tasks to tick off.

  UI only: the roadmaps are sample data, and ticked tasks are lost on refresh.
*/

type Step = {
  title: string;
  time: string; // e.g. "Month 1–2"
  tasks: string[];
};

type Roadmap = {
  goal: string;
  duration: string;
  steps: Step[];
};

/* ---------- Sample data ---------- */

const ROADMAPS: Roadmap[] = [
  {
    goal: 'Senior Frontend Engineer',
    duration: '6 months',
    steps: [
      {
        title: 'Strengthen the basics',
        time: 'Month 1–2',
        tasks: ['Learn how React renders and re-renders', 'Write tests with Vitest and Playwright', 'Fix 3 slow pages in a real project'],
      },
      {
        title: 'Take ownership',
        time: 'Month 3–4',
        tasks: ['Lead one feature from idea to launch', 'Review code for two teammates every week', 'Write one technical design document'],
      },
      {
        title: 'Get the role',
        time: 'Month 5–6',
        tasks: ['Practice 5 frontend system design questions', 'Update your resume with results and numbers', 'Apply to 10 senior roles'],
      },
    ],
  },
  {
    goal: 'Full Stack Engineer',
    duration: '8 months',
    steps: [
      {
        title: 'Learn the backend',
        time: 'Month 1–3',
        tasks: ['Build a REST API with Node.js and Express', 'Learn SQL and design a small database', 'Add login with secure sessions'],
      },
      {
        title: 'Build and deploy',
        time: 'Month 4–6',
        tasks: ['Build one complete full stack project', 'Put it online with Docker', 'Add logging and error alerts'],
      },
      {
        title: 'Show your work',
        time: 'Month 7–8',
        tasks: ['Write a case study about your project', 'Practice API and database interviews', 'Apply to 10 full stack roles'],
      },
    ],
  },
  {
    goal: 'Engineering Manager',
    duration: '12 months',
    steps: [
      {
        title: 'Lead without the title',
        time: 'Month 1–4',
        tasks: ['Mentor one junior developer', 'Run planning meetings for your team', 'Tell your manager about your goal'],
      },
      {
        title: 'Learn to manage',
        time: 'Month 5–8',
        tasks: ['Practice giving clear feedback', 'Lead a project with 3 or more people', 'Help with hiring interviews'],
      },
      {
        title: 'Move into the role',
        time: 'Month 9–12',
        tasks: ['Collect stories about people you helped grow', 'Practice management interview questions', 'Apply for lead or manager roles'],
      },
    ],
  },
];

/* ---------- The page ---------- */

export default function AiCareerRoadmap() {
  const [roadmap, setRoadmap] = useState(ROADMAPS[0]);
  const [doneTasks, setDoneTasks] = useState<string[]>([]); // names of the ticked tasks

  const allTasks = roadmap.steps.flatMap((step) => step.tasks);
  const doneCount = allTasks.filter((task) => doneTasks.includes(task)).length;
  const progress = Math.round((doneCount / allTasks.length) * 100);

  // Tick the task, or remove the tick
  function toggleTask(task: string) {
    if (doneTasks.includes(task)) {
      setDoneTasks(doneTasks.filter((item) => item !== task));
    } else {
      setDoneTasks([...doneTasks, task]);
    }
  }

  return (
    <>
      <PageHeader title="AI Career Roadmap" description="A step-by-step plan from where you are to where you want to be." />

      {/* ---------- Choose a goal ---------- */}
      <div role="group" aria-label="Career goal" className="mb-4 flex flex-wrap gap-2 sm:mb-6">
        {ROADMAPS.map((item) => (
          <button
            key={item.goal}
            type="button"
            aria-pressed={item.goal === roadmap.goal}
            onClick={() => setRoadmap(item)}
            className={chip(item.goal === roadmap.goal)}
          >
            {item.goal}
          </button>
        ))}
      </div>

      {/* ---------- Goal + progress ---------- */}
      <section className={`${card} flex flex-col gap-5 p-4 sm:flex-row sm:items-center sm:p-6`}>
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-600 to-fuchsia-600">
          <Flag size={20} className="text-white" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-white">{roadmap.goal}</h2>
          <p className="mt-0.5 text-sm text-slate-400">
            {roadmap.duration} · {doneCount} of {allTasks.length} tasks done
          </p>
        </div>
        <div className="sm:w-64">
          <p className="mb-1.5 text-right text-sm font-semibold text-white">{progress}%</p>
          <div className="h-2 rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-linear-to-r from-indigo-500 to-fuchsia-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </section>

      {/* ---------- Steps (the left border + numbers make the timeline) ---------- */}
      <ol className="mt-6 ml-4 space-y-6 border-l border-white/10">
        {roadmap.steps.map((step, index) => {
          const stepDone = step.tasks.every((task) => doneTasks.includes(task));

          return (
            <li key={step.title} className="relative pl-8">
              <span
                className={`absolute top-4 -left-4 flex size-8 items-center justify-center rounded-full text-sm font-bold text-always-white ${
                  stepDone ? 'bg-emerald-600' : 'bg-violet-600'
                }`}
              >
                {stepDone ? <Check size={16} /> : index + 1}
              </span>

              <div className={`${card} p-4 sm:p-6`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-white">{step.title}</h3>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <CalendarDays size={13} /> {step.time}
                  </p>
                </div>

                <ul className="mt-3 space-y-1">
                  {step.tasks.map((task) => {
                    const done = doneTasks.includes(task);
                    return (
                      <li key={task}>
                        <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 text-sm transition hover:bg-white/[0.04]">
                          <input
                            type="checkbox"
                            checked={done}
                            onChange={() => toggleTask(task)}
                            className="mt-0.5 size-4 shrink-0 accent-violet-600"
                          />
                          <span className={done ? 'text-slate-500 line-through' : 'text-slate-200'}>{task}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>
    </>
  );
}
