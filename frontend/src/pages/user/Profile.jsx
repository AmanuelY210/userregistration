import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import UserNavbar from '../../components/UserNavbar';

export default function Profile() {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/auth/me')
      .then(res => setProfile(res.data.user))
      .catch(() => { logout(); window.location.href = '/login'; })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <>
        <UserNavbar />
        <div className="d-flex justify-content-center mt-5"><div className="spinner-border"></div></div>
      </>
    );
  }

  const photoUrl = profile?.profile_photo
    ? profile.profile_photo.startsWith('http') ? profile.profile_photo : profile.profile_photo
    : null;

  const statusBadge = (s) => {
    const map = { active: 'success', inactive: 'secondary', pending: 'warning' };
    return <span className={`badge bg-${map[s] || 'primary'}`}>{s}</span>;
  };

  return (
    <>
      <UserNavbar />
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">
                <div className="text-center mb-4">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Profile" className="rounded-circle border" style={{ width: 120, height: 120, objectFit: 'cover' }}
                      onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                  ) : null}
                  <div className={`rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center ${photoUrl ? 'd-none' : ''}`}
                    style={{ width: 120, height: 120, fontSize: 48 }}>
                    {profile?.full_name?.charAt(0).toUpperCase()}
                  </div>
                  <h4 className="mt-3 mb-1">{profile?.full_name}</h4>
                  <p className="text-muted mb-2">@{profile?.username}</p>
                  {statusBadge(profile?.status)}
                </div>
                <hr />
                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="text-muted small">Email</label>
                    <p className="mb-0"><i className="bi bi-envelope me-2"></i>{profile?.email}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="text-muted small">Phone</label>
                    <p className="mb-0"><i className="bi bi-telephone me-2"></i>{profile?.phone || 'Not provided'}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="text-muted small">Member Since</label>
                    <p className="mb-0"><i className="bi bi-calendar me-2"></i>{new Date(profile?.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="col-md-6 mb-3">
                    <label className="text-muted small">Last Updated</label>
                    <p className="mb-0"><i className="bi bi-clock me-2"></i>{new Date(profile?.updated_at).toLocaleDateString()}</p>
                  </div>
                </div>
                <hr />
                <div className="d-flex gap-2 justify-content-center">
                  <Link to="/edit-profile" className="btn btn-primary"><i className="bi bi-pencil me-1"></i>Edit Profile</Link>
                  <Link to="/change-password" className="btn btn-outline-primary"><i className="bi bi-key me-1"></i>Change Password</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
