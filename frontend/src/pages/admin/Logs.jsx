import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import API from '../../api/axios';

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    API.get('/admin/logs', { params: { page, limit: 20 } })
      .then(res => {
        setLogs(res.data.logs);
        setTotalPages(res.data.totalPages);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page]);

  const actionBadge = action => {
    const colors = {
      REGISTER: 'primary', LOGIN: 'success', FORGOT_PASSWORD: 'warning',
      RESET_PASSWORD: 'info', UPDATE_PROFILE: 'secondary', CHANGE_PASSWORD: 'dark',
      UPLOAD_PHOTO: 'info', ADMIN_UPDATE_USER: 'danger', ADMIN_ACTIVE: 'success',
      ADMIN_INACTIVE: 'secondary', ADMIN_PENDING: 'warning', APPROVE_USER: 'success',
      REJECT_USER: 'danger'
    };
    const color = colors[action] || 'primary';
    return <span className={`badge bg-${color}`}>{action}</span>;
  };

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="flex-grow-1 p-4" style={{ marginLeft: 250 }}>
        <h4 className="mb-4"><i className="bi bi-journal-text me-2"></i>Activity Logs</h4>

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
                      <th>Action</th>
                      <th>User</th>
                      <th>Admin</th>
                      <th>Details</th>
                      <th>IP Address</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log, i) => (
                      <tr key={log.id}>
                        <td>{(page - 1) * 20 + i + 1}</td>
                        <td>{actionBadge(log.action)}</td>
                        <td><small>{log.user_name || '-'}</small></td>
                        <td><small>{log.admin_name || '-'}</small></td>
                        <td><small>{log.details}</small></td>
                        <td><small className="text-muted">{log.ip_address}</small></td>
                        <td><small className="text-muted">{new Date(log.created_at).toLocaleString()}</small></td>
                      </tr>
                    ))}
                    {logs.length === 0 && (
                      <tr><td colSpan="7" className="text-center py-4 text-muted">No logs found</td></tr>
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
