import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import API from '../../api/axios';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (search) params.search = search;
    if (statusFilter) params.status = statusFilter;

    API.get('/admin/users', { params })
      .then(res => {
        setUsers(res.data.users);
        setTotal(res.data.total);
        setTotalPages(res.data.totalPages);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, [page, statusFilter]);

  const handleSearch = e => {
    e.preventDefault();
    setPage(1);
    fetchUsers();
  };

  const handleStatus = async (id, status) => {
    try {
      await API.put(`/admin/users/${id}/status`, { status });
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete user');
    }
  };

  const statusBadge = s => {
    const map = { active: 'success', inactive: 'secondary', pending: 'warning' };
    return <span className={`badge bg-${map[s]}`}>{s}</span>;
  };

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="flex-grow-1 p-4" style={{ marginLeft: 250 }}>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h4><i className="bi bi-people me-2"></i>Users ({total})</h4>
        </div>

        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <form onSubmit={handleSearch} className="row g-2">
              <div className="col-md-6">
                <input type="text" className="form-control" placeholder="Search by name, username, or email..." value={search}
                  onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="col-md-3">
                <select className="form-select" value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
                  <option value="">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <div className="col-md-3">
                <button type="submit" className="btn btn-primary w-100"><i className="bi bi-search me-1"></i>Search</button>
              </div>
            </form>
          </div>
        </div>

        {loading ? (
          <div className="d-flex justify-content-center"><div className="spinner-border"></div></div>
        ) : (
          <>
            <div className="card shadow-sm border-0">
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Username</th>
                      <th>Status</th>
                      <th>Registered</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u, i) => (
                      <tr key={u.id}>
                        <td>{(page - 1) * 10 + i + 1}</td>
                        <td>{u.full_name}</td>
                        <td>{u.email}</td>
                        <td>@{u.username}</td>
                        <td>{statusBadge(u.status)}</td>
                        <td>{new Date(u.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="btn-group btn-group-sm">
                            <Link to={`/admin/users/${u.id}`} className="btn btn-outline-primary" title="View">
                              <i className="bi bi-eye"></i>
                            </Link>
                            {u.status !== 'active' && (
                              <button className="btn btn-outline-success" onClick={() => handleStatus(u.id, 'active')} title="Activate">
                                <i className="bi bi-check-lg"></i>
                              </button>
                            )}
                            {u.status !== 'inactive' && (
                              <button className="btn btn-outline-secondary" onClick={() => handleStatus(u.id, 'inactive')} title="Deactivate">
                                <i className="bi bi-x-lg"></i>
                              </button>
                            )}
                            <button className="btn btn-outline-danger" onClick={() => handleDelete(u.id)} title="Delete">
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr><td colSpan="7" className="text-center py-4 text-muted">No users found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {totalPages > 1 && (
              <nav className="mt-3">
                <ul className="pagination justify-content-center mb-0">
                  <li className={`page-item ${page === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setPage(p => p - 1)}>Previous</button>
                  </li>
                  {[...Array(totalPages)].map((_, i) => (
                    <li key={i} className={`page-item ${page === i + 1 ? 'active' : ''}`}>
                      <button className="page-link" onClick={() => setPage(i + 1)}>{i + 1}</button>
                    </li>
                  ))}
                  <li className={`page-item ${page === totalPages ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={() => setPage(p => p + 1)}>Next</button>
                  </li>
                </ul>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
