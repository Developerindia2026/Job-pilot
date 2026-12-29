import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Download, FileText, Loader2, Sparkles } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { getProfile, type Profile } from '../shared/sampleData';
import { btnPrimary, btnSecondary, card, chip, input, label } from '../shared/styles';

/*
  AI COVER LETTER GENERATOR (/dashboard/ai-studio/ai-cover-letter-generator)
  Left: details about the job. Right: the letter, which the user can edit, copy or download.

  UI only: writeLetter() fills a fixed template with the form and the user's profile.
  Later: call the backend in handleSubmit() instead of the setTimeout.
*/

const TONES = ['Professional', 'Friendly', 'Confident'] as const;
type Tone = (typeof TONES)[number];

type LetterForm = {
  role: string;
  company: string;
  reason: string; // why the user wants this job
  tone: Tone;
};

/* ---------- Template ---------- */

const OPENINGS: Record<Tone, (form: LetterForm) => string> = {
  Professional: ({ role, company }) => `I am writing to apply for the ${role} position at ${company}.`,
  Friendly: ({ role, company }) => `I was really happy to see the ${role} opening at ${company}, and I would love to join your team.`,
  Confident: ({ role, company }) => `${company} needs a ${role} who can deliver from the first week. I am ready to do that.`,
};

const CLOSINGS: Record<Tone, string> = {
  Professional: 'Thank you for your time and consideration. I would welcome the chance to discuss my application.',
  Friendly: 'Thank you so much for reading. I would love to talk and learn more about your team!',
  Confident: 'I would like to show you what I can bring to your team. When can we talk?',
};

function writeLetter(form: LetterForm, profile: Profile) {
  const latestJob = profile.experience[0];

  const paragraphs = [
    'Dear Hiring Manager,',
    OPENINGS[form.tone](form),
    latestJob && `My latest role is ${latestJob.role} at ${latestJob.company}. ${latestJob.description}`,
    profile.skills.length > 0 && `My main skills are ${profile.skills.slice(0, 5).join(', ')}, and I enjoy using them to solve real problems.`,
    form.reason.trim(),
    CLOSINGS[form.tone],
    `Kind regards,\n${profile.fullName}\n${profile.email} · ${profile.phone}`,
  ];

  return paragraphs.filter(Boolean).join('\n\n'); // filter removes the empty paragraphs
}

/* ---------- The page ---------- */

export default function AiCoverLetterGenerator() {
  const [form, setForm] = useState<LetterForm>({ role: '', company: '', reason: '', tone: 'Professional' });
  const [letter, setLetter] = useState('');
  const [written, setWritten] = useState(false); // is there a letter to show?
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []); // leaving the page: stop the timer

  // Change one field, e.g. updateField('role', 'Designer')
  function updateField(name: keyof LetterForm, value: string) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setCopied(false);

    timer.current = window.setTimeout(() => {
      setLetter(writeLetter(form, getProfile()));
      setWritten(true);
      setLoading(false);
    }, 900);
  }

  async function copyLetter() {
    try {
      await navigator.clipboard.writeText(letter);
      setCopied(true);
    } catch (error) {
      console.log('Copy failed:', error);
    }
  }

  // Makes a text file in the browser and downloads it
  function downloadLetter() {
    const fileUrl = URL.createObjectURL(new Blob([letter], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = 'cover-letter.txt';
    link.click();
    URL.revokeObjectURL(fileUrl);
  }

  return (
    <>
      <PageHeader title="AI Cover Letter Generator" description="Create a cover letter from your profile, then make it your own." />

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-5">
        {/* ---------- Form ---------- */}
        <form onSubmit={handleSubmit} className={`${card} space-y-4 p-4 sm:p-6 lg:col-span-2`}>
          <div>
            <label htmlFor="role" className={label}>
              Job title
            </label>
            <input
              id="role"
              required
              value={form.role}
              onChange={(e) => updateField('role', e.target.value)}
              placeholder="Frontend Engineer"
              className={input}
            />
          </div>
          <div>
            <label htmlFor="company" className={label}>
              Company
            </label>
            <input
              id="company"
              required
              value={form.company}
              onChange={(e) => updateField('company', e.target.value)}
              placeholder="Company name"
              className={input}
            />
          </div>
          <div>
            <label htmlFor="reason" className={label}>
              Why do you want this job? (optional)
            </label>
            <textarea
              id="reason"
              rows={4}
              value={form.reason}
              onChange={(e) => updateField('reason', e.target.value)}
              placeholder="I have used your product for two years and…"
              className={input}
            />
          </div>

          <div role="group" aria-label="Tone">
            <p className={label}>Tone</p>
            <div className="flex flex-wrap gap-2">
              {TONES.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  aria-pressed={form.tone === tone}
                  onClick={() => updateField('tone', tone)}
                  className={chip(form.tone === tone)}
                >
                  {tone}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`${btnPrimary} w-full disabled:pointer-events-none disabled:opacity-60`}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? 'Writing…' : written ? 'Write again' : 'Generate letter'}
          </button>
        </form>

        {/* ---------- Letter ---------- */}
        <section className={`${card} p-4 sm:p-6 lg:col-span-3`}>
          {written ? (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-semibold text-white">Your cover letter</h2>
                <div className="flex gap-2">
                  <button type="button" onClick={copyLetter} className={btnSecondary}>
                    {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button type="button" onClick={downloadLetter} className={btnSecondary}>
                    <Download size={16} /> Download
                  </button>
                </div>
              </div>
              <textarea
                rows={20}
                value={letter}
                onChange={(e) => {
                  setLetter(e.target.value);
                  setCopied(false);
                }}
                aria-label="Cover letter"
                className={`${input} leading-relaxed`}
              />
              <p className="mt-2 text-xs text-slate-500">You can edit the text. Always read it before you send it.</p>
            </>
          ) : (
            <div className="flex flex-col items-center py-20 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
                <FileText size={24} />
              </span>
              <h2 className="mt-4 font-semibold text-white">Your letter will show here</h2>
              <p className="mt-1 max-w-xs text-sm text-slate-400">Add the job title and company, then generate your letter.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
