import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadTransactions } from '../features/transactions/transactionSlice';
import { loadCatalog } from '../features/catalog/catalogSlice';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const TX_BADGE = {
  pending: 'fd-badge-pending', confirmed: 'fd-badge-confirmed', preparing: 'fd-badge-preparing',
  out_for_delivery: 'fd-badge-delivery', delivered: 'fd-badge-delivered', cancelled: 'fd-badge-cancelled',
};

export default function OverviewPage() {
  const dispatch = useDispatch();
  const { items: orders, loading: txLoading } = useSelector((s) => s.transactions);
  const { items: menuItems } = useSelector((s) => s.catalog);
  const { currentVendor } = useSelector((s) => s.vendor);

  useEffect(() => {
    dispatch(loadTransactions({ limit: 8 }));
    dispatch(loadCatalog());
  }, [dispatch]);

  const totalRevenue = orders.filter((o) => o.status === 'delivered').reduce((sum, o) => sum + o.totalAmount, 0);
  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;

  const metrics = [
    { label: 'Total Orders', value: orders.length, icon: 'bi-bag-check-fill', color: '#16a34a', bg: '#f0fdf4', trend: '+12%' },
    { label: 'Menu Items', value: menuItems.length, icon: 'bi-collection-fill', color: '#2563eb', bg: '#eff6ff', trend: 'active' },
    { label: 'Pending', value: pendingCount, icon: 'bi-hourglass-split', color: '#d97706', bg: '#fffbeb', trend: 'now' },
    { label: 'Revenue', value: `₹${totalRevenue.toFixed(0)}`, icon: 'bi-graph-up-arrow', color: '#0891b2', bg: '#ecfeff', trend: '+8%' },
  ];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div>
      {/* Welcome strip */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a2b 60%, #14532d 100%)', borderRadius: 18, padding: '28px 32px', marginBottom: 28, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: 24, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 80, opacity: 0.08 }}>🍜</div>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, margin: 0 }}>{greeting} 👋</p>
          <h2 style={{ color: '#fff', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 26, margin: '4px 0 6px' }}>{currentVendor?.name}</h2>
          <p style={{ color: 'rgba(255,255,255,0.45)', fontSize: 14, margin: 0 }}>Here's your restaurant at a glance today.</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="row g-3 mb-4">
        {metrics.map((m) => (
          <div key={m.label} className="col-6 col-xl-3">
            <div className="fd-stat-card">
              <div style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div className="fd-metric-icon" style={{ background: m.bg, color: m.color }}>
                  <i className={`bi ${m.icon}`} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ color: '#64748b', fontSize: 12, fontWeight: 500, marginBottom: 3 }}>{m.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 800, fontFamily: 'Syne, sans-serif', color: '#0f172a', lineHeight: 1 }}>{m.value}</div>
                </div>
                <div style={{ background: '#f0fdf4', color: '#16a34a', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 20, flexShrink: 0 }}>{m.trend}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Transactions */}
      <div className="fd-card">
        <div style={{ padding: '18px 22px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h5 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, margin: 0, fontSize: 16 }}>Recent Transactions</h5>
            <p style={{ color: '#64748b', fontSize: 12, margin: 0, marginTop: 2 }}>Latest {Math.min(orders.length, 8)} orders</p>
          </div>
          <i className="bi bi-lightning-charge-fill" style={{ color: '#f59e0b', fontSize: 18 }} />
        </div>

        {txLoading ? (
          <div className="fd-spinner-wrap"><div className="spinner-border" /></div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#94a3b8' }}>
            <i className="bi bi-inbox" style={{ fontSize: 48 }} />
            <p style={{ marginTop: 12, fontSize: 15 }}>No orders yet</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="fd-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 8).map((o) => (
                  <tr key={o._id}>
                    <td><span className="fd-order-id">#{o._id?.slice(-8)?.toUpperCase()}</span></td>
                    <td style={{ color: '#475569' }}>{o.items?.length} item(s)</td>
                    <td><strong style={{ color: '#16a34a' }}>₹{o.totalAmount}</strong></td>
                    <td><span className={`fd-badge ${TX_BADGE[o.status]}`}>{o.status?.replace(/_/g, ' ')}</span></td>
                    <td style={{ color: '#94a3b8', fontSize: 12 }}>{dayjs(o.createdAt).fromNow()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
