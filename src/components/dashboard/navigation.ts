import {
  Bot,
  Briefcase,
  ChartColumn,
  CircleHelp,
  FileText,
  Layers,
  LayoutDashboard,
  Mic,
  Puzzle,
  Settings,
  UserRound,
  Workflow,
  type LucideIcon,
} from 'lucide-react';

/*
  DASHBOARD NAVIGATION — the single list of every category and page.

  The sidebar, the top bar title and the "coming soon" pages all read from here.
  To add a page: add its title to a category's list below. Its link is made for you:
    category "Job Management" + page "Find Jobs"  ->  /dashboard/job-management/find-jobs
*/

export type NavPage = {
  title: string;
  path: string;
};

export type NavCategory = {
  id: string; // e.g. "job-management"
  title: string; // e.g. "Job Management"
  icon: LucideIcon;
  path?: string; // only for direct pages (no sub pages), e.g. Overview
  pages: NavPage[];
};

export type NavGroup = {
  label: string; // small heading in the sidebar, e.g. "WORKSPACE"
  categories: NavCategory[];
};

// "Job Management" -> "job-management", "AI Memory (Personal)" -> "ai-memory-personal"
function toSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Builds a category with all its page links
function category(title: string, icon: LucideIcon, pageTitles: string[]): NavCategory {
  const id = toSlug(title);
  return {
    id,
    title,
    icon,
    pages: pageTitles.map((pageTitle) => ({
      title: pageTitle,
      path: `/dashboard/${id}/${toSlug(pageTitle)}`,
    })),
  };
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    categories: [
      // Direct page: clicking it opens the page straight away (no hover menu)
      { id: 'overview', title: 'Overview', icon: LayoutDashboard, path: '/dashboard', pages: [] },
    ],
  },
  {
    label: 'Workspace',
    categories: [
      category('Job Management', Briefcase, [
        'Find Jobs',
        'Recommended Jobs',
        'Remote Jobs',
        'Saved Jobs',
        'Job Alerts',
        'Companies Directory',
        'Search History',
      ]),
      category('Resume Management', FileText, [
        'My Resumes',
        'Upload Resume',
        'AI Resume Analyzer',
        'Resume Builder',
        'Resume Versions',
        'Resume Comparison',
        'Skill Gap Analysis',
      ]),
      category('Application Management', Layers, [
        'All Applications',
        'Application Pipeline',
        'Applied Jobs',
        'Interviews',
        'Offers',
        'Rejected Applications',
        'Follow-up Tracker',
        'Application History',
      ]),
    ],
  },
  {
    label: 'AI Workspace',
    categories: [
      category('AI Studio', Bot, [
        'AI Career Coach',
        'AI Job Matcher',
        'AI Cover Letter Generator',
        'AI Email Writer',
        'AI Resume Assistant',
        'AI Career Roadmap',
        'AI Chat History',
        'AI Memory (Personal)',
      ]),
      category('Interview Preparation', Mic, [
        'Interview Dashboard',
        'AI Mock Interview',
        'Technical Questions',
        'HR Questions',
        'Voice Interview',
        'Interview Feedback',
        'Performance History',
      ]),
    ],
  },
  {
    label: 'Grow & Engage',
    categories: [
      category('Automation Center', Workflow, [
        'Automation Overview',
        'Create Workflow',
        'My Workflows',
        'Email Automation',
        'WhatsApp Automation',
        'Application Automation',
        'Scheduled Tasks',
        'Execution History',
        'Failed Tasks',
      ]),
      category('Analytics & Reports', ChartColumn, [
        'Career Overview',
        'Job Search Analytics',
        'Application Analytics',
        'Interview Analytics',
        'Resume Performance',
        'AI Usage Reports',
      ]),
    ],
  },
  {
    label: 'Manage',
    categories: [
      category('Integrations', Puzzle, [
        'Connected Apps',
        'Gmail Integration',
        'WhatsApp Business',
        'Google Calendar',
        'Job Sources (APIs)',
        'API & Webhooks',
      ]),
      category('Settings', Settings, [
        'General Settings',
        'My Profile',
        'Account Settings',
        'Security & Sessions',
        'Notification Preferences',
        'Privacy & Data',
        'Subscription & Billing',
        'AI Preferences',
        'Usage & Credits',
      ]),
      category('Help & Support', CircleHelp, [
        'Help Center',
        'Documentation',
        'FAQs',
        'Contact Support',
        'Report a Problem',
        'Feature Requests',
      ]),
    ],
  },
];

// Every category in one flat list (handy for searching)
export const ALL_CATEGORIES = NAV_GROUPS.flatMap((group) => group.categories);

// The profile pages are not in the sidebar list (they open from the user menu),
// but the top bar still needs their titles.
const PROFILE: NavCategory = { id: 'profile', title: 'My Profile', icon: UserRound, path: '/dashboard/profile', pages: [] };

// Finds which category + page a URL belongs to. Used for the top bar title.
export function findPage(pathname: string) {
  for (const cat of ALL_CATEGORIES) {
    if (cat.path === pathname) return { category: cat, page: undefined };
    const page = cat.pages.find((p) => p.path === pathname);
    if (page) return { category: cat, page };
  }

  if (pathname === PROFILE.path) return { category: PROFILE, page: undefined };
  // /dashboard/profile/:id
  if (/^\/dashboard\/profile\/[^/]+$/.test(pathname)) {
    return { category: PROFILE, page: { title: 'Edit Profile', path: pathname } };
  }

  return null;
}

// "Create New" button menu in the sidebar (UI only for now)
export const QUICK_ACTIONS = [
  'Add Job',
  'Upload Resume',
  'Create Application',
  'New AI Chat',
  'Create Automation',
  'Schedule Interview',
  'Create Email Template',
];
