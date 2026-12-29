import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Building2, Check, MapPin, Plus, Search, Star, Users } from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { btnSecondary, card, chip, input } from '../shared/styles';

/*
  COMPANIES DIRECTORY (/dashboard/job-management/companies-directory)
  Browse companies, filter them, and follow the ones you like.
  "View jobs" opens Find Jobs and searches for that company.

  UI only: sample data. Followed companies are lost on refresh.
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

const SORT_OPTIONS = ['Most open jobs', 'Highest rated', 'Name (A–Z)'];

// "All" + every industry once
const INDUSTRIES = ['All', ...new Set(COMPANIES.map((company) => company.industry))];

export default function CompaniesDirectory() {
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');
  const [sortBy, setSortBy] = useState(SORT_OPTIONS[0]);
  const [following, setFollowing] = useState<string[]>(['Postman']); // names of followed companies
  const [showFollowing, setShowFollowing] = useState(false); // show only followed companies

  const companies = COMPANIES.filter((company) => industry === 'All' || company.industry === industry)
    .filter((company) => !showFollowing || following.includes(company.name))
    .filter((company) =>
      `${company.name} ${company.industry} ${company.location}`.toLowerCase().includes(search.trim().toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === 'Highest rated') return b.rating - a.rating;
      if (sortBy === 'Name (A–Z)') return a.name.localeCompare(b.name);
      return b.openJobs - a.openJobs;
    });

  function toggleFollow(name: string) {
    if (following.includes(name)) {
      setFollowing(following.filter((item) => item !== name));
    } else {
      setFollowing([...following, name]);
    }
  }

  function clearFilters() {
    setSearch('');
    setIndustry('All');
    setShowFollowing(false);
  }

  return (
    <>
      <PageHeader title="Companies Directory" description="Explore companies that are hiring and follow the ones you like.">
        <button
          type="button"
          aria-pressed={showFollowing}
          onClick={() => setShowFollowing(!showFollowing)}
          className={`${btnSecondary} aria-pressed:border-violet-500 aria-pressed:bg-violet-500/15`}
        >
          <Check size={16} /> Following ({following.length})
        </button>
      </PageHeader>

      {/* ---------- Search, sort and industry ---------- */}
      <section className={`${card} space-y-4 p-4 sm:p-5`}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search companies"
              placeholder="Company, industry or city"
              className={`${input} pl-10`}
            />
          </div>
          <div className="sm:w-48">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} aria-label="Sort companies" className={input}>
              {SORT_OPTIONS.map((option) => (
                <option key={option} className="bg-ink-900">
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div role="group" aria-label="Industry" className="flex flex-wrap gap-2">
          {INDUSTRIES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={industry === item}
              onClick={() => setIndustry(item)}
              className={chip(industry === item)}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <p role="status" className="my-4 text-sm text-slate-500">
        Companies found: {companies.length}
      </p>

      {/* ---------- Companies ---------- */}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {companies.map((company) => {
          const isFollowing = following.includes(company.name);

          return (
            <li key={company.name} className={`${card} flex flex-col p-5 transition hover:border-violet-500/40`}>
              <div className="flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-fuchsia-500 text-lg font-bold text-white">
                  {company.name[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-semibold text-white">{company.name}</h2>
                  <p className="truncate text-sm text-slate-400">{company.industry}</p>
                </div>
                <span className="flex items-center gap-1 text-sm font-medium text-white">
                  <Star size={14} fill="currentColor" className="text-amber-400" /> {company.rating.toFixed(1)}
                </span>
              </div>

              <ul className="my-5 space-y-2 text-sm text-slate-400">
                <li className="flex items-center gap-2">
                  <MapPin size={14} className="shrink-0" /> {company.location}
                </li>
                <li className="flex items-center gap-2">
                  <Users size={14} className="shrink-0" /> {company.size} people
                </li>
                <li className="flex items-center gap-2">
                  <Briefcase size={14} className="shrink-0" /> {company.openJobs} open jobs
                </li>
              </ul>

              {/* mt-auto keeps the buttons at the bottom of the card */}
              <div className="mt-auto flex gap-2">
                <button
                  type="button"
                  aria-pressed={isFollowing}
                  aria-label={`Follow ${company.name}`}
                  onClick={() => toggleFollow(company.name)}
                  className={`${btnSecondary} flex-1 aria-pressed:border-violet-500 aria-pressed:bg-violet-500/15`}
                >
                  {isFollowing ? <Check size={15} /> : <Plus size={15} />} {isFollowing ? 'Following' : 'Follow'}
                </button>
                <Link
                  to={`/dashboard/job-management/find-jobs?q=${encodeURIComponent(company.name)}`}
                  aria-label={`View jobs at ${company.name}`}
                  className={`${btnSecondary} flex-1`}
                >
                  View jobs
                </Link>
              </div>
            </li>
          );
        })}
      </ul>

      {companies.length === 0 && (
        <div className={`${card} flex flex-col items-center px-6 py-16 text-center`}>
          <span className="flex size-14 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300">
            <Building2 size={24} />
          </span>
          <h2 className="mt-4 font-semibold text-white">No companies found</h2>
          <p className="mt-1 text-sm text-slate-400">Try another search or industry.</p>
          <button type="button" onClick={clearFilters} className={`${btnSecondary} mt-5`}>
            Clear filters
          </button>
        </div>
      )}
    </>
  );
}
