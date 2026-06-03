import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function UserNavbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/profile">
          <i className="bi bi-person-badge me-2"></i>RegSystem
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/profile"><i className="bi bi-person-circle me-1"></i>Profile</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/edit-profile"><i className="bi bi-pencil-square me-1"></i>Edit Profile</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/change-password"><i className="bi bi-key me-1"></i>Change Password</Link>
            </li>
          </ul>
          <div className="d-flex align-items-center gap-2">
            <button className="btn btn-outline-light btn-sm" onClick={toggle}>
              <i className={`bi ${dark ? 'bi-sun' : 'bi-moon'}`}></i>
            </button>
            <span className="text-white small me-2">
              <i className="bi bi-person-circle me-1"></i>{user?.full_name}
            </span>
            <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-1"></i>Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
