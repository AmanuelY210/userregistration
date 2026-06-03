import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import API from '../../api/axios';

export default function UserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [logs, setLogs] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', status: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    API.get(`/admin/users/${id}`)
      .then(res => {
        setUser(res.data.user);
        setLogs(res.data.logs);
        setForm({ full_name: res.data.user.full_name, email: res.data.user.email, phone: res.data.user.phone || '', status: res.data.user.status });
      })
      .catch(() => navigate('/admin/users'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true);
    try {
      await API.put(`/admin/users/${id}`, form);
      setMessage('User updated successfully');
      setEditing(false);
      const res = await API.get(`/admin/users/${id}`);
      setUser(res.data.user);
      setLogs(res.data.logs);
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const statusBadge = s => {
    const map = { active: 'success', inactive: 'secondary', pending: 'warning' };
    return <span className={`badge bg-${map[s]}`}>{s}</span>;
  };

  if (loading) {
    return (
      <div className="d-flex">
        <AdminSidebar />
        <div className="flex-grow-1 p-4 d-flex justify-content-center" style={{ marginLeft: 250 }}>
          <div className="spinner-border"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="flex-grow-1 p-4" style={{ marginLeft: 250 }}>
        <button className="btn btn-outline-secondary btn-sm mb-3" onClick={() => navigate('/admin/users')}>
          <i className="bi bi-arrow-left me-1"></i>Back to Users
        </button>

        {message && <div className="alert alert-success py-2">{message}</div>}

        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card shadow-sm border-0 text-center">
              <div className="card-body p-4">
                {user?.profile_photo ? (
                  <img src={user.profile_photo} className="rounded-circle border mb-3" style={{ width: 100, height: 100, objectFit: 'cover' }} alt="" />
                ) : (
                  <div className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3" style={{ width: 100, height: 100, fontSize: 36 }}>
                    {user?.full_name?.charAt(0).toUpperCase()}
                  </div>
                )}
                <h5>{user?.full_name}</h5>
                <p className="text-muted mb-1">@{user?.username}</p>
                {statusBadge(user?.status)}
                <hr />
                <p className="mb-1 small"><i className="bi bi-envelope me-1"></i>{user?.email}</p>
                <p className="mb-0 small"><i className="bi bi-telephone me-1"></i>{user?.phone || 'N/A'}</p>
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-header bg-white d-flex justify-content-between align-items-center">
                <span><i className="bi bi-pencil me-2"></i>Edit User</span>
                <button className="btn btn-sm btn-outline-primary" onClick={() => setEditing(!editing)}>
                  {editing ? 'Cancel' : 'Edit'}
                </button>
              </div>
              <div className="card-body">
                {editing ? (
                  <form onSubmit={handleSave}>
                    <div className="mb-3">
                      <label className="form-label">Full Name</label>
                      <input type="text" className="form-control" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} required />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Phone</label>
                      <input type="text" className="form-control" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Status</label>
                      <select className="form-select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="pending">Pending</option>
                      </select>
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
                      Save
                    </button>
                  </form>
                ) : (
                  <div className="row">
                    <div className="col-6 mb-2"><strong>Full Name:</strong> {user?.full_name}</div>
                    <div className="col-6 mb-2"><strong>Email:</strong> {user?.email}</div>
                    <div className="col-6 mb-2"><strong>Phone:</strong> {user?.phone || 'N/A'}</div>
                    <div className="col-6 mb-2"><strong>Status:</strong> {statusBadge(user?.status)}</div>
                    <div className="col-6 mb-2"><strong>Created:</strong> {new Date(user?.created_at).toLocaleString()}</div>
                    <div className="col-6 mb-2"><strong>Updated:</strong> {new Date(user?.updated_at).toLocaleString()}</div>
                  </div>
                )}
              </div>
            </div>

            <div className="card shadow-sm border-0">
              <div className="card-header bg-white">
                <i className="bi bi-journal-text me-2"></i>Activity Logs
              </div>
              <div className="card-body p-0">
                <div className="table-responsive">
                  <table className="table table-sm mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Action</th>
                        <th>Details</th>
                        <th>IP</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map(log => (
                        <tr key={log.id || Math.random()}>
                          <td><span className="badge bg-info">{log.action}</span></td>
                          <td><small>{log.details}</small></td>
                          <td><small className="text-muted">{log.ip_address}</small></td>
                          <td><small className="text-muted">{new Date(log.created_at).toLocaleString()}</small></td>
                        </tr>
                      ))}
                      {logs.length === 0 && (
                        <tr><td colSpan="4" className="text-center py-3 text-muted">No activity logs</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
