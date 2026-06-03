import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminSidebar() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="d-flex flex-column bg-dark text-white vh-100 p-3" style={{ width: '250px', position: 'fixed' }}>
      <h5 className="text-center mb-4 py-2 border-bottom border-secondary">
        <i className="bi bi-shield-lock me-2"></i>Admin Panel
      </h5>
      <ul className="nav nav-pills flex-column mb-auto">
        <li className="nav-item">
          <NavLink to="/admin/dashboard" className={({ isActive }) => `nav-link text-white ${isActive ? 'active' : ''}`}>
            <i className="bi bi-speedometer2 me-2"></i>Dashboard
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/admin/users" className={({ isActive }) => `nav-link text-white ${isActive ? 'active' : ''}`}>
            <i className="bi bi-people me-2"></i>Users
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/admin/approvals" className={({ isActive }) => `nav-link text-white ${isActive ? 'active' : ''}`}>
            <i className="bi bi-person-check me-2"></i>Approvals
          </NavLink>
        </li>
        <li className="nav-item">
          <NavLink to="/admin/logs" className={({ isActive }) => `nav-link text-white ${isActive ? 'active' : ''}`}>
            <i className="bi bi-journal-text me-2"></i>Activity Logs
          </NavLink>
        </li>
      </ul>
      <hr className="border-secondary" />
      <div className="d-flex align-items-center mb-3">
        <div className="rounded-circle bg-secondary d-flex align-items-center justify-content-center me-2" style={{ width: 36, height: 36 }}>
          <i className="bi bi-person"></i>
        </div>
        <small>{admin?.username}</small>
      </div>
      <button className="btn btn-outline-light btn-sm w-100" onClick={handleLogout}>
        <i className="bi bi-box-arrow-left me-2"></i>Logout
      </button>
    </div>
  );
}
