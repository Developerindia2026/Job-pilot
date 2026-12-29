import {
  useState,
  type ChangeEvent,
  type FormEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Briefcase,
  Camera,
  GraduationCap,
  Link2,
  Plus,
  Save,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import PageHeader from '../shared/PageHeader';
import ProfileAvatar from '../shared/ProfileAvatar';
import { btnPrimary, btnSecondary, card, chip, input } from '../shared/styles';
import {
  getProfile,
  JOB_TYPES,
  NOTICE_PERIODS,
  saveProfile,
  WORK_MODES,
  type Education,
  type Experience,
  type Profile,
} from '../shared/sampleData';

/*
  EDIT PROFILE PAGE (/dashboard/profile/:id)

  How it works:
  1. `form` starts as a copy of the saved profile.
  2. Every input changes one field of `form` with updateField().
  3. Save -> validateProfile() -> saveProfile() -> back to the profile page.

  In this file, from top to bottom:
  validation · the page (ProfileEdit) · small parts used by the page
  (ProfileSection, FormField, ChipGroup, SkillsEditor, ExperienceEditor, EducationEditor)
*/

/* ==================== Validation ==================== */

/*
  Checks the edit form before saving.
  Returns one message per wrong field. The key is the id of the input, for example:
    { fullName: 'Please enter your full name.', 'experience-1-role': 'Please enter your role.' }
  An empty object means everything is fine.
*/
type ProfileErrors = Record<string, string>;

const ABOUT_MAX_LENGTH = 500;

const PHONE_PATTERN = /^\+?[\d\s-]{8,17}$/;
const LINK_PATTERN = /^https?:\/\/[^\s/]+\.[^\s]+$/i;

function validateProfile(profile: Profile): ProfileErrors {
  const errors: ProfileErrors = {};

  if (!profile.fullName.trim()) errors.fullName = 'Please enter your full name.';
  if (!profile.headline.trim()) errors.headline = 'Please enter a headline.';
  if (!PHONE_PATTERN.test(profile.phone.trim())) errors.phone = 'Please enter a valid phone number.';

  for (const item of profile.experience) {
    if (!item.role.trim()) errors[`experience-${item.id}-role`] = 'Please enter your role.';
    if (!item.company.trim()) errors[`experience-${item.id}-company`] = 'Please enter the company.';
  }

  for (const item of profile.education) {
    if (!item.degree.trim()) errors[`education-${item.id}-degree`] = 'Please enter your degree.';
    if (!item.school.trim()) errors[`education-${item.id}-school`] = 'Please enter the school or college.';
  }

  // Links are optional, but must be full links when filled in
  for (const name of ['linkedin', 'github', 'portfolio'] as const) {
    const link = profile[name].trim();
    if (link && !LINK_PATTERN.test(link)) errors[name] = 'Please enter a full link, starting with https://';
  }

  return errors;
}

/* ==================== The page ==================== */

const MAX_PHOTO_SIZE = 2 * 1024 * 1024; // 2 MB

export default function ProfileEdit() {
  const { id } = useParams(); // the :id part of the URL
  const navigate = useNavigate();

  const [form, setForm] = useState<Profile>(getProfile);
  const [errors, setErrors] = useState<ProfileErrors>({});

  // Change one field, e.g. updateField('phone', '+91 ...')
  function updateField<Name extends keyof Profile>(name: Name, value: Profile[Name]) {
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ''; // lets the user pick the same file again
    if (!file) return;

    if (!file.type.startsWith('image/') || file.size > MAX_PHOTO_SIZE) {
      setErrors((previous) => ({ ...previous, photo: 'Please choose an image smaller than 2 MB.' }));
      return;
    }

    setErrors((previous) => ({ ...previous, photo: '' }));
    updateField('photo', URL.createObjectURL(file)); // temporary link to the picture, nothing is uploaded
  }

  function addExperience() {
    const newJob = { id: Date.now(), role: '', company: '', start: '', end: '', description: '' };
    updateField('experience', [...form.experience, newJob]);
  }

  function addEducation() {
    const newSchool = { id: Date.now(), degree: '', school: '', start: '', end: '' };
    updateField('education', [...form.education, newSchool]);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const newErrors = validateProfile(form);
    setErrors(newErrors);

    // Something is wrong: jump to the first wrong input and stop
    const firstWrongField = Object.keys(newErrors)[0];
    if (firstWrongField) {
      document.getElementById(firstWrongField)?.focus();
      return;
    }

    saveProfile(form);
    navigate('/dashboard/profile', { state: { saved: true } });
  }

  // The id in the URL does not belong to this user
  if (id !== form.id) {
    return (
      <>
        <PageHeader title="Edit Profile" />
        <div className={`${card} flex flex-col items-center px-6 py-20 text-center`}>
          <h2 className="text-lg font-semibold text-white">Profile not found</h2>
          <p className="mt-2 text-sm text-slate-400">This profile does not exist, or you cannot edit it.</p>
          <Link to="/dashboard/profile" className={`${btnSecondary} mt-6`}>
            Go to my profile
          </Link>
        </div>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <PageHeader title="Edit Profile" description="Keep your details up to date to get better job matches." />

      <div className="space-y-4 sm:space-y-6">
        {/* ---------- Personal details ---------- */}
        <ProfileSection title="Personal details" icon={UserRound} description="Your name, photo and contact details">
          <div className="mb-6 flex items-center gap-4">
            <ProfileAvatar fullName={form.fullName} photo={form.photo} className="size-20 text-2xl" />
            <div>
              <div className="flex flex-wrap gap-2">
                {/* The real file input is hidden, the label works as its button */}
                <label
                  className={`${btnSecondary} cursor-pointer focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-500/15`}
                >
                  <Camera size={16} /> Change photo
                  <input type="file" accept="image/*" onChange={handlePhotoChange} className="sr-only" />
                </label>
                {form.photo && (
                  <button type="button" onClick={() => updateField('photo', '')} className={btnSecondary}>
                    Remove
                  </button>
                )}
              </div>
              <p className={`mt-2 text-xs ${errors.photo ? 'text-rose-400' : 'text-slate-500'}`}>
                {errors.photo || 'JPG or PNG, up to 2 MB'}
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="fullName"
              label="Full name"
              value={form.fullName}
              onValueChange={(value) => updateField('fullName', value)}
              error={errors.fullName}
              maxLength={50}
              autoComplete="name"
            />
            <FormField
              id="headline"
              label="Headline"
              value={form.headline}
              onValueChange={(value) => updateField('headline', value)}
              error={errors.headline}
              maxLength={100}
              placeholder="Frontend Engineer"
            />
            <FormField id="email" label="Email" value={form.email} readOnly hint="Your email is verified and cannot be changed here." />
            <FormField
              id="phone"
              label="Phone"
              type="tel"
              value={form.phone}
              onValueChange={(value) => updateField('phone', value)}
              error={errors.phone}
              autoComplete="tel"
            />
            <FormField
              id="location"
              label="Location"
              value={form.location}
              onValueChange={(value) => updateField('location', value)}
              placeholder="City, Country"
            />
          </div>

          <div className="mt-4">
            <label htmlFor="about" className="mb-1.5 block text-sm font-medium text-slate-300">
              About you
            </label>
            <textarea
              id="about"
              rows={5}
              maxLength={ABOUT_MAX_LENGTH}
              value={form.about}
              onChange={(e) => updateField('about', e.target.value)}
              placeholder="A short introduction: your experience, strengths and goals"
              className={input}
            />
            <p className="mt-1 text-right text-xs text-slate-500">
              {form.about.length}/{ABOUT_MAX_LENGTH}
            </p>
          </div>
        </ProfileSection>

        {/* ---------- Job preferences ---------- */}
        <ProfileSection title="Job preferences" icon={SlidersHorizontal} description="Used to find jobs that suit you">
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              id="desiredRole"
              label="Desired role"
              value={form.desiredRole}
              onValueChange={(value) => updateField('desiredRole', value)}
            />
            <FormField
              id="expectedSalary"
              label="Expected salary"
              value={form.expectedSalary}
              onValueChange={(value) => updateField('expectedSalary', value)}
              placeholder="₹18–24 LPA"
            />
            <div>
              <label htmlFor="noticePeriod" className="mb-1.5 block text-sm font-medium text-slate-300">
                Notice period
              </label>
              <select
                id="noticePeriod"
                value={form.noticePeriod}
                onChange={(e) => updateField('noticePeriod', e.target.value)}
                className={input}
              >
                {NOTICE_PERIODS.map((period) => (
                  <option key={period} className="bg-ink-900">
                    {period}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <ChipGroup
              label="Work mode"
              options={WORK_MODES}
              selected={form.workModes}
              onChange={(value) => updateField('workModes', value)}
            />
            <ChipGroup
              label="Job type"
              options={JOB_TYPES}
              selected={form.jobTypes}
              onChange={(value) => updateField('jobTypes', value)}
            />
          </div>
        </ProfileSection>

        {/* ---------- Skills ---------- */}
        <ProfileSection title="Skills" icon={Sparkles} description="Add at least 10 skills for sharper matches">
          <SkillsEditor skills={form.skills} onChange={(value) => updateField('skills', value)} />
        </ProfileSection>

        {/* ---------- Work experience ---------- */}
        <ProfileSection
          title="Work experience"
          icon={Briefcase}
          action={
            <button type="button" onClick={addExperience} aria-label="Add work experience" className={btnSecondary}>
              <Plus size={16} /> Add
            </button>
          }
        >
          <ExperienceEditor
            items={form.experience}
            errors={errors}
            onChange={(value) => updateField('experience', value)}
          />
        </ProfileSection>

        {/* ---------- Education ---------- */}
        <ProfileSection
          title="Education"
          icon={GraduationCap}
          action={
            <button type="button" onClick={addEducation} aria-label="Add education" className={btnSecondary}>
              <Plus size={16} /> Add
            </button>
          }
        >
          <EducationEditor items={form.education} errors={errors} onChange={(value) => updateField('education', value)} />
        </ProfileSection>

        {/* ---------- Links ---------- */}
        <ProfileSection title="Links" icon={Link2} description="Show recruiters your work">
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField
              id="linkedin"
              label="LinkedIn"
              type="url"
              value={form.linkedin}
              onValueChange={(value) => updateField('linkedin', value.trim())}
              error={errors.linkedin}
              placeholder="https://linkedin.com/in/you"
            />
            <FormField
              id="github"
              label="GitHub"
              type="url"
              value={form.github}
              onValueChange={(value) => updateField('github', value.trim())}
              error={errors.github}
              placeholder="https://github.com/you"
            />
            <FormField
              id="portfolio"
              label="Portfolio"
              type="url"
              value={form.portfolio}
              onValueChange={(value) => updateField('portfolio', value.trim())}
              error={errors.portfolio}
              placeholder="https://yourwebsite.com"
            />
          </div>
        </ProfileSection>
      </div>

      {/* ---------- Save bar: stays at the bottom of the screen while scrolling ---------- */}
      <div className="sticky bottom-4 z-20 mt-6 flex justify-end gap-2 rounded-2xl border border-white/10 bg-ink-900/95 p-3 shadow-2xl shadow-black/40 backdrop-blur light:shadow-slate-900/10">
        <Link to="/dashboard/profile" className={btnSecondary}>
          Cancel
        </Link>
        <button type="submit" className={btnPrimary}>
          <Save size={16} /> Save changes
        </button>
      </div>
    </form>
  );
}

/* ==================== Small parts used by the page ==================== */

/*
  A card with an icon and a title. Used for every section of this page.
  Usage:
    <ProfileSection title="Skills" icon={Sparkles} action={<button>Add</button>}>
      ...content
    </ProfileSection>
*/
type ProfileSectionProps = {
  title: string;
  icon: LucideIcon;
  description?: string;
  action?: ReactNode; // optional button on the right
  children: ReactNode;
};

function ProfileSection({ title, icon: Icon, description, action, children }: ProfileSectionProps) {
  return (
    <section className={`${card} p-4 sm:p-6`}>
      <div className="mb-5 flex items-center gap-3">
        <span className="shrink-0 rounded-lg bg-violet-500/15 p-2 text-violet-300">
          <Icon size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-semibold text-white">{title}</h2>
          {description && <p className="text-xs text-slate-500">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/*
  Label + text input + error (or hint) message.
  Any normal input prop also works: placeholder, type, readOnly, ...
  Usage:
    <FormField id="phone" label="Phone" value={phone} onValueChange={setPhone} error={errors.phone} />
*/
type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  value: string;
  onValueChange?: (value: string) => void;
  error?: string;
  hint?: string;
};

function FormField({ id, label, onValueChange, error, hint, ...inputProps }: FormFieldProps) {
  const message = error ?? hint;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-300">
        {label}
      </label>
      <input
        id={id}
        onChange={(e) => onValueChange?.(e.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? `${id}-message` : undefined}
        className={`${input} read-only:cursor-not-allowed read-only:opacity-60 aria-invalid:border-rose-400`}
        {...inputProps}
      />
      {message && (
        <p id={`${id}-message`} className={`mt-1.5 text-xs ${error ? 'text-rose-400' : 'text-slate-500'}`}>
          {message}
        </p>
      )}
    </div>
  );
}

/*
  A row of chips where the user can select more than one, e.g. Remote + Hybrid.
*/
type ChipGroupProps = {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
};

function ChipGroup({ label, options, selected, onChange }: ChipGroupProps) {
  // Add the option if it is not selected, remove it if it is
  function toggleOption(option: string) {
    if (selected.includes(option)) {
      onChange(selected.filter((item) => item !== option));
    } else {
      onChange([...selected, option]);
    }
  }

  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-sm font-medium text-slate-300">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={selected.includes(option)}
            onClick={() => toggleOption(option)}
            className={chip(selected.includes(option))}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

/*
  Add and remove skills.
*/
type SkillsEditorProps = {
  skills: string[];
  onChange: (skills: string[]) => void;
};

function SkillsEditor({ skills, onChange }: SkillsEditorProps) {
  const [newSkill, setNewSkill] = useState('');

  function addSkill() {
    const skill = newSkill.trim();
    const alreadyAdded = skills.some((item) => item.toLowerCase() === skill.toLowerCase());

    if (skill && !alreadyAdded) onChange([...skills, skill]);
    setNewSkill('');
  }

  // Enter adds the skill. preventDefault stops it from saving the whole form.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    addSkill();
  }

  return (
    <>
      <div className="flex gap-2">
        <input
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={40}
          aria-label="New skill"
          placeholder="Type a skill and press Enter"
          className={input}
        />
        <button type="button" onClick={addSkill} className={btnSecondary}>
          <Plus size={16} /> Add
        </button>
      </div>

      <ul className="mt-4 flex flex-wrap gap-2">
        {skills.map((skill) => (
          <li
            key={skill}
            className="flex max-w-full items-center gap-1 rounded-lg border border-violet-500/20 bg-violet-500/10 py-1 pr-1 pl-3 text-sm text-violet-300"
          >
            <span className="truncate">{skill}</span>
            <button
              type="button"
              onClick={() => onChange(skills.filter((item) => item !== skill))}
              aria-label={`Remove ${skill}`}
              className="rounded-md p-1 transition hover:bg-white/10 hover:text-white"
            >
              <X size={14} />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/*
  The list of jobs on the edit profile page. Every job is a small form.
  The "Add" button is in ProfileEdit above.
*/
type ExperienceEditorProps = {
  items: Experience[];
  errors: ProfileErrors;
  onChange: (items: Experience[]) => void;
};

function ExperienceEditor({ items, errors, onChange }: ExperienceEditorProps) {
  // Change some fields of one job, e.g. updateItem(1, { role: 'Designer' })
  function updateItem(id: number, changes: Partial<Experience>) {
    onChange(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  if (items.length === 0) {
    return <p className="text-sm text-slate-500">No work experience added yet.</p>;
  }

  return (
    <ul className="space-y-4">
      {items.map((item, index) => {
        const fieldId = `experience-${item.id}`;

        return (
          <li key={item.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Job {index + 1}</p>
              <button
                type="button"
                onClick={() => onChange(items.filter((job) => job.id !== item.id))}
                aria-label={`Remove job ${index + 1}`}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-rose-400"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id={`${fieldId}-role`}
                label="Role"
                value={item.role}
                onValueChange={(role) => updateItem(item.id, { role })}
                error={errors[`${fieldId}-role`]}
                placeholder="Frontend Engineer"
              />
              <FormField
                id={`${fieldId}-company`}
                label="Company"
                value={item.company}
                onValueChange={(company) => updateItem(item.id, { company })}
                error={errors[`${fieldId}-company`]}
                placeholder="Company name"
              />
              <FormField
                id={`${fieldId}-start`}
                label="Start"
                value={item.start}
                onValueChange={(start) => updateItem(item.id, { start })}
                placeholder="Jan 2025"
              />
              <FormField
                id={`${fieldId}-end`}
                label="End"
                value={item.end}
                onValueChange={(end) => updateItem(item.id, { end })}
                placeholder="Present"
              />
              <div className="sm:col-span-2">
                <label htmlFor={`${fieldId}-description`} className="mb-1.5 block text-sm font-medium text-slate-300">
                  What did you do?
                </label>
                <textarea
                  id={`${fieldId}-description`}
                  rows={3}
                  value={item.description}
                  onChange={(e) => updateItem(item.id, { description: e.target.value })}
                  placeholder="Your main work and results"
                  className={input}
                />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/*
  The list of schools on the edit profile page (works the same way as ExperienceEditor).
  The "Add" button is in ProfileEdit above.
*/
type EducationEditorProps = {
  items: Education[];
  errors: ProfileErrors;
  onChange: (items: Education[]) => void;
};

function EducationEditor({ items, errors, onChange }: EducationEditorProps) {
  // Change some fields of one school, e.g. updateItem(1, { degree: 'MBA' })
  function updateItem(id: number, changes: Partial<Education>) {
    onChange(items.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  }

  if (items.length === 0) {
    return <p className="text-sm text-slate-500">No education added yet.</p>;
  }

  return (
    <ul className="space-y-4">
      {items.map((item, index) => {
        const fieldId = `education-${item.id}`;

        return (
          <li key={item.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-white">Education {index + 1}</p>
              <button
                type="button"
                onClick={() => onChange(items.filter((school) => school.id !== item.id))}
                aria-label={`Remove education ${index + 1}`}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-white/10 hover:text-rose-400"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                id={`${fieldId}-degree`}
                label="Degree"
                value={item.degree}
                onValueChange={(degree) => updateItem(item.id, { degree })}
                error={errors[`${fieldId}-degree`]}
                placeholder="B.Tech, Computer Science"
              />
              <FormField
                id={`${fieldId}-school`}
                label="School or college"
                value={item.school}
                onValueChange={(school) => updateItem(item.id, { school })}
                error={errors[`${fieldId}-school`]}
                placeholder="College name"
              />
              <FormField
                id={`${fieldId}-start`}
                label="Start year"
                value={item.start}
                onValueChange={(start) => updateItem(item.id, { start })}
                placeholder="2019"
              />
              <FormField
                id={`${fieldId}-end`}
                label="End year"
                value={item.end}
                onValueChange={(end) => updateItem(item.id, { end })}
                placeholder="2023"
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
