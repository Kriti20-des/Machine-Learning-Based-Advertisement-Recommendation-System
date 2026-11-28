import { useApp } from "./context/AppContext";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/auth/ProtectedRoute";

import HomePage from "./pages/Home/HomePage";
import ProfilePage from "./pages/Profile/ProfilePage";
import AnalyticsPage from "./pages/Analytics/AnalyticsPage";
import NetworkPage from "./pages/Network/NetworkPage";
import JobsPage from "./pages/Jobs/JobsPage";
import MessagingPage from "./pages/Messaging/MessagingPage";
import NotificationsPage from "./pages/Notifications/NotificationsPage";
import ProjectsPage from "./pages/Projects/ProjectsPage";
import LoginPage from "./pages/Auth/LoginPage";
import SignUpPage from "./pages/Auth/SignUpPage";
import OnboardingPage from "./pages/Auth/OnboardingPage";
import AuthCallback from "./pages/AuthCallback";
import FollowersPage from "./pages/Follow/FollowersPage";
import FollowingPage from "./pages/Follow/FollowingPage";
import SettingsPage from "./pages/SettingsPage";
import AdvertisementCenter from "./pages/AdvertisementCenter";
import EventsPage from "./pages/Events/EventsPage";
import HireWithAI from "./pages/HireWithAI/HireWithAI";
import AdvertisementDashboard from "./pages/advertisement/AdvertisementDashboard";
import CampaignPage from "./pages/advertisement/CampaignPage";


import TalentInsightsPage from "./pages/TalentInsights/TalentInsightsPage";

// Inner component to safely consume AppContext theme state
function AppContent() {
  const { isDark } = useApp();

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? "bg-[#121212] text-white" : "bg-white text-[#111827]"
      }`}
    >
      <Routes>
        {/* ── Public routes ── */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />

        {/* GitHub/Google OAuth callback — reads ?token= and redirects to /dashboard */}
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route path="/dashboard" element={<Navigate to="/" replace />} />

        {/* ── Protected routes — redirect to /login if not authenticated ── */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute allowOnboardingPending={true}>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile/:userId"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/followers"
          element={
            <ProtectedRoute>
              <FollowersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/following"
          element={
            <ProtectedRoute>
              <FollowingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics/content"
          element={
            <ProtectedRoute>
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics/audience"
          element={
            <ProtectedRoute>
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/network"
          element={
            <ProtectedRoute>
              <NetworkPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <ProjectsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/jobs"
          element={
            <ProtectedRoute>
              <JobsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/messaging"
          element={
            <ProtectedRoute>
              <MessagingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hire-with-ai"
          element={
            <ProtectedRoute>
              <HireWithAI />
            </ProtectedRoute>
          }
        />

        {/* Advertisement Flow */}
        <Route
          path="/advertisements"
          element={
            <ProtectedRoute>
              <AdvertisementCenter />
            </ProtectedRoute>
          }
        />

        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <EventsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/advertisements/dashboard"
          element={
            <ProtectedRoute>
              <AdvertisementDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/advertisements/campaigns"
          element={
            <ProtectedRoute>
              <CampaignPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/advertisements/analytics"
          element={
            <ProtectedRoute>
              <AnalyticsPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback — redirect unknown paths to home */}
        <Route path="*" element={<Navigate to="/" replace />} />

        {/* This Route is for testing */}
        <Route path="/talent-insights" element={<TalentInsightsPage />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      {/* AuthProvider must wrap the entire route tree so every page has access to auth context */}
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
