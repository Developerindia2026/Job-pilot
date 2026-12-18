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
    source: 'Naukri',
    skills: ['JavaScript', 'React', 'REST APIs'],
  },
];
