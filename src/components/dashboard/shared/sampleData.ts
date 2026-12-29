/*
  Sample data (UI only). Later this will come from the backend API.
  Pages import from here so they all show the same jobs.
*/

export type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  workMode: 'Remote' | 'Hybrid' | 'On-site';
  type: 'Full-time' | 'Internship' | 'Contract';
  salary: string;
  experience: string;
  match: number; // 0-100
  posted: string;
  closesInDays: number; // days left to apply
  source: string; // where we found the job
  skills: string[];
};

export const JOBS: Job[] = [
  {
    id: 1,
    title: 'Frontend Engineer',
    company: 'Postman',
    location: 'Bengaluru',
    workMode: 'Remote',
    type: 'Full-time',
    salary: '₹18–24 LPA',
    experience: '2–4 yrs',
    match: 92,
    posted: '2h ago',
    closesInDays: 3,
    source: 'LinkedIn',
    skills: ['React', 'TypeScript', 'GraphQL'],
  },
  {
    id: 2,
    title: 'Next.js Developer',
    company: 'Hashnode',
    location: 'Worldwide',
    workMode: 'Remote',
    type: 'Contract',
    salary: '$3–4k / month',
    experience: '1–3 yrs',
    match: 88,
    posted: '5h ago',
    closesInDays: 7,
    source: 'Remote OK',
    skills: ['Next.js', 'React', 'Tailwind'],
  },
  {
    id: 3,
    title: 'Full Stack Developer',
    company: 'CRED',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    type: 'Full-time',
    salary: '₹20–28 LPA',
    experience: '3–5 yrs',
    match: 86,
    posted: '1d ago',
    closesInDays: 14,
    source: 'Wellfound',
    skills: ['Node.js', 'React', 'PostgreSQL'],
  },
  {
    id: 4,
    title: 'Frontend Intern',
    company: 'Swiggy',
    location: 'Bengaluru',
    workMode: 'On-site',
    type: 'Internship',
    salary: '₹50k / month',
    experience: 'Fresher',
    match: 84,
    posted: '1d ago',
    closesInDays: 5,
    source: 'Internshala',
    skills: ['JavaScript', 'React', 'CSS'],
  },
  {
    id: 5,
    title: 'React Native Developer',
    company: 'Razorpay',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    type: 'Full-time',
    salary: '₹16–22 LPA',
    experience: '2–4 yrs',
    match: 79,
    posted: '2d ago',
    closesInDays: 9,
    source: 'Naukri',
    skills: ['React Native', 'TypeScript', 'Redux'],
  },
  {
    id: 6,
    title: 'UI Engineer',
    company: 'Zoho',
    location: 'Chennai',
    workMode: 'On-site',
    type: 'Full-time',
    salary: '₹10–14 LPA',
    experience: '1–3 yrs',
    match: 74,
    posted: '3d ago',
    closesInDays: 21,
    source: 'Indeed',
    skills: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    id: 7,
    title: 'Software Engineer, Web',
    company: 'Groww',
    location: 'India',
    workMode: 'Remote',
    type: 'Full-time',
    salary: '₹22–30 LPA',
    experience: '3–6 yrs',
    match: 81,
    posted: '3d ago',
    closesInDays: 12,
    source: 'LinkedIn',
    skills: ['React', 'Node.js', 'AWS'],
  },
  {
    id: 8,
    title: 'Junior Web Developer',
    company: 'Freshworks',
    location: 'Chennai',
    workMode: 'Hybrid',
    type: 'Full-time',
    salary: '₹8–12 LPA',
    experience: '0–2 yrs',
    match: 77,
    posted: '4d ago',
    closesInDays: 6,
    source: 'Naukri',
    skills: ['JavaScript', 'React', 'REST APIs'],
  },
  {
    id: 9,
    title: 'Senior React Developer',
    company: 'Cloudpine',
    location: 'Worldwide',
    workMode: 'Remote',
    type: 'Full-time',
    salary: '$5–6k / month',
    experience: '4–6 yrs',
    match: 90,
    posted: '6h ago',
    closesInDays: 10,
    source: 'Remote OK',
    skills: ['React', 'TypeScript', 'Next.js'],
  },
  {
    id: 10,
    title: 'Frontend Developer (Contract)',
    company: 'Northlane Studio',
    location: 'India',
    workMode: 'Remote',
    type: 'Contract',
    salary: '₹90k / month',
    experience: '2–4 yrs',
    match: 83,
    posted: '1d ago',
    closesInDays: 4,
    source: 'Wellfound',
    skills: ['JavaScript', 'Tailwind CSS', 'Git'],
  },
  {
    id: 11,
    title: 'Web Development Intern',
    company: 'Learnhive',
    location: 'India',
    workMode: 'Remote',
    type: 'Internship',
    salary: '₹25k / month',
    experience: 'Fresher',
    match: 76,
    posted: '2d ago',
    closesInDays: 15,
    source: 'Internshala',
    skills: ['HTML', 'CSS', 'JavaScript'],
  },
  {
    id: 12,
    title: 'Node.js Engineer',
    company: 'Paperboat Systems',
    location: 'Worldwide',
    workMode: 'Remote',
    type: 'Full-time',
    salary: '$4–5k / month',
    experience: '3–5 yrs',
    match: 68,
    posted: '4d ago',
    closesInDays: 18,
    source: 'LinkedIn',
    skills: ['Node.js', 'PostgreSQL', 'Docker'],
  },
];

/* ---------- Saved and applied jobs ----------
   Kept in memory, so a job saved on one page also shows on the Saved Jobs page.
   They reset when the page is refreshed. Later: replace these functions with API calls. */

export type SavedJob = {
  jobId: number;
  savedOn: string;
};

// Newest first
let savedJobs: SavedJob[] = [
  { jobId: 1, savedOn: '28 Dec' },
  { jobId: 3, savedOn: '26 Dec' },
  { jobId: 2, savedOn: '24 Dec' },
  { jobId: 4, savedOn: '21 Dec' },
];

let appliedJobIds: number[] = [];

export function getSavedJobs(): SavedJob[] {
  return savedJobs;
}

export function setSavedJobs(newSavedJobs: SavedJob[]) {
  savedJobs = newSavedJobs;
}

export function isJobSaved(jobId: number) {
  return savedJobs.some((item) => item.jobId === jobId);
}

// Save the job, or remove it if it is already saved
export function toggleSavedJob(jobId: number) {
  if (isJobSaved(jobId)) {
    savedJobs = savedJobs.filter((item) => item.jobId !== jobId);
  } else {
    savedJobs = [{ jobId, savedOn: 'Today' }, ...savedJobs];
  }
}

export function isJobApplied(jobId: number) {
  return appliedJobIds.includes(jobId);
}

export function markJobApplied(jobId: number) {
  appliedJobIds = [...appliedJobIds, jobId];
}

/* ==========================================================================
   PROFILE
   Used by the profile pages, the sidebar and the user menu in the top bar.

   There is no backend yet, so the profile is kept in memory:
   edits show everywhere until the page is refreshed, then the sample data comes back.
   Later: replace getProfile() and saveProfile() with API calls.
   ========================================================================== */

export type Experience = {
  id: number;
  role: string;
  company: string;
  start: string; // e.g. "Jan 2024"
  end: string; // e.g. "Present"
  description: string;
};

export type Education = {
  id: number;
  degree: string;
  school: string;
  start: string;
  end: string;
};

export type Profile = {
  id: string;
  photo: string; // image URL, empty = show initials instead
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  about: string;

  // job preferences
  desiredRole: string;
  workModes: string[];
  jobTypes: string[];
  expectedSalary: string;
  noticePeriod: string;

  skills: string[];
  experience: Experience[];
  education: Education[];

  // links (empty = not added)
  linkedin: string;
  github: string;
  portfolio: string;
};

/* ---------- Profile: choices shown in the edit form ---------- */

export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];
export const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract'];
export const NOTICE_PERIODS = ['Immediate', '15 days', '30 days', '60 days', '90 days'];

/* ---------- Sample profile ---------- */

let currentProfile: Profile = {
  id: '1024',
  photo: '',
  fullName: 'Priya Sharma',
  headline: 'Frontend Engineer · React & TypeScript',
  email: 'priya.sharma@example.com',
  phone: '+91 98765 43210',
  location: 'Bengaluru, India',
  about:
    'Frontend engineer with 3 years of experience building fast, accessible web apps. I enjoy turning complex problems into simple interfaces, and I care about clean code, performance and small details.',

  desiredRole: 'Senior Frontend Engineer',
  workModes: ['Remote', 'Hybrid'],
  jobTypes: ['Full-time'],
  expectedSalary: '₹18–24 LPA',
  noticePeriod: '30 days',

  skills: ['React', 'TypeScript', 'JavaScript', 'Next.js', 'Tailwind CSS', 'Redux', 'GraphQL', 'Git'],

  experience: [
    {
      id: 1,
      role: 'Frontend Engineer',
      company: 'Brightlane Labs',
      start: 'Jan 2025',
      end: 'Present',
      description: 'Lead the customer dashboard used by 40,000+ people. Cut the first page load from 4.1s to 1.6s.',
    },
    {
      id: 2,
      role: 'Junior Web Developer',
      company: 'Pixelcraft Studio',
      start: 'Jul 2023',
      end: 'Dec 2024',
      description: 'Built marketing sites and a shared React component library for 12 client projects.',
    },
  ],

  education: [
    {
      id: 1,
      degree: 'B.Tech, Computer Science',
      school: 'Greenfield Institute of Technology',
      start: '2019',
      end: '2023',
    },
  ],

  linkedin: 'https://linkedin.com/in/example',
  github: 'https://github.com/example',
  portfolio: '',
};

/* ---------- Read and save ---------- */

export function getProfile(): Profile {
  return currentProfile;
}

export function saveProfile(profile: Profile) {
  currentProfile = profile;
}

/* ---------- Helpers ---------- */

// "Priya Sharma" -> "PS"
export function getInitials(fullName: string) {
  const words = fullName.trim().split(/\s+/);
  const first = words[0]?.[0] ?? '';
  const last = words.length > 1 ? words[words.length - 1][0] : '';
  return (first + last).toUpperCase();
}

// The steps that make a profile complete. All points together = 100.
export function getProfileSteps(profile: Profile) {
  return [
    { label: 'Personal details', points: 20, done: Boolean(profile.headline && profile.phone && profile.location) },
    { label: 'About you', points: 15, done: Boolean(profile.about) },
    { label: 'Work experience', points: 20, done: profile.experience.length > 0 },
    { label: 'Education', points: 15, done: profile.education.length > 0 },
    { label: 'LinkedIn and GitHub', points: 12, done: Boolean(profile.linkedin && profile.github) },
    { label: 'At least 10 skills', points: 8, done: profile.skills.length >= 10 },
    { label: 'Portfolio website', points: 10, done: Boolean(profile.portfolio) },
  ];
}

// Adds up the points of every finished step (0-100)
export function getProfileStrength(profile: Profile) {
  return getProfileSteps(profile)
    .filter((step) => step.done)
    .reduce((total, step) => total + step.points, 0);
}
