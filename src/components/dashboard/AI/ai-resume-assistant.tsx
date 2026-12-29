import { useState, type FormEvent } from 'react';
import { CircleCheck, FileSearch, Lightbulb, Sparkles } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { btnPrimary, btnSecondary, card, input, label, tag } from '../shared/styles';

/*
  AI RESUME ASSISTANT (/dashboard/ai-studio/ai-resume-assistant)
  The user pastes resume points (one per line) and gets tips for every line.

  UI only: reviewLine() checks a few simple rules.
  Later: the backend / AI can review the text and also rewrite it.
*/

type LineReview = {
  text: string;
  tips: string[]; // empty = this line is good
};

/* ---------- Rules ---------- */

const MIN_WORDS = 6;
const MAX_WORDS = 30;

// Weak ways to start a line, and a stronger word to use
const WEAK_STARTS = [
  { phrase: 'responsible for', better: 'Led' },
  { phrase: 'worked on', better: 'Built' },
  { phrase: 'helped', better: 'Supported' },
  { phrase: 'involved in', better: 'Contributed to' },
];

const STRONG_VERBS = ['Built', 'Led', 'Reduced', 'Increased', 'Launched', 'Designed', 'Automated', 'Improved', 'Delivered'];

const SAMPLE_TEXT = `Responsible for the company dashboard
Reduced page load time by 60% by splitting code and compressing images
Worked on bug fixes for the mobile app with 3 other developers`;

function reviewLine(text: string): LineReview {
  const tips: string[] = [];
  const wordCount = text.split(/\s+/).length;
  const weakStart = WEAK_STARTS.find(({ phrase }) => text.toLowerCase().startsWith(phrase));

  if (weakStart) tips.push(`Start with a strong verb like "${weakStart.better}" instead of "${weakStart.phrase}".`);
  if (!/\d/.test(text)) tips.push('Add a number to show the result, for example how many users or how much time you saved.');
  if (wordCount < MIN_WORDS) tips.push('This is very short. Say what you did and what changed because of it.');
  if (wordCount > MAX_WORDS) tips.push(`This is long. Try to stay under ${MAX_WORDS} words.`);

  return { text, tips };
}

// Splits the text into lines, removes bullet signs and empty lines, and reviews each line
function reviewText(text: string) {
  return text
    .split('\n')
    .map((line) => line.replace(/^[\s•*–-]+/, '').trim())
    .filter(Boolean)
    .map(reviewLine);
}

/* ---------- The page ---------- */

export default function AiResumeAssistant() {
  const [text, setText] = useState('');
  const [reviews, setReviews] = useState<LineReview[]>([]);

  const goodLines = reviews.filter((review) => review.tips.length === 0).length;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setReviews(reviewText(text));
  }

  return (
    <>
      <PageHeader title="AI Resume Assistant" description="Get simple, clear tips to make every resume point stronger." />

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-4 sm:space-y-6">
          {/* ---------- Form ---------- */}
          <form onSubmit={handleSubmit} className={`${card} p-4 sm:p-6`}>
            <label htmlFor="resume-text" className={label}>
              Your resume points (one per line)
            </label>
            <textarea
              id="resume-text"
              rows={9}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Built a dashboard used by 40,000 people…"
              className={input}
            />
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={!text.trim()}
                className={`${btnPrimary} flex-1 disabled:pointer-events-none disabled:opacity-50`}
              >
                <Sparkles size={16} /> Review my points
              </button>
              <button type="button" onClick={() => setText(SAMPLE_TEXT)} className={btnSecondary}>
                Use an example
              </button>
            </div>
          </form>

          {/* ---------- Strong verbs ---------- */}
          <section className={`${card} p-4 sm:p-6`}>
            <h2 className="font-semibold text-white">Strong verbs to start with</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {STRONG_VERBS.map((verb) => (
                <li key={verb} className={`${tag} py-1`}>
                  {verb}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* ---------- Review ---------- */}
        <section aria-live="polite" className={`${card} min-w-0 p-4 sm:p-6`}>
          {reviews.length > 0 ? (
            <>
              <h2 className="font-semibold text-white">
                {goodLines} of {reviews.length} points look good
              </h2>
              <div className="mt-3 h-2 rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-linear-to-r from-indigo-500 to-fuchsia-500"
                  style={{ width: `${(goodLines / reviews.length) * 100}%` }}
                />
              </div>

              <ul className="mt-5 space-y-3">
                {reviews.map((review, index) => (
                  <li key={index} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                    <p className="text-sm break-words text-white">{review.text}</p>

                    {review.tips.length === 0 && (
                      <p className="mt-2 flex items-center gap-2 text-sm text-emerald-300">
                        <CircleCheck size={15} className="shrink-0" /> Looks good
                      </p>
                    )}
                    {review.tips.map((tip) => (
                      <p key={tip} className="mt-2 flex items-start gap-2 text-sm text-slate-400">
                        <Lightbulb size={15} className="mt-0.5 shrink-0 text-amber-400" /> {tip}
                      </p>
                    ))}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="flex flex-col items-center py-20 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
                <FileSearch size={24} />
              </span>
              <h2 className="mt-4 font-semibold text-white">Your review will show here</h2>
              <p className="mt-1 max-w-xs text-sm text-slate-400">Paste a few points from your resume, or start with the example.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
