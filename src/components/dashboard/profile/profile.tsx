import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Briefcase,
  Circle,
  CircleCheck,
  CodeXml,
  Globe,
  GraduationCap,
  Link2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  SlidersHorizontal,
  Sparkles,
  Target,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import { btnPrimary, card, tag } from '../shared/styles';
import ProfileAvatar from '../shared/ProfileAvatar';
import { getProfile, getProfileSteps, getProfileStrength } from '../shared/sampleData';

/*
  PROFILE PAGE (/dashboard/profile)
  Left:  about · experience · education
  Right: profile strength · job preferences · skills · links
  The "Edit profile" button opens /dashboard/profile/:id (profileEdit.tsx).
*/
export default function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();

  const profile = getProfile();
  const steps = getProfileSteps(profile);
  const strength = getProfileStrength(profile);

  // The edit page sends { saved: true } here after saving
  const [showSaved, setShowSaved] = useState(location.state?.saved === true);

  // Forget that value, so the message does not come back when the page is refreshed
  useEffect(() => {
    if (location.state?.saved) navigate('/dashboard/profile', { replace: true, state: null });
  }, [location.state, navigate]);

  const preferences = [
    { label: 'Desired role', value: profile.desiredRole },
    { label: 'Work mode', value: profile.workModes.join(', ') },
    { label: 'Job type', value: profile.jobTypes.join(', ') },
    { label: 'Expected salary', value: profile.expectedSalary },
    { label: 'Notice period', value: profile.noticePeriod },
  ];

  const links = [
    { label: 'LinkedIn', url: profile.linkedin, icon: Link2 },
    { label: 'GitHub', url: profile.github, icon: CodeXml },
    { label: 'Portfolio', url: profile.portfolio, icon: Globe },
  ];

  return (
    <>
      <PageHeader title="My Profile" description="This is how JobPilot sees you when matching jobs.">
        <Link to={`/dashboard/profile/${profile.id}`} className={btnPrimary}>
          <Pencil size={16} /> Edit profile
        </Link>
      </PageHeader>

      {/* ---------- "Saved" message ---------- */}
      {showSaved && (
        <div
          role="status"
          className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300"
        >
          <CircleCheck size={18} className="shrink-0" />
          <p className="flex-1">Your profile has been updated.</p>
          <button
            type="button"
            onClick={() => setShowSaved(false)}
            aria-label="Close message"
            className="rounded-lg p-1 transition hover:bg-white/10"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ---------- Name, headline and contact ---------- */}
      <section className={`${card} overflow-hidden`}>
        <div className="h-28 bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-600 sm:h-36" />

        <div className="px-4 pb-5 sm:px-6 sm:pb-6">
          {/* -mt pulls the picture up, over the banner */}
          <ProfileAvatar
            fullName={profile.fullName}
            photo={profile.photo}
            className="relative -mt-12 size-24 text-3xl ring-4 ring-ink-900 sm:-mt-14 sm:size-28"
          />

          <h2 className="mt-4 text-xl font-bold break-words text-white sm:text-2xl">{profile.fullName}</h2>
          <p className="mt-1 text-sm break-words text-slate-300">{profile.headline}</p>

          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
            <li className="flex min-w-0 items-center gap-2">
              <Mail size={15} className="shrink-0 text-slate-500" />
              <span className="truncate">{profile.email}</span>
              <BadgeCheck size={15} className="shrink-0 text-emerald-400" aria-label="Verified email" />
            </li>
            <li className="flex items-center gap-2">
              <Phone size={15} className="shrink-0 text-slate-500" /> {profile.phone}
            </li>
            {profile.location && (
              <li className="flex items-center gap-2">
                <MapPin size={15} className="shrink-0 text-slate-500" /> {profile.location}
              </li>
            )}
          </ul>
        </div>
      </section>

      <div className="mt-4 grid items-start gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-3">
        {/* ==================== Left column ==================== */}
        <div className="min-w-0 space-y-4 sm:space-y-6 lg:col-span-2">
          <ProfileSection title="About" icon={UserRound}>
            <p className="text-sm leading-relaxed break-words whitespace-pre-line text-slate-300">
              {profile.about || 'Nothing added yet.'}
            </p>
          </ProfileSection>

          <ProfileSection title="Work experience" icon={Briefcase}>
            {profile.experience.length === 0 && <p className="text-sm text-slate-500">Nothing added yet.</p>}

            {/* The left border + dots make the timeline */}
            <ol className="ml-1.5 space-y-7 border-l border-white/10">
              {profile.experience.map((job) => (
                <li key={job.id} className="relative pl-6">
                  <span className="absolute top-1.5 -left-[5.5px] size-2.5 rounded-full bg-violet-500" />
                  <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                    <h3 className="min-w-0 text-sm font-semibold break-words text-white">{job.role}</h3>
                    <p className="shrink-0 text-xs text-slate-500">
                      {[job.start, job.end].filter(Boolean).join(' – ')}
                    </p>
                  </div>
                  <p className="mt-0.5 text-sm break-words text-violet-300">{job.company}</p>
                  {job.description && (
                    <p className="mt-2 text-sm leading-relaxed break-words whitespace-pre-line text-slate-400">
                      {job.description}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </ProfileSection>

          <ProfileSection title="Education" icon={GraduationCap}>
            {profile.education.length === 0 && <p className="text-sm text-slate-500">Nothing added yet.</p>}

            <ul className="space-y-5">
              {profile.education.map((item) => (
                <li key={item.id} className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold break-words text-white">{item.degree}</h3>
                    <p className="mt-0.5 text-sm break-words text-slate-400">{item.school}</p>
                  </div>
                  <p className="shrink-0 text-xs text-slate-500">
                    {[item.start, item.end].filter(Boolean).join(' – ')}
                  </p>
                </li>
              ))}
            </ul>
          </ProfileSection>
        </div>

        {/* ==================== Right column ==================== */}
        <div className="min-w-0 space-y-4 sm:space-y-6">
          <ProfileSection title="Profile strength" icon={Target}>
            <p className="text-3xl font-bold text-white">{strength}%</p>
            <div className="mt-3 h-2 rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-linear-to-r from-indigo-500 to-fuchsia-500"
                style={{ width: `${strength}%` }}
              />
            </div>

            <ul className="mt-5 space-y-2.5">
              {steps.map((step) => (
                <li key={step.label} className="flex items-center gap-2.5 text-sm">
                  {step.done ? (
                    <CircleCheck size={16} className="shrink-0 text-emerald-400" aria-label="Done" />
                  ) : (
                    <Circle size={16} className="shrink-0 text-slate-600" aria-label="Not done" />
                  )}
                  <span className={step.done ? 'text-slate-400' : 'text-white'}>{step.label}</span>
                  {!step.done && <span className="ml-auto text-xs text-violet-300">+{step.points}%</span>}
                </li>
              ))}
            </ul>
          </ProfileSection>

          <ProfileSection title="Job preferences" icon={SlidersHorizontal}>
            <dl className="space-y-3">
              {preferences.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 text-sm">
                  <dt className="shrink-0 text-slate-500">{label}</dt>
                  <dd className="min-w-0 text-right break-words text-slate-200">{value || 'Not set'}</dd>
                </div>
              ))}
            </dl>
          </ProfileSection>

          <ProfileSection title="Skills" icon={Sparkles}>
            {profile.skills.length === 0 && <p className="text-sm text-slate-500">Nothing added yet.</p>}

            <ul className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <li key={skill} className={`${tag} max-w-full truncate py-1`}>
                  {skill}
                </li>
              ))}
            </ul>
          </ProfileSection>

          <ProfileSection title="Links" icon={Link2}>
            <ul className="space-y-3">
              {links.map(({ label, url, icon: Icon }) => (
                <li key={label} className="flex items-center gap-3 text-sm">
                  <Icon size={16} className="shrink-0 text-slate-500" />
                  <span className="text-slate-400">{label}</span>
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto min-w-0 truncate text-violet-300 hover:text-white"
                    >
                      {url.replace(/^https?:\/\//i, '')}
                    </a>
                  ) : (
                    <span className="ml-auto text-slate-500">Not added</span>
                  )}
                </li>
              ))}
            </ul>
          </ProfileSection>
        </div>
      </div>
    </>
  );
}

/*
  A card with an icon and a title. Used for every section of this page.
  Usage:
    <ProfileSection title="Skills" icon={Sparkles}>
      ...content
    </ProfileSection>
*/
type ProfileSectionProps = {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
};

function ProfileSection({ title, icon: Icon, children }: ProfileSectionProps) {
  return (
    <section className={`${card} p-4 sm:p-6`}>
      <div className="mb-5 flex items-center gap-3">
        <span className="shrink-0 rounded-lg bg-violet-500/15 p-2 text-violet-300">
          <Icon size={16} />
        </span>
        <h2 className="font-semibold text-white">{title}</h2>
      </div>
      {children}
    </section>
  );
}
