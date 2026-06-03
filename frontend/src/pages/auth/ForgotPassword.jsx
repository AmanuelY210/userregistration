import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';

export default function ForgotPassword() {
  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [form, setForm] = useState({ password: '', confirm_password: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { dark, toggle } = useTheme();

  const handleRequest = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await API.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      setToken(res.data.resetToken);
      setStep('reset');
    } catch (err) {
      setError(err.response?.data?.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async e => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirm_password) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await API.post('/auth/reset-password', { token, ...form });
      setMessage(res.data.message);
      setStep('done');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed');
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
            <i className="bi bi-key display-4 text-warning"></i>
            <h3 className="mt-2">Forgot Password</h3>
          </div>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          {message && <div className="alert alert-success py-2">{message}</div>}

          {step === 'request' && (
            <form onSubmit={handleRequest}>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
                Send Reset Link
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleReset}>
              <div className="mb-3">
                <label className="form-label">New Password</label>
                <input type="password" className="form-control" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
              </div>
              <div className="mb-3">
                <label className="form-label">Confirm Password</label>
                <input type="password" className="form-control" value={form.confirm_password} onChange={e => setForm({ ...form, confirm_password: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
                Reset Password
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center">
              <Link to="/login" className="btn btn-primary">Go to Login</Link>
            </div>
          )}

          <div className="text-center mt-3">
            <Link to="/login" className="small">Back to Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
