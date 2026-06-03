import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { UserRoute, AdminRoute, GuestRoute } from './components/ProtectedRoute';
import Login from './pages/auth/Login';
import AdminLogin from './pages/auth/AdminLogin';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import Profile from './pages/user/Profile';
import EditProfile from './pages/user/EditProfile';
import ChangePassword from './pages/user/ChangePassword';
import Dashboard from './pages/admin/Dashboard';
import Users from './pages/admin/Users';
import UserDetails from './pages/admin/UserDetails';
import Approvals from './pages/admin/Approvals';
import Logs from './pages/admin/Logs';

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
            <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
            <Route path="/admin/login" element={<GuestRoute><AdminLogin /></GuestRoute>} />
            <Route path="/profile" element={<UserRoute><Profile /></UserRoute>} />
            <Route path="/edit-profile" element={<UserRoute><EditProfile /></UserRoute>} />
            <Route path="/change-password" element={<UserRoute><ChangePassword /></UserRoute>} />
            <Route path="/admin/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
            <Route path="/admin/users" element={<AdminRoute><Users /></AdminRoute>} />
            <Route path="/admin/users/:id" element={<AdminRoute><UserDetails /></AdminRoute>} />
            <Route path="/admin/approvals" element={<AdminRoute><Approvals /></AdminRoute>} />
            <Route path="/admin/logs" element={<AdminRoute><Logs /></AdminRoute>} />
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
