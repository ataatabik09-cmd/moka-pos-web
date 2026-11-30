import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute({ allowedRoles, children }) {
  const token = localStorage.getItem('token');
  const userString = localStorage.getItem('user');
  let user = null;

  try {
    user = userString ? JSON.parse(userString) : null;
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'kasir' ? '/pos' : '/dashboard'} replace />;
  }

  return children ? children : <Outlet />;
}