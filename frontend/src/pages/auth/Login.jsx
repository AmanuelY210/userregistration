import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/profile');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light" data-bs-theme={dark ? 'dark' : 'light'}>
      <div className="card shadow-lg border-0" style={{ maxWidth: 420, width: '100%' }}>
        <div className="card-body p-4">
          <div className="d-flex justify-content-end mb-2">
            <button className="btn btn-sm btn-outline-secondary" onClick={toggle}>
              <i className={`bi ${dark ? 'bi-sun' : 'bi-moon'}`}></i>
            </button>
          </div>
          <div className="text-center mb-4">
            <i className="bi bi-person-circle display-4 text-primary"></i>
            <h3 className="mt-2">User Login</h3>
          </div>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input type="password" name="password" className="form-control" value={form.password} onChange={handleChange} required />
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
              Login
            </button>
          </form>
          <div className="text-center mt-3">
            <Link to="/forgot-password" className="text-decoration-none small">Forgot Password?</Link>
          </div>
          <div className="text-center mt-2">
            <span className="small">Don't have an account? </span>
            <Link to="/register" className="small">Register</Link>
          </div>
          <hr />
          <div className="text-center">
            <Link to="/admin/login" className="btn btn-outline-dark btn-sm">
              <i className="bi bi-shield-lock me-1"></i>Admin Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
