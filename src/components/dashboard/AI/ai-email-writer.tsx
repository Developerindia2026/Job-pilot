import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Check, Copy, Loader2, Mail, Send, Sparkles } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { getProfile } from '../shared/sampleData';
import { btnPrimary, btnSecondary, card, chip, input, label } from '../shared/styles';

/*
  AI EMAIL WRITER (/dashboard/ai-studio/ai-email-writer)
  Left: choose the kind of email and fill in the details. Right: the email.

  UI only: the emails come from the TEMPLATES below.
  Later: call the backend in handleSubmit() instead of the setTimeout.
*/

type EmailForm = {
  name: string; // who receives the email
  company: string;
  role: string;
  note: string; // anything extra the user wants to say
};

type Template = {
  label: string;
  subject: (form: EmailForm) => string;
  body: (form: EmailForm) => string;
};

/* ---------- Templates: to add a new kind of email, add it here ---------- */

const TEMPLATES: Template[] = [
  {
    label: 'Follow-up',
    subject: ({ role }) => `Following up on my ${role} application`,
    body: ({ role, company }) =>
      `I recently applied for the ${role} role at ${company} and wanted to check if there is any update.\n\nI am still very interested, and happy to share anything else you need.`,
  },
  {
    label: 'Thank you',
    subject: ({ role }) => `Thank you for the ${role} interview`,
    body: ({ role, company }) =>
      `Thank you for taking the time to talk with me about the ${role} role. I enjoyed learning more about the team at ${company}.\n\nOur conversation made me even more interested in the role. I look forward to hearing from you.`,
  },
  {
    label: 'Referral request',
    subject: ({ role, company }) => `Referral for the ${role} role at ${company}`,
    body: ({ role, company }) =>
      `I hope you are doing well. I saw that ${company} is hiring for the ${role} role, and I think it fits my experience.\n\nWould you be comfortable referring me? I can send my resume and a short summary to make it easy. No problem at all if not.`,
  },
  {
    label: 'Cold email',
    subject: ({ role, company }) => `${role} interested in ${company}`,
    body: ({ role, company }) =>
      `I have been following the work at ${company}, and I would love to be part of it as a ${role}.\n\nDo you have 15 minutes this week or next for a short call?`,
  },
  {
    label: 'Salary discussion',
    subject: ({ role }) => `Regarding the ${role} offer`,
    body: ({ role, company }) =>
      `Thank you for the offer to join ${company} as a ${role}. I am excited about the team and the work.\n\nBased on my experience and the current market, I would like to discuss the salary. Could we set up a short call?`,
  },
];

/* ---------- The page ---------- */

export default function AiEmailWriter() {
  const [template, setTemplate] = useState(TEMPLATES[0]);
  const [form, setForm] = useState<EmailForm>({ name: '', company: '', role: '', note: '' });

  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [written, setWritten] = useState(false); // is there an email to show?
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []); // leaving the page: stop the timer

  // Opens the user's own email app with the subject and text filled in
  const mailLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  // Change one field, e.g. updateField('name', 'Asha')
  function updateField(name: keyof EmailForm, value: string) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setCopied(false);

    timer.current = window.setTimeout(() => {
      const paragraphs = [
        `Hi ${form.name.trim() || 'there'},`,
        template.body(form),
        form.note.trim(),
        `Best regards,\n${getProfile().fullName}`,
      ];
      setSubject(template.subject(form));
      setBody(paragraphs.filter(Boolean).join('\n\n')); // filter removes the empty note
      setWritten(true);
      setLoading(false);
    }, 900);
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      setCopied(true);
    } catch (error) {
      console.log('Copy failed:', error);
    }
  }

  return (
    <>
      <PageHeader title="AI Email Writer" description="Write clear, polite emails to recruiters and contacts in seconds." />

      {/* ---------- Kind of email ---------- */}
      <div role="group" aria-label="Kind of email" className="mb-4 flex flex-wrap gap-2 sm:mb-6">
        {TEMPLATES.map((item) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={item.label === template.label}
            onClick={() => setTemplate(item)}
            className={chip(item.label === template.label)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-5">
        {/* ---------- Form ---------- */}
        <form onSubmit={handleSubmit} className={`${card} space-y-4 p-4 sm:p-6 lg:col-span-2`}>
          <div>
            <label htmlFor="name" className={label}>
              Who are you writing to? (optional)
            </label>
            <input
              id="name"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              placeholder="First name"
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
            <label htmlFor="note" className={label}>
              Anything to add? (optional)
            </label>
            <textarea
              id="note"
              rows={3}
              value={form.note}
              onChange={(e) => updateField('note', e.target.value)}
              placeholder="I am available from Monday…"
              className={input}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`${btnPrimary} w-full disabled:pointer-events-none disabled:opacity-60`}
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? 'Writing…' : 'Write email'}
          </button>
        </form>

        {/* ---------- Email ---------- */}
        <section className={`${card} p-4 sm:p-6 lg:col-span-3`}>
          {written ? (
            <>
              <label htmlFor="subject" className={label}>
                Subject
              </label>
              <input
                id="subject"
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setCopied(false);
                }}
                className={input}
              />

              <label htmlFor="body" className={`${label} mt-4`}>
                Message
              </label>
              <textarea
                id="body"
                rows={14}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  setCopied(false);
                }}
                className={`${input} leading-relaxed`}
              />

              <div className="mt-4 flex flex-wrap gap-2">
                <a href={mailLink} className={btnPrimary}>
                  <Send size={16} /> Open in email app
                </a>
                <button type="button" onClick={copyEmail} className={btnSecondary}>
                  {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-20 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
                <Mail size={24} />
              </span>
              <h2 className="mt-4 font-semibold text-white">Your email will show here</h2>
              <p className="mt-1 max-w-xs text-sm text-slate-400">Choose the kind of email, add the details and press Write email.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
