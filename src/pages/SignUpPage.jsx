import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { registerVendor, dismissError } from '../features/vendor/vendorAuthSlice';

export default function SignUpPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.vendor);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', password: '', confirmPassword: '' });
  const [logoFile, setLogoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [localError, setLocalError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const logoRef = useRef(null);

  useEffect(() => { return () => dispatch(dismissError()); }, [dispatch]);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      setLocalError('Image must be under 5MB'); return;
    }
    setLogoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (form.password !== form.confirmPassword) { setLocalError('Passwords do not match'); return; }
    const fd = new FormData();
    ['name', 'email', 'phone', 'address', 'password'].forEach((k) => fd.append(k, form[k]));
    if (logoFile) fd.append('image', logoFile);
    const result = await dispatch(registerVendor(fd));
    if (!result.error) navigate('/overview');
  };

  const displayError = localError || error;

  return (
    <div className="fd-auth-page">
      <div className="fd-auth-left">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 48 }}>
            <div className='fd-brand-icon'><i className="bi bi-bag-heart-fill" /></div>
            <div>
              <div style={{ color: '#fff', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, lineHeight: 1 }}>Zomato Partner</div>
              <div style={{ color: '#f59e0b', fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>Zomato</div>
            </div>
          </div>
          <h1 style={{ color: '#fff', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 36, lineHeight: 1.15, marginBottom: 20 }}>
            List your<br />
            <span style={{ color: '#4ade80' }}>restaurant</span><br />
            today.
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 15, lineHeight: 1.7, maxWidth: 320 }}>
            Join thousands of restaurant partners. Set up your profile and start receiving orders instantly.
          </p>
        </div>
      </div>

      <div className="fd-auth-right">
        <div className="fd-auth-card" style={{ maxWidth: 480 }}>
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 24, color: '#0f172a', margin: 0 }}>Create your account</h2>
            <p style={{ color: '#64748b', marginTop: 6, fontSize: 14 }}>Get started in less than 2 minutes</p>
          </div>

          {displayError && (
            <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 10, padding: '12px 14px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, color: '#be123c', fontSize: 14 }}>
              <i className="bi bi-exclamation-circle-fill" />
              <span style={{ flex: 1 }}>{displayError}</span>
            </div>
          )}

          {/* Logo upload */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <input type="file" ref={logoRef} style={{ display: 'none' }} accept="image/*" onChange={handleLogoChange} />
            <div className="fd-avatar-upload" onClick={() => logoRef.current.click()}>
              {previewUrl
                ? <img src={previewUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : <i className="bi bi-camera" style={{ fontSize: 24, color: '#16a34a' }} />}
            </div>
            <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 6 }}>Upload restaurant logo</div>
          </div>

          <form onSubmit={handleRegister}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#0f172a', marginBottom: 6 }}>Restaurant Name</label>
                <input type="text" className="form-control" placeholder="malhar dhosa" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#0f172a', marginBottom: 6 }}>Phone</label>
                <input type="tel" className="form-control" placeholder="+91 9664683069" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#0f172a', marginBottom: 6 }}>Email</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-envelope" /></span>
                <input type="email" className="form-control" placeholder="xyz@restaurant.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#0f172a', marginBottom: 6 }}>Address</label>
              <input type="text" className="form-control" placeholder="G23 malhar dhosa, surat" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 24 }}>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#0f172a', marginBottom: 6 }}>Password</label>
                <div className="input-group">
                  <span className="input-group-text"><i className="bi bi-lock" /></span>
                  <input type={showPass ? 'text' : 'password'} className="form-control" placeholder="Min 8 chars" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required style={{ borderRight: 'none' }} />
                  <button type="button" className="input-group-text" style={{ cursor: 'pointer', borderLeft: 'none' }} onClick={() => setShowPass(!showPass)}>
                    <i className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'}`} />
                  </button>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#0f172a', marginBottom: 6 }}>Confirm</label>
                <input type="password" className="form-control" placeholder="Repeat password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary w-100" style={{ height: 48, fontSize: 15, fontWeight: 700, borderRadius: 12, fontFamily: 'DM Sans, sans-serif' }} disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
              Create Account
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, color: '#64748b', fontSize: 14 }}>
            Already have an account?{' '}
            <Link to="/signin" style={{ color: '#16a34a', fontWeight: 600, textDecoration: 'none' }}>Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
