import { useState } from 'react';
import { Building2, MapPin, Search, Star, Users } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { card, input } from '../shared/styles';

/*
  COMPANIES DIRECTORY (/dashboard/job-management/companies-directory)
  Browse companies, search by name or industry, and follow the ones you like (UI only).
*/

const COMPANIES = [
  { name: 'Postman', industry: 'Developer Tools', location: 'Bengaluru', size: '1000+', rating: 4.5, openJobs: 14 },
  { name: 'CRED', industry: 'Fintech', location: 'Bengaluru', size: '500–1000', rating: 4.3, openJobs: 9 },
  { name: 'Razorpay', industry: 'Payments', location: 'Bengaluru', size: '1000+', rating: 4.2, openJobs: 22 },
  { name: 'Swiggy', industry: 'Food Delivery', location: 'Bengaluru', size: '5000+', rating: 4.0, openJobs: 31 },
  { name: 'Zoho', industry: 'SaaS', location: 'Chennai', size: '10000+', rating: 4.4, openJobs: 18 },
  { name: 'Freshworks', industry: 'SaaS', location: 'Chennai', size: '5000+', rating: 4.1, openJobs: 11 },
  { name: 'Groww', industry: 'Fintech', location: 'Bengaluru', size: '1000+', rating: 4.3, openJobs: 7 },
  { name: 'Meesho', industry: 'E-commerce', location: 'Bengaluru', size: '1000+', rating: 4.0, openJobs: 12 },
];

export default function CompaniesDirectory() {
  const [search, setSearch] = useState('');
  const [following, setFollowing] = useState<string[]>(['Postman']); // names of followed companies

  function toggleFollow(name: string) {
    if (following.includes(name)) {
      setFollowing(following.filter((n) => n !== name));
    } else {
      setFollowing([...following, name]);
    }
  }

  const companies = COMPANIES.filter((company) =>
    `${company.name} ${company.industry}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeader title="Companies Directory" description="Explore companies that are hiring and follow the ones you like." />

      <div className="relative mb-5 max-w-md">
        <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search company or industry"
          className={`${input} pl-10`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {companies.map((company) => {
          const isFollowing = following.includes(company.name);
          return (
            <article key={company.name} className={`${card} flex flex-col p-5 transition hover:border-violet-500/40`}>
              <div className="flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-fuchsia-500 text-lg font-bold text-white">
                  {company.name[0]}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{company.name}</p>
                  <p className="text-sm text-slate-400">{company.industry}</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-400">
                <p className="flex items-center gap-1.5"><MapPin size={14} /> {company.location}</p>
                <p className="flex items-center gap-1.5"><Users size={14} /> {company.size}</p>
                <p className="flex items-center gap-1.5"><Star size={14} className="text-amber-400" /> {company.rating}</p>
                <p className="flex items-center gap-1.5"><Building2 size={14} /> {company.openJobs} jobs</p>
              </div>

              <button
                type="button"
                onClick={() => toggleFollow(company.name)}
                className={`mt-5 rounded-lg border py-2 text-sm font-medium transition ${
                  isFollowing
                    ? 'border-violet-500 bg-violet-500/15 text-white'
                    : 'border-white/10 text-slate-300 hover:border-white/20 hover:bg-white/[0.06]'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </article>
          );
        })}
      </div>

      {companies.length === 0 && (
        <p className="py-12 text-center text-sm text-slate-400">No companies match “{search}”.</p>
      )}
    </>
  );
}
