import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * @description: Route guard restricting access to Employee Portal routes for users with EMPLOYEE role
 * @returns {JSX.Element} Rendered child outlet or redirect to admin dashboard
 */
export default function EmployeeRoute() {
  const user = useAuthStore((state) => state.user);

  if (user && user.role !== 'EMPLOYEE') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
