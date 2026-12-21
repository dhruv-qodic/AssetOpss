import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * @description: Route guard restricting authenticated users from accessing public-only routes (e.g. login)
 * @returns {JSX.Element} Rendered child outlet or redirect to dashboard
 */
export default function PublicOnlyRoute() {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
