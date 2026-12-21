import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { SESSION_MESSAGES } from '@/constant/session.constants';

/**
 * @description: Route guard ensuring the user is authenticated with an active non-expired session
 * @returns {JSX.Element} Rendered child routes or redirect to login
 */
export default function ProtectedRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isSessionExpired = useAuthStore((state) => state.isSessionExpired);
  const lastActivity = useAuthStore((state) => state.lastActivity);
  const sessionTimeoutDuration = useAuthStore((state) => state.sessionTimeoutDuration);
  const expireSession = useAuthStore((state) => state.expireSession);

  const location = useLocation();

  const isTimedOut =
    isAuthenticated && lastActivity > 0 && Date.now() - lastActivity >= sessionTimeoutDuration;

  useEffect(() => {
    if (isTimedOut) {
      expireSession({
        showToast: true,
        reason: SESSION_MESSAGES.EXPIRED_INACTIVITY,
      });
    }
  }, [isTimedOut, expireSession]);

  if (!isAuthenticated || isSessionExpired || isTimedOut) {
    const isExpired = isSessionExpired || isTimedOut;
    return <Navigate to="/login" state={{ from: location, sessionExpired: isExpired }} replace />;
  }

  return <Outlet />;
}
