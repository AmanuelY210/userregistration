import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import UserNavbar from '../../components/UserNavbar';

export default function ChangePassword() {
  const [form, setForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (form.new_password !== form.confirm_password) {
      setError('New passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await API.put('/user/change-password', form);
      setSuccess(res.data.message);
      setForm({ current_password: '', new_password: '', confirm_password: '' });
      setTimeout(() => navigate('/profile'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <UserNavbar />
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-lg-6">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">
                <h4 className="mb-4"><i className="bi bi-key me-2"></i>Change Password</h4>
                {error && <div className="alert alert-danger py-2">{error}</div>}
                {success && <div className="alert alert-success py-2">{success}</div>}
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label className="form-label">Current Password</label>
                    <input type="password" name="current_password" className="form-control" value={form.current_password} onChange={handleChange} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">New Password</label>
                    <input type="password" name="new_password" className="form-control" value={form.new_password} onChange={handleChange} required minLength={6} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Confirm New Password</label>
                    <input type="password" name="confirm_password" className="form-control" value={form.confirm_password} onChange={handleChange} required />
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
                      Change Password
                    </button>
                    <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/profile')}>Cancel</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
