import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import API from '../../api/axios';

export default function Approvals() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = () => {
    setLoading(true);
    API.get('/admin/approvals')
      .then(res => setUsers(res.data.users))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchPending(); }, []);

  const handleApprove = async id => {
    try {
      await API.put(`/admin/approve/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve');
    }
  };

  const handleReject = async id => {
    try {
      await API.put(`/admin/reject/${id}`);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject');
    }
  };

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="flex-grow-1 p-4" style={{ marginLeft: 250 }}>
        <h4 className="mb-4"><i className="bi bi-person-check me-2"></i>User Approvals</h4>

        {loading ? (
          <div className="d-flex justify-content-center"><div className="spinner-border"></div></div>
        ) : users.length === 0 ? (
          <div className="card shadow-sm border-0">
            <div className="card-body text-center py-5 text-muted">
              <i className="bi bi-check-circle display-4"></i>
              <p className="mt-2">No pending approvals</p>
            </div>
          </div>
        ) : (
          <div className="card shadow-sm border-0">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <tr key={u.id}>
                      <td>{i + 1}</td>
                      <td>{u.full_name}</td>
                      <td>@{u.username}</td>
                      <td>{u.email}</td>
                      <td>{u.phone || '-'}</td>
                      <td>{new Date(u.created_at).toLocaleDateString()}</td>
                      <td>
                        <div className="btn-group btn-group-sm">
                          <button className="btn btn-success" onClick={() => handleApprove(u.id)} title="Approve">
                            <i className="bi bi-check-lg"></i> Approve
                          </button>
                          <button className="btn btn-danger" onClick={() => handleReject(u.id)} title="Reject">
                            <i className="bi bi-x-lg"></i> Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
