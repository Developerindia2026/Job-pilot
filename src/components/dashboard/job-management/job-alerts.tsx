import { useState } from 'react';
import { BellRing, Plus } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { btnPrimary, card, tag } from '../shared/styles';

/*
  JOB ALERTS (/dashboard/job-management/job-alerts)
  Saved searches that notify the user about new jobs. Each alert can be turned on/off.
*/

type Alert = {
  id: number;
  name: string;
  filters: string[];
  frequency: string;
  newJobs: number;
  active: boolean;
};

const INITIAL_ALERTS: Alert[] = [
  { id: 1, name: 'React Developer', filters: ['Bengaluru', 'Remote', '₹15 LPA+'], frequency: 'Daily', newJobs: 12, active: true },
  { id: 2, name: 'Frontend Intern', filters: ['Any city', 'Internship'], frequency: 'Instant', newJobs: 4, active: true },
  { id: 3, name: 'Full Stack Engineer', filters: ['Hybrid', '3–5 yrs'], frequency: 'Weekly', newJobs: 0, active: false },
];

export default function JobAlerts() {
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);

  // Flip one alert between on and off
  function toggleAlert(id: number) {
    setAlerts(alerts.map((alert) => (alert.id === id ? { ...alert, active: !alert.active } : alert)));
  }

  return (
    <>
      <PageHeader title="Job Alerts" description="Get notified as soon as new matching jobs are posted.">
        <button type="button" className={btnPrimary}>
          <Plus size={16} /> New alert
        </button>
      </PageHeader>

      <ul className="space-y-3">
        {alerts.map((alert) => (
          <li key={alert.id} className={`${card} flex items-start gap-4 p-4 sm:items-center sm:p-5`}>
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
                alert.active ? 'bg-violet-500/15 text-violet-300' : 'bg-white/[0.04] text-slate-500'
              }`}
            >
              <BellRing size={19} />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-semibold text-white">{alert.name}</p>
                {alert.newJobs > 0 && alert.active && (
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-300">
                    {alert.newJobs} new
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {alert.filters.map((filter) => (
                  <span key={filter} className={tag}>
                    {filter}
                  </span>
                ))}
                <span className="text-xs text-slate-500 sm:ml-1">· {alert.frequency}</span>
              </div>
            </div>

            {/* On / off switch */}
            <button
              type="button"
              role="switch"
              aria-checked={alert.active}
              aria-label={`Turn ${alert.name} alert ${alert.active ? 'off' : 'on'}`}
              onClick={() => toggleAlert(alert.id)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${alert.active ? 'bg-violet-600' : 'bg-white/15'}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-always-white shadow transition-transform ${
                  alert.active ? 'translate-x-5' : ''
                }`}
              />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
