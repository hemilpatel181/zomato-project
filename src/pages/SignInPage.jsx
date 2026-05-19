import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { signInVendor, dismissError } from '../features/vendor/vendorAuthSlice';

export default function SignInPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((s) => s.vendor);
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [revealPassword, setRevealPassword] = useState(false);

  useEffect(() => { return () => dispatch(dismissError()); }, [dispatch]);

  const handleSignIn = async (e) => {
    e.preventDefault();
    const result = await dispatch(signInVendor(credentials));
    if (!result.error) navigate('/overview');
  };

  return (
    <div className="fd-auth-page">
      {/* Left panel — branding */}
      <div className="fd-auth-left">
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 48 }}>
            <div className='fd-brand-icon'><i className="bi bi-bag-heart-fill" /></div>
            <div>
              <div style={{ color: '#fff', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 20, lineHeight: 1 }}>Zomato Partner</div>
              <div style={{ color: '#f59e0b', fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>Zomato</div>
            </div>
          </div>

          <h1 style={{ color: '#fff', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 38, lineHeight: 1.15, marginBottom: 20 }}>
            Manage your<br />
            <span style={{ color: '#4ade80' }}>restaurant</span><br />
            effortlessly.
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 15, lineHeight: 1.7, maxWidth: 320 }}>
            One powerful dashboard to handle your menu, orders, and earnings — all in real time.
          </p>

          <div style={{ marginTop: 48, display: 'flex', gap: 32 }}>
            {[['🚀', 'Live Orders'], ['🍽', 'Menu Control'], ['📈', 'Analytics']].map(([icon, label]) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22 }}>{icon}</div>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 4, fontWeight: 500 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="fd-auth-right">
        <div className="fd-auth-card">
          <div style={{ marginBottom: 28 }}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 26, color: '#0f172a', margin: 0 }}>Welcome back</h2>
            <p style={{ color: '#64748b', marginTop: 6, fontSize: 14 }}>Sign in to your vendor account</p>
          </div>

          {error && (
            <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', borderRadius: 10, padding: '12px 14px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, color: '#be123c', fontSize: 14 }}>
              <i className="bi bi-exclamation-circle-fill" />
              <span style={{ flex: 1 }}>{error}</span>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#be123c', padding: 0, display: 'flex' }} onClick={() => dispatch(dismissError())}>
                <i className="bi bi-x" style={{ fontSize: 18 }} />
              </button>
            </div>
          )}

          <form onSubmit={handleSignIn}>
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#0f172a', marginBottom: 7 }}>Email Address</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-envelope" /></span>
                <input
                  type="email" className="form-control"
                  placeholder="you@restaurant.com"
                  value={credentials.email}
                  onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontWeight: 600, fontSize: 13, color: '#0f172a', marginBottom: 7 }}>Password</label>
              <div className="input-group">
                <span className="input-group-text"><i className="bi bi-lock" /></span>
                <input
                  type={revealPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="Your password"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  required
                  style={{ borderRight: 'none' }}
                />
                <button type="button" className="input-group-text" style={{ cursor: 'pointer', borderLeft: 'none' }} onClick={() => setRevealPassword(!revealPassword)}>
                  <i className={`bi ${revealPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary w-100"
              style={{ height: 48, fontSize: 15, fontWeight: 700, borderRadius: 12, fontFamily: 'DM Sans, sans-serif' }}
              disabled={loading}
            >
              {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
              Sign In
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 24, color: '#64748b', fontSize: 14 }}>
            Don't have an account?{' '}
            <Link to="/signup" style={{ color: '#16a34a', fontWeight: 600, textDecoration: 'none' }}>
              Create one
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
