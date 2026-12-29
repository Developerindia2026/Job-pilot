import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BellRing, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { btnPrimary, btnSecondary, card, chip, input, label, tag } from '../shared/styles';

/*
  JOB ALERTS (/dashboard/job-management/job-alerts)
  Saved searches that tell the user about new jobs.
  The user can add, edit, delete, and turn alerts on or off.

  The same form is used to add and to edit:
    form = null       -> the form is closed
    form.id = null    -> adding a new alert
    form.id = 2       -> editing alert 2

  UI only: sample data, changes are lost on refresh.
  /job-alerts?q=React&location=Pune  ->  opens the form with these values
*/

type Alert = {
  id: number;
  keyword: string;
  location: string;
  workMode: string;
  frequency: string;
  newJobs: number;
  active: boolean;
};

type AlertForm = {
  id: number | null;
  keyword: string;
  location: string;
  workMode: string;
  frequency: string;
};

const WORK_MODES = ['Any', 'Remote', 'Hybrid', 'On-site'];
const FREQUENCIES = ['Instant', 'Daily', 'Weekly'];

const SAMPLE_ALERTS: Alert[] = [
  { id: 1, keyword: 'React Developer', location: 'Bengaluru', workMode: 'Remote', frequency: 'Daily', newJobs: 12, active: true },
  { id: 2, keyword: 'Frontend Intern', location: 'India', workMode: 'Any', frequency: 'Instant', newJobs: 4, active: true },
  { id: 3, keyword: 'Full Stack Engineer', location: 'Pune', workMode: 'Hybrid', frequency: 'Weekly', newJobs: 0, active: false },
];

const EMPTY_FORM: AlertForm = { id: null, keyword: '', location: '', workMode: 'Any', frequency: 'Daily' };

export default function JobAlerts() {
  const [searchParams] = useSearchParams();
  const keywordFromUrl = searchParams.get('q');

  const [alerts, setAlerts] = useState(SAMPLE_ALERTS);
  const [form, setForm] = useState<AlertForm | null>(
    keywordFromUrl
      ? { ...EMPTY_FORM, keyword: keywordFromUrl, location: searchParams.get('location') ?? '' }
      : null,
  );

  // Flip one alert between on and off
  function toggleAlert(id: number) {
    setAlerts(alerts.map((alert) => (alert.id === id ? { ...alert, active: !alert.active } : alert)));
  }

  function deleteAlert(id: number) {
    setAlerts(alerts.filter((alert) => alert.id !== id));
    if (form?.id === id) setForm(null); // it was being edited
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!form?.keyword.trim()) return;

    const values = {
      keyword: form.keyword.trim(),
      location: form.location.trim() || 'India',
      workMode: form.workMode,
      frequency: form.frequency,
    };

    if (form.id === null) {
      setAlerts([{ id: Date.now(), ...values, newJobs: 0, active: true }, ...alerts]);
    } else {
      setAlerts(alerts.map((alert) => (alert.id === form.id ? { ...alert, ...values } : alert)));
    }
    setForm(null);
  }

  return (
    <>
      <PageHeader title="Job Alerts" description="Get notified as soon as new matching jobs are posted.">
        <button type="button" onClick={() => setForm(EMPTY_FORM)} className={btnPrimary}>
          <Plus size={16} /> New alert
        </button>
      </PageHeader>

      {/* ---------- Add / edit form ---------- */}
      {form && (
        // key: opening another alert makes a fresh form, so autoFocus works again
        <form key={form.id ?? 'new'} onSubmit={handleSubmit} className={`${card} mb-6 p-4 sm:p-6`}>
          <h2 className="mb-4 font-semibold text-white">{form.id === null ? 'New alert' : 'Edit alert'}</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="keyword" className={label}>
                Job title or skill
              </label>
              <input
                id="keyword"
                autoFocus
                required
                value={form.keyword}
                onChange={(e) => setForm({ ...form, keyword: e.target.value })}
                placeholder="React Developer"
                className={input}
              />
            </div>
            <div>
              <label htmlFor="location" className={label}>
                Location
              </label>
              <input
                id="location"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="India"
                className={input}
              />
            </div>
            <ChipChoice
              title="Work mode"
              options={WORK_MODES}
              selected={form.workMode}
              onSelect={(workMode) => setForm({ ...form, workMode })}
            />
            <ChipChoice
              title="How often?"
              options={FREQUENCIES}
              selected={form.frequency}
              onSelect={(frequency) => setForm({ ...form, frequency })}
            />
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setForm(null)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary}>
              {form.id === null ? 'Create alert' : 'Save changes'}
            </button>
          </div>
        </form>
      )}

      {/* ---------- Alerts ---------- */}
      <ul className="space-y-3">
        {alerts.map((alert) => (
          <li key={alert.id} className={`${card} p-4 sm:p-5`}>
            <div className="flex items-start gap-4">
              <span
                className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                  alert.active ? 'bg-violet-500/15 text-violet-300' : 'bg-white/[0.04] text-slate-500'
                }`}
              >
                <BellRing size={19} />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold break-words text-white">{alert.keyword}</h2>
                  {alert.newJobs > 0 && alert.active && (
                    <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300">
                      {alert.newJobs} new
                    </span>
                  )}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className={tag}>{alert.location}</span>
                  <span className={tag}>{alert.workMode === 'Any' ? 'Any work mode' : alert.workMode}</span>
                  <span className={tag}>{alert.frequency}</span>
                </div>
              </div>

              {/* On / off switch */}
              <button
                type="button"
                role="switch"
                aria-checked={alert.active}
                aria-label={`${alert.keyword} alert`}
                onClick={() => toggleAlert(alert.id)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${alert.active ? 'bg-violet-600' : 'bg-white/15'}`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-always-white shadow transition-transform ${
                    alert.active ? 'translate-x-5' : ''
                  }`}
                />
              </button>
            </div>

            {/* Actions */}
            <div className="mt-4 flex items-center gap-1 border-t border-white/5 pt-3">
              <Link
                to={`/dashboard/job-management/find-jobs?q=${encodeURIComponent(alert.keyword)}&location=${encodeURIComponent(alert.location)}`}
                className="mr-auto flex items-center gap-1.5 text-sm font-medium text-violet-300 hover:underline"
              >
                <Search size={14} /> View jobs
              </Link>
              <button
                type="button"
                onClick={() => {
                  setForm({ ...alert });
                  window.scrollTo({ top: 0 }); // the form is at the top of the page
                }}
                aria-label={`Edit ${alert.keyword} alert`}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-white"
              >
                <Pencil size={16} />
              </button>
              <button
                type="button"
                onClick={() => deleteAlert(alert.id)}
                aria-label={`Delete ${alert.keyword} alert`}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-rose-400"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </li>
        ))}
      </ul>

      {alerts.length === 0 && (
        <div className={`${card} flex flex-col items-center px-6 py-16 text-center`}>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <BellRing size={24} />
          </span>
          <h2 className="mt-4 font-semibold text-white">No alerts yet</h2>
          <p className="mt-1 text-sm text-slate-400">Create an alert and we will look for new jobs for you.</p>
        </div>
      )}
    </>
  );
}

/* ---------- Small parts used by the page ---------- */

type ChipChoiceProps = {
  title: string;
  options: string[];
  selected: string;
  onSelect: (option: string) => void;
};

// A row of chips where only one can be selected
function ChipChoice({ title, options, selected, onSelect }: ChipChoiceProps) {
  return (
    <div role="group" aria-label={title}>
      <p className={label}>{title}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={selected === option}
            onClick={() => onSelect(option)}
            className={chip(selected === option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
