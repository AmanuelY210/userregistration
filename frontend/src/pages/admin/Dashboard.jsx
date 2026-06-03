import { useState, useEffect } from 'react';
import AdminSidebar from '../../components/AdminSidebar';
import API from '../../api/axios';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/admin/dashboard')
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const cards = stats ? [
    { label: 'Total Users', value: stats.total_users, icon: 'bi-people', color: 'primary' },
    { label: 'Active Users', value: stats.active_users, icon: 'bi-person-check', color: 'success' },
    { label: 'Pending', value: stats.pending_users, icon: 'bi-hourglass-split', color: 'warning' },
    { label: 'Inactive', value: stats.inactive_users, icon: 'bi-person-x', color: 'secondary' },
    { label: 'New (7 days)', value: stats.new_registrations, icon: 'bi-graph-up-arrow', color: 'info' },
    { label: 'Total Logs', value: stats.total_logs, icon: 'bi-journal-text', color: 'dark' },
  ] : [];

  return (
    <div className="d-flex">
      <AdminSidebar />
      <div className="flex-grow-1 p-4" style={{ marginLeft: 250 }}>
        <h4 className="mb-4"><i className="bi bi-speedometer2 me-2"></i>Dashboard</h4>
        {loading ? (
          <div className="d-flex justify-content-center mt-5"><div className="spinner-border"></div></div>
        ) : (
          <div className="row g-3">
            {cards.map((card, i) => (
              <div className="col-xl-4 col-md-6" key={i}>
                <div className={`card border-start border-${card.color} border-4 shadow-sm h-100`}>
                  <div className="card-body d-flex align-items-center">
                    <div className={`bg-${card.color} bg-opacity-10 rounded-circle p-3 me-3`}>
                      <i className={`bi ${card.icon} fs-3 text-${card.color}`}></i>
                    </div>
                    <div>
                      <h5 className="mb-0 fw-bold">{card.value}</h5>
                      <small className="text-muted">{card.label}</small>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
