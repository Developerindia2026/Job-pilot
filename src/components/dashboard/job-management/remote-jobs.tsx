import { useState } from 'react';
import { Globe } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import JobCard from '../shared/JobCard';
import { JOBS } from '../shared/sampleData';
import { card, chip } from '../shared/styles';

/*
  REMOTE JOBS (/dashboard/job-management/remote-jobs)
  Only remote jobs, with a filter for where the company hires from.
*/

const REGIONS = ['Anywhere', 'India only', 'Worldwide'] as const;
type Region = (typeof REGIONS)[number];

export default function RemoteJobs() {
  const [region, setRegion] = useState<Region>('Anywhere');

  const remoteJobs = JOBS.filter((job) => {
    if (job.workMode !== 'Remote') return false;
    if (region === 'Worldwide') return job.location === 'Worldwide';
    if (region === 'India only') return job.location !== 'Worldwide';
    return true; // Anywhere
  });

  return (
    <>
      <PageHeader title="Remote Jobs" description="Work from home roles from India and around the world." />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Globe size={16} className="mr-1 text-slate-500" />
        {REGIONS.map((r) => (
          <button key={r} type="button" onClick={() => setRegion(r)} className={chip(region === r)}>
            {r}
          </button>
        ))}
      </div>

      {remoteJobs.length > 0 ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {remoteJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      ) : (
        <div className={`${card} px-6 py-16 text-center`}>
          <p className="font-semibold text-white">No remote jobs here yet</p>
          <p className="mt-1 text-sm text-slate-400">Try another region.</p>
        </div>
      )}
    </>
  );
}
