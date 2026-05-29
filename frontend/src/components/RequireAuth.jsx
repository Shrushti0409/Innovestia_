import { Navigate } from 'react-router-dom';

import { useAuth } from '../context/AuthContext';

export default function RequireAuth({ children, roles = [] }) {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles.length && !roles.includes(role)) return <Navigate to="/login" replace />;
  return children;
}
