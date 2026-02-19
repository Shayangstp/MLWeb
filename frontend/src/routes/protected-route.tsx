import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../providers/auth-provider';

/** Route guard that blocks unauthenticated access to private pages. */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
