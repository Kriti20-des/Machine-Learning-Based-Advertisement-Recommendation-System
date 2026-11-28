// =============================================================================
// src/components/auth/ProtectedRoute.jsx
// Wraps private routes — redirects unauthenticated users to /login.
// Shows a loading spinner while the initial auth check is in progress.
// =============================================================================

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowOnboardingPending = false }) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  console.log("ProtectedRoute", {
    loading,
    authenticated: isAuthenticated,
    user,
    pathname: location.pathname
  });

  // Show a centred spinner while we verify the stored token on first load
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f5f5f7]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 rounded-full border-4 border-[#0B1736] border-t-transparent animate-spin" />
          <p className="text-sm font-medium text-slate-500">Loading…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log("Redirect reason", {
      loading,
      authenticated: isAuthenticated,
      user
    });
    // Preserve the page the user tried to visit so we can redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Intercept if onboarding is incomplete and route doesn't allow pending
  if (user && !user.is_profile_completed && !allowOnboardingPending) {
    console.log("Redirecting to onboarding flow since profile is incomplete", user);
    return <Navigate to="/onboarding" replace />;
  }

  // Redirect completed profile away from /onboarding
  if (user && user.is_profile_completed && location.pathname === "/onboarding") {
    console.log("User already completed onboarding, redirecting to home");
    return <Navigate to="/" replace />;
  }

  return children;
}
