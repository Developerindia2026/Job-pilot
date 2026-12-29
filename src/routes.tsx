import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

// pages: each one is downloaded only when it is opened (smaller first load, less memory)
const Home = lazy(() => import("./components/home"));
const Signup = lazy(() => import("./components/auth/signup"));
const Login = lazy(() => import("./components/auth/login"));

// dashboard: layout (sidebar + top bar) and pages
const DashboardLayout = lazy(() => import("./components/dashboard/DashboardLayout"));
const ComingSoon = lazy(() => import("./components/dashboard/ComingSoon"));
const Overview = lazy(() => import("./components/dashboard/overview/overview"));

// dashboard: Job Management pages
const FindJobs = lazy(() => import("./components/dashboard/job-management/find-jobs"));
const RecommendedJobs = lazy(() => import("./components/dashboard/job-management/recommended-jobs"));
const RemoteJobs = lazy(() => import("./components/dashboard/job-management/remote-jobs"));
const SavedJobs = lazy(() => import("./components/dashboard/job-management/saved-jobs"));
const JobAlerts = lazy(() => import("./components/dashboard/job-management/job-alerts"));
const CompaniesDirectory = lazy(() => import("./components/dashboard/job-management/companies-directory"));
const SearchHistory = lazy(() => import("./components/dashboard/job-management/search-history"));

// dashboard: AI Studio pages
const AiCareerCoach = lazy(() => import("./components/dashboard/AI/ai-career-coach"));
const AiJobMatcher = lazy(() => import("./components/dashboard/AI/ai-job-matcher"));
const AiCoverLetterGenerator = lazy(() => import("./components/dashboard/AI/ai-cover-letter-generator"));
const AiEmailWriter = lazy(() => import("./components/dashboard/AI/ai-email-writer"));
const AiResumeAssistant = lazy(() => import("./components/dashboard/AI/ai-resume-assistant"));
const AiCareerRoadmap = lazy(() => import("./components/dashboard/AI/ai-career-roadmap"));
const AiChatHistory = lazy(() => import("./components/dashboard/AI/ai-chat-history"));
const AiMemory = lazy(() => import("./components/dashboard/AI/ai-memory-personal"));

// dashboard: Profile pages
const ProfilePage = lazy(() => import("./components/dashboard/profile/profile"));
const ProfileEdit = lazy(() => import("./components/dashboard/profile/profileEdit"));

export function AppRouter() {
  return (
    <BrowserRouter>
      {/* While a page's code is downloading, show the plain dark background */}
      <Suspense fallback={<div className="min-h-screen bg-ink-950" />}>
        <Routes>
          {/* Home page has the navbar + footer */}
          <Route
            path="/"
            element={
              <>
                <Navbar />
                <Home />
                <Footer />
              </>
            }
          />

          {/* Auth pages are full-screen, without navbar + footer */}
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />

          {/* Dashboard: every page below shows inside DashboardLayout (sidebar + top bar) */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            {/* /dashboard */}
            <Route index element={<Overview />} />

            {/* /dashboard/job-management/... */}
            <Route path="job-management/find-jobs" element={<FindJobs />} />
            <Route path="job-management/recommended-jobs" element={<RecommendedJobs />} />
            <Route path="job-management/remote-jobs" element={<RemoteJobs />} />
            <Route path="job-management/saved-jobs" element={<SavedJobs />} />
            <Route path="job-management/job-alerts" element={<JobAlerts />} />
            <Route path="job-management/companies-directory" element={<CompaniesDirectory />} />
            <Route path="job-management/search-history" element={<SearchHistory />} />

            {/* /dashboard/ai-studio/... */}
            <Route path="ai-studio/ai-career-coach" element={<AiCareerCoach />} />
            <Route path="ai-studio/ai-job-matcher" element={<AiJobMatcher />} />
            <Route path="ai-studio/ai-cover-letter-generator" element={<AiCoverLetterGenerator />} />
            <Route path="ai-studio/ai-email-writer" element={<AiEmailWriter />} />
            <Route path="ai-studio/ai-resume-assistant" element={<AiResumeAssistant />} />
            <Route path="ai-studio/ai-career-roadmap" element={<AiCareerRoadmap />} />
            <Route path="ai-studio/ai-chat-history" element={<AiChatHistory />} />
            <Route path="ai-studio/ai-memory-personal" element={<AiMemory />} />

            {/* /dashboard/profile (view) and /dashboard/profile/:id (edit) */}
            <Route path="profile" element={<ProfilePage />} />
            <Route path="profile/:id" element={<ProfileEdit />} />
            {/* Settings > My Profile in the sidebar opens the same profile page */}
            <Route path="settings/my-profile" element={<Navigate to="/dashboard/profile" replace />} />

            {/* Any other dashboard page (not built yet) shows "coming soon" */}
            <Route path="*" element={<ComingSoon />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
