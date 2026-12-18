import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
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

            {/* Any other dashboard page (not built yet) shows "coming soon" */}
            <Route path="*" element={<ComingSoon />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
