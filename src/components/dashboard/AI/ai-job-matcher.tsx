import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck, CirclePlus, MapPin, Target } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { getProfile, JOBS } from '../shared/sampleData';
import { btnPrimary, btnSecondary, card, input, label } from '../shared/styles';

/*
  AI JOB MATCHER (/dashboard/ai-studio/ai-job-matcher)
  Compares a job with the skills in the user's profile.

  How it works:
  1. The user pastes a job description, or picks one of the sample jobs.
  2. findSkills() finds the skills written in the text.
  3. compareSkills() splits them into "you have" and "missing".

  UI only: it looks for known skill names. Later the backend / AI can do this better.
*/

type MatchResult = {
  title: string;
  matched: string[]; // skills the user has
  missing: string[]; // skills the user does not have
  score: number; // 0-100
};

/* ---------- Finding and comparing skills ---------- */

// Skill names we can find in a text. Add more here.
const KNOWN_SKILLS = [
  'React', 'React Native', 'Next.js', 'Vue', 'Angular', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS',
  'Redux', 'GraphQL', 'REST APIs', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'MySQL', 'Python', 'Java', 'AWS',
  'Docker', 'Kubernetes', 'Git', 'Jest', 'Vitest', 'Playwright', 'Figma',
];

function findSkills(text: string, userSkills: string[]) {
  // Set removes duplicates
  const allSkills = [...new Set([...KNOWN_SKILLS, ...userSkills])];

  return allSkills.filter((skill) => {
    const safeSkill = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // "Next.js" -> "Next\.js"
    // The skill must be a whole word, so "Java" is not found inside "JavaScript"
    return new RegExp(`(?<!\\w)${safeSkill}(?!\\w)`, 'i').test(text);
  });
}

function compareSkills(title: string, jobSkills: string[], userSkills: string[]): MatchResult {
  const userSkillNames = userSkills.map((skill) => skill.toLowerCase());
  const matched = jobSkills.filter((skill) => userSkillNames.includes(skill.toLowerCase()));
  const missing = jobSkills.filter((skill) => !userSkillNames.includes(skill.toLowerCase()));

  return { title, matched, missing, score: Math.round((matched.length / jobSkills.length) * 100) };
}

/* ---------- The page ---------- */

export default function AiJobMatcher() {
  const { skills: userSkills } = getProfile();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<MatchResult | null>(null);

  const resultBox = useRef<HTMLElement>(null);

  // Show the result. On phones it is below the form, so scroll to it.
  function showResult(newResult: MatchResult) {
    setError('');
    setResult(newResult);
    resultBox.current?.scrollIntoView({ block: 'nearest' });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const jobSkills = findSkills(description, userSkills);
    if (jobSkills.length === 0) {
      setError('We could not find any skills in this text. Please paste the full job description.');
      return;
    }
    showResult(compareSkills(title.trim() || 'This job', jobSkills, userSkills));
  }

  return (
    <>
      <PageHeader title="AI Job Matcher" description="See how well a job fits your profile before you apply." />

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-2">
        {/* ---------- Form ---------- */}
        <form onSubmit={handleSubmit} className={`${card} space-y-4 p-4 sm:p-6`}>
          <div>
            <label htmlFor="job-title" className={label}>
              Job title (optional)
            </label>
            <input
              id="job-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Frontend Engineer"
              className={input}
            />
          </div>
          <div>
            <label htmlFor="job-description" className={label}>
              Job description
            </label>
            <textarea
              id="job-description"
              rows={9}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste the full job description here…"
              className={input}
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs text-rose-400">
                {error}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={!description.trim()}
            className={`${btnPrimary} w-full disabled:pointer-events-none disabled:opacity-50`}
          >
            <Target size={16} /> Check my match
          </button>
        </form>

        {/* ---------- Result ---------- */}
        <section ref={resultBox} aria-live="polite" className={`${card} scroll-mt-20 p-4 sm:p-6`}>
          {result ? (
            <>
              <div className="flex items-center gap-4">
                <ScoreCircle score={result.score} />
                <div className="min-w-0">
                  <h2 className="font-semibold break-words text-white">{result.title}</h2>
                  <p className="mt-1 text-sm text-slate-400">
                    You have {result.matched.length} of {result.matched.length + result.missing.length} skills we found.
                  </p>
                </div>
              </div>

              <SkillList title="Skills you have" skills={result.matched} color="green" />
              <SkillList title="Missing skills" skills={result.missing} color="amber" />

              <Link
                to={`/dashboard/profile/${getProfile().id}`}
                className={`${btnSecondary} mt-6 w-full`}
              >
                Update my skills
              </Link>
            </>
          ) : (
            <div className="flex flex-col items-center py-16 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
                <Target size={24} />
              </span>
              <h2 className="mt-4 font-semibold text-white">Your result will show here</h2>
              <p className="mt-1 max-w-xs text-sm text-slate-400">Paste a job description, or try one of the jobs below.</p>
            </div>
          )}
        </section>
      </div>

      {/* ---------- Sample jobs ---------- */}
      <h2 className="mt-8 mb-3 font-semibold text-white">Try with these jobs</h2>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {JOBS.slice(0, 6).map((job) => (
          <li key={job.id} className={`${card} flex items-center gap-3 p-4`}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{job.title}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                <MapPin size={12} className="shrink-0" />
                <span className="truncate">
                  {job.company} · {job.location}
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => showResult(compareSkills(`${job.title} at ${job.company}`, job.skills, userSkills))}
              aria-label={`Check match for ${job.title} at ${job.company}`}
              className={`${btnSecondary} shrink-0`}
            >
              Check
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ---------- Small parts used by the page ---------- */

// Circle that fills up with the score
function ScoreCircle({ score }: { score: number }) {
  const color = score >= 70 ? 'text-emerald-400' : score >= 40 ? 'text-amber-400' : 'text-rose-400';

  return (
    <div className="relative size-20 shrink-0">
      {/* pathLength=100 means: strokeDasharray "70 100" fills 70% of the circle */}
      <svg viewBox="0 0 36 36" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="none" strokeWidth="3" className="stroke-white/10" />
        <circle
          cx="18"
          cy="18"
          r="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          pathLength={100}
          strokeDasharray={`${score} 100`}
          className={color}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-white">{score}%</span>
    </div>
  );
}

type SkillListProps = {
  title: string;
  skills: string[];
  color: 'green' | 'amber';
};

function SkillList({ title, skills, color }: SkillListProps) {
  const Icon = color === 'green' ? CircleCheck : CirclePlus;
  const colorClass = color === 'green' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-amber-500/10 text-amber-300';

  return (
    <div className="mt-6">
      <h3 className="mb-2 text-sm font-medium text-slate-300">{title}</h3>
      {skills.length === 0 && <p className="text-sm text-slate-500">None</p>}
      <ul className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <li key={skill} className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm ${colorClass}`}>
            <Icon size={14} /> {skill}
          </li>
        ))}
      </ul>
    </div>
  );
}
