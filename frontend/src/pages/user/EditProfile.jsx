import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import UserNavbar from '../../components/UserNavbar';

export default function EditProfile() {
  const { logout } = useAuth();
  const [form, setForm] = useState({ full_name: '', username: '', email: '', phone: '' });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [existingPhoto, setExistingPhoto] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/auth/me')
      .then(res => {
        const u = res.data.user;
        setForm({ full_name: u.full_name, username: u.username, email: u.email, phone: u.phone || '' });
        setExistingPhoto(u.profile_photo);
      })
      .catch(() => { logout(); navigate('/login'); })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handlePhotoChange = e => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handlePhotoUpload = async () => {
    if (!photo) return;
    const fd = new FormData();
    fd.append('profile_photo', photo);
    await API.post('/user/upload-photo', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
    setPhoto(null);
    setPreview(null);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      await API.put('/user/profile', form);
      if (photo) await handlePhotoUpload();
      setSuccess('Profile updated successfully');
      setTimeout(() => navigate('/profile'), 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <UserNavbar />
        <div className="d-flex justify-content-center mt-5"><div className="spinner-border"></div></div>
      </>
    );
  }

  const photoUrl = preview || (existingPhoto ? (existingPhoto.startsWith('http') ? existingPhoto : existingPhoto) : null);

  return (
    <>
      <UserNavbar />
      <div className="container py-4">
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="card shadow-sm border-0">
              <div className="card-body p-4">
                <h4 className="mb-4"><i className="bi bi-pencil-square me-2"></i>Edit Profile</h4>
                {error && <div className="alert alert-danger py-2">{error}</div>}
                {success && <div className="alert alert-success py-2">{success}</div>}

                <div className="text-center mb-4">
                  {photoUrl ? (
                    <img src={photoUrl} alt="Profile" className="rounded-circle border" style={{ width: 100, height: 100, objectFit: 'cover' }}
                      onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                  ) : null}
                  <div className={`rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-2 ${photoUrl ? 'd-none' : ''}`}
                    style={{ width: 100, height: 100, fontSize: 36 }}>
                    {form.full_name?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <input type="file" accept="image/*" className="form-control form-control-sm d-inline-block w-auto" onChange={handlePhotoChange} />
                    <small className="d-block text-muted">Max 5MB. JPG, PNG, GIF, WebP</small>
                  </div>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="row">
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Full Name</label>
                      <input type="text" name="full_name" className="form-control" value={form.full_name} onChange={handleChange} required />
                    </div>
                    <div className="col-md-6 mb-3">
                      <label className="form-label">Username</label>
                      <input type="text" name="username" className="form-control" value={form.username} onChange={handleChange} required readOnly />
                    </div>
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Email</label>
                    <input type="email" name="email" className="form-control" value={form.email} onChange={handleChange} required />
                  </div>
                  <div className="mb-3">
                    <label className="form-label">Phone</label>
                    <input type="text" name="phone" className="form-control" value={form.phone} onChange={handleChange} />
                  </div>
                  <div className="d-flex gap-2">
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
                      Save Changes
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
