import React, { useState, useRef, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from '../../features/vendor/vendorAuthSlice';

const sidebarLinks = [
  { path: '/overview', icon: 'bi-grid-1x2', label: 'Overview' },
  { path: '/catalog', icon: 'bi-collection', label: 'Catalog' },
  { path: '/transactions', icon: 'bi-receipt', label: 'Transactions' },
  { path: '/account', icon: 'bi-person-circle', label: 'Account' },
];

export default function VendorLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { currentVendor } = useSelector((s) => s.vendor);
  const pendingCount = useSelector((s) =>
    s.transactions.items.filter((o) => o.status === 'pending').length
  );
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = () => {
    dispatch(signOut());
    navigate('/signin');
  };

  const initials = currentVendor?.name?.charAt(0)?.toUpperCase() || 'V';

  return (
    <div>
      {/* ── Sidebar ── */}
      <aside className={`fd-sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        {/* Brand */}
        <div className="fd-brand">
          <div className="fd-brand-icon"><i className="bi bi-bag-heart-fill" /></div>
          {sidebarOpen && (
            <div className="fd-brand-text">
              <div className="fd-brand-name">Zomato</div>
              <div className="fd-brand-sub">Partner</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="fd-nav">
          {sidebarOpen && <div className="fd-nav-section-label">Navigation</div>}
          {sidebarLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`fd-nav-link ${location.pathname === link.path ? 'fd-active' : ''}`}
            >
              <i className={`bi ${link.icon} fd-nav-icon`} />
              <span className="fd-nav-label">{link.label}</span>
              {link.path === '/transactions' && pendingCount > 0 && sidebarOpen && (
                <span style={{ background: '#f59e0b', color: '#fff', fontSize: 10, fontWeight: 800, borderRadius: 20, padding: '1px 7px', marginLeft: 'auto' }}>
                  {pendingCount}
                </span>
              )}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        {sidebarOpen && currentVendor && (
          <div className="fd-sidebar-footer">
            <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: 9, fontWeight: 700, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 4 }}>Signed in as</div>
            <div className="fd-sidebar-footer-text" style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentVendor.name}</div>
          </div>
        )}
      </aside>

      {/* ── Main ── */}
      <div className={`fd-main ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
        {/* Topbar */}
        <header className="fd-topbar">
          <button className="fd-topbar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <i className={`bi ${sidebarOpen ? 'bi-layout-sidebar' : 'bi-layout-sidebar-reverse'}`} style={{ fontSize: 16 }} />
          </button>

          <div style={{ flex: 1 }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Notifications */}
            <button
              style={{ width: 38, height: 38, borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative', transition: 'all 0.15s' }}
              onClick={() => navigate('/transactions')}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#16a34a'; e.currentTarget.style.background = '#f0fdf4'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#fff'; }}
            >
              <i className="bi bi-bell" style={{ fontSize: 16 }} />
              {pendingCount > 0 && (
                <span style={{ position: 'absolute', top: -5, right: -5, background: '#f59e0b', color: '#fff', fontSize: 9, fontWeight: 800, borderRadius: 20, padding: '0 5px', minWidth: 16, textAlign: 'center', lineHeight: '16px' }}>
                  {pendingCount}
                </span>
              )}
            </button>

            {/* Profile */}
            <div style={{ position: 'relative' }} ref={profileMenuRef}>
              <div
                style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', padding: '6px 10px', borderRadius: 12, transition: 'background 0.15s' }}
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                {currentVendor?.image ? (
                  <img src={`http://localhost:3000${currentVendor.image}`} alt="" style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', border: '2px solid #16a34a' }} />
                ) : (
                  <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #16a34a, #f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 14, fontFamily: 'Syne, sans-serif' }}>
                    {initials}
                  </div>
                )}
                <div style={{ lineHeight: 1.3 }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: '#0f172a' }}>{currentVendor?.name}</div>
                  <div style={{ color: '#64748b', fontSize: 11 }}>Vendor</div>
                </div>
                <i className="bi bi-chevron-down" style={{ fontSize: 11, color: '#94a3b8' }} />
              </div>

              {profileMenuOpen && (
                <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: 8, width: 190, background: '#fff', borderRadius: 14, boxShadow: '0 8px 32px rgba(0,0,0,0.12)', zIndex: 999, padding: '6px 0', border: '1px solid #e2e8f0' }}>
                  <button
                    style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: '#0f172a', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}
                    onClick={() => { navigate('/account'); setProfileMenuOpen(false); }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                  >
                    <i className="bi bi-person" style={{ color: '#64748b' }} /> My Account
                  </button>
                  <div style={{ height: 1, background: '#f1f5f9', margin: '4px 0' }} />
                  <button
                    style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: '#be123c', cursor: 'pointer', fontFamily: 'DM Sans, sans-serif' }}
                    onClick={handleSignOut}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#fff1f2'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                  >
                    <i className="bi bi-box-arrow-right" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <div style={{ padding: '28px 28px' }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
