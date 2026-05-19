import React, { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadVendorProfile } from '../features/vendor/vendorAuthSlice';

export default function AccountPage() {
  const dispatch = useDispatch();
  const { currentVendor: vendor, loading } = useSelector((s) => s.vendor);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const avatarInputRef = useRef(null);

  useEffect(() => { dispatch(loadVendorProfile()); }, [dispatch]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) return;
    setAvatarPreview(URL.createObjectURL(file));
  };

  const avatarSrc = avatarPreview || (vendor?.image ? `http://localhost:3000${vendor.image}` : null);
  const initials = vendor?.name?.charAt(0)?.toUpperCase() || 'V';

  if (loading) return <div className="fd-spinner-wrap"><div className="spinner-border" /></div>;

  const infoFields = [
    { icon: 'bi-envelope-fill', label: 'Email Address', value: vendor?.email, bg: '#f0fdf4', color: '#16a34a' },
    { icon: 'bi-telephone-fill', label: 'Phone Number', value: vendor?.phone, bg: '#eff6ff', color: '#2563eb' },
    { icon: 'bi-geo-alt-fill', label: 'Address', value: vendor?.address, bg: '#fefce8', color: '#ca8a04' },
    { icon: 'bi-shield-check-fill', label: 'Role', value: vendor?.role?.toUpperCase(), bg: '#faf5ff', color: '#7c3aed' },
  ];

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <div className="fd-page-header">
        <div>
          <h3 className="fd-page-title">My Account</h3>
          <p className="fd-page-sub">View and manage your vendor profile</p>
        </div>
      </div>

      <div className="fd-card" style={{ overflow: 'hidden' }}>
        {/* Cover banner */}
        <div style={{ height: 150, background: 'linear-gradient(135deg, #0f172a 0%, #14532d 50%, #16a34a 100%)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', right: 24, top: 16, fontSize: 72, opacity: 0.07 }}>🍜</div>
          <div style={{ position: 'absolute', left: 32, top: 16, color: 'rgba(255,255,255,0.3)', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' }}>FoodDash Vendor Hub</div>
        </div>

        <div style={{ padding: '0 32px 32px' }}>
          {/* Avatar */}
          <div style={{ marginTop: -52, marginBottom: 20 }}>
            <input type="file" ref={avatarInputRef} style={{ display: 'none' }} accept="image/*" onChange={handleAvatarChange} />
            <div
              style={{ position: 'relative', display: 'inline-block', cursor: 'pointer' }}
              onClick={() => avatarInputRef.current.click()}
              title="Change photo"
            >
              {avatarSrc ? (
                <img src={avatarSrc} alt="" style={{ width: 96, height: 96, borderRadius: '50%', border: '4px solid #fff', objectFit: 'cover', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }} />
              ) : (
                <div style={{ width: 96, height: 96, borderRadius: '50%', border: '4px solid #fff', background: 'linear-gradient(135deg, #16a34a, #f59e0b)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800, color: '#fff', fontFamily: 'Syne, sans-serif', boxShadow: '0 4px 20px rgba(0,0,0,0.15)' }}>
                  {initials}
                </div>
              )}
              <div style={{ position: 'absolute', bottom: 2, right: 2, width: 28, height: 28, borderRadius: '50%', background: '#16a34a', border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="bi bi-camera-fill" style={{ color: '#fff', fontSize: 11 }} />
              </div>
            </div>
          </div>

          {/* Name + badge */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, margin: 0, fontSize: 24 }}>{vendor?.name}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <span style={{ background: '#f0fdf4', color: '#16a34a', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 20, border: '1px solid #bbf7d0' }}>
                  ✓ Active Account
                </span>
                {vendor?.role && (
                  <span style={{ background: '#f1f5f9', color: '#475569', fontSize: 11, fontWeight: 600, padding: '4px 12px', borderRadius: 20 }}>
                    {vendor.role.toUpperCase()}
                  </span>
                )}
              </div>
            </div>
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: '10px 16px', textAlign: 'right' }}>
              <div style={{ color: '#94a3b8', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Member Since</div>
              <div style={{ fontWeight: 700, fontSize: 14, marginTop: 2 }}>
                {vendor?.createdAt ? new Date(vendor.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—'}
              </div>
            </div>
          </div>

          <div style={{ height: 1, background: '#f1f5f9', marginBottom: 28 }} />

          {/* Info grid */}
          <h5 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, marginBottom: 18, fontSize: 16 }}>Contact Information</h5>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {infoFields.map((field) => (
              <div key={field.label} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', background: '#f8fafc', borderRadius: 14, padding: '16px 18px', border: '1px solid #f1f5f9' }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: field.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className={`bi ${field.icon}`} style={{ color: field.color, fontSize: 16 }} />
                </div>
                <div>
                  <div style={{ color: '#94a3b8', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 3 }}>{field.label}</div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#0f172a' }}>{field.value || '—'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
