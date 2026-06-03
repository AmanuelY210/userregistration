import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function UserRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="d-flex justify-content-center mt-5"><div className="spinner-border"></div></div>;
  return user ? children : <Navigate to="/login" />;
}

export function AdminRoute({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return <div className="d-flex justify-content-center mt-5"><div className="spinner-border"></div></div>;
  return admin ? children : <Navigate to="/admin/login" />;
}

export function GuestRoute({ children }) {
  const { user, admin, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/profile" />;
  if (admin) return <Navigate to="/admin/dashboard" />;
  return children;
}
