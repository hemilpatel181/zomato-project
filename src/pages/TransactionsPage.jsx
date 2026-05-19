import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadTransactions, advanceOrderStatus } from '../features/transactions/transactionSlice';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

const STATUS_BADGE_MAP = {
  pending: 'fd-badge-pending', confirmed: 'fd-badge-confirmed', preparing: 'fd-badge-preparing',
  out_for_delivery: 'fd-badge-delivery', delivered: 'fd-badge-delivered', cancelled: 'fd-badge-cancelled',
};
const STATUS_PIPELINE = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
const NEXT_IN_PIPELINE = { pending: 'confirmed', confirmed: 'preparing', preparing: 'out_for_delivery', out_for_delivery: 'delivered' };

function StatusPill({ status, onClick, loading }) {
  const next = NEXT_IN_PIPELINE[status];
  if (!next) return null;
  return (
    <button
      onClick={onClick}
      disabled={loading}
      style={{ padding: '5px 12px', borderRadius: 20, border: 'none', background: '#f0fdf4', color: '#16a34a', fontSize: 11, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: 5, transition: 'all 0.15s', opacity: loading ? 0.6 : 1 }}
    >
      {loading ? <span className="spinner-border spinner-border-sm" /> : <><i className="bi bi-arrow-right" />{next.replace(/_/g, ' ')}</>}
    </button>
  );
}

export default function TransactionsPage() {
  const dispatch = useDispatch();
  const { items: orders, loading, total } = useSelector((s) => s.transactions);
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [detailView, setDetailView] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [toastMsg, setToastMsg] = useState(null);

  useEffect(() => {
    dispatch(loadTransactions({ status: statusFilter || undefined, page: currentPage, limit: 10 }));
  }, [dispatch, statusFilter, currentPage]);

  const handleAdvance = async (id, status) => {
    setUpdatingOrderId(id);
    const result = await dispatch(advanceOrderStatus({ id, status }));
    setUpdatingOrderId(null);
    if (!result.error) setToastMsg('Order status advanced!');
  };

  const pipelineCounts = STATUS_PIPELINE.reduce((acc, s) => {
    acc[s] = orders.filter((o) => o.status === s).length;
    return acc;
  }, {});

  const pipelineCards = [
    { key: 'pending', label: 'New', color: '#d97706', bg: '#fffbeb', icon: 'bi-bell-fill' },
    { key: 'confirmed', label: 'Confirmed', color: '#2563eb', bg: '#eff6ff', icon: 'bi-check2-circle' },
    { key: 'preparing', label: 'Preparing', color: '#7c3aed', bg: '#f5f3ff', icon: 'bi-fire' },
    { key: 'out_for_delivery', label: 'On the Way', color: '#0891b2', bg: '#ecfeff', icon: 'bi-bicycle' },
    { key: 'delivered', label: 'Delivered', color: '#15803d', bg: '#f0fdf4', icon: 'bi-bag-check-fill' },
  ];

  const totalPages = Math.ceil(total / 10);

  return (
    <div>
      {toastMsg && (
        <div className="fd-toast-zone">
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10, color: '#15803d', fontSize: 14, fontWeight: 500, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', minWidth: 260 }}>
            <i className="bi bi-check-circle-fill" />
            <span style={{ flex: 1 }}>{toastMsg}</span>
            <button onClick={() => setToastMsg(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#15803d' }}><i className="bi bi-x" style={{ fontSize: 18 }} /></button>
          </div>
        </div>
      )}

      <div className="fd-page-header">
        <div>
          <h3 className="fd-page-title">Transactions</h3>
          <p className="fd-page-sub">{total} total orders</p>
        </div>
      </div>

      {/* Pipeline cards */}
      <div className="row g-3 mb-4">
        {pipelineCards.map((card) => (
          <div key={card.key} className="col">
            <div
              className="fd-stat-card"
              style={{ cursor: 'pointer', outline: statusFilter === card.key ? `2px solid ${card.color}` : 'none', background: statusFilter === card.key ? card.bg : '#fff' }}
              onClick={() => { setStatusFilter(statusFilter === card.key ? '' : card.key); setCurrentPage(1); }}
            >
              <div style={{ padding: '16px', textAlign: 'center' }}>
                <div style={{ color: card.color, fontSize: 18, marginBottom: 4 }}><i className={`bi ${card.icon}`} /></div>
                <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'Syne, sans-serif', color: card.color }}>{pipelineCounts[card.key] || 0}</div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 2, fontWeight: 500 }}>{card.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="fd-card">
        <div style={{ padding: '16px 22px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 12 }}>
          <i className="bi bi-funnel" style={{ color: '#94a3b8' }} />
          <select className="form-select form-select-sm" style={{ width: 200, borderRadius: 8 }} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
            <option value="">All Statuses</option>
            {[...STATUS_PIPELINE, 'cancelled'].map((s) => (
              <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="fd-spinner-wrap"><div className="spinner-border" /></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="fd-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Placed</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td><span className="fd-order-id">#{o._id?.slice(-8)?.toUpperCase()}</span></td>
                    <td>
                      {o.items?.slice(0, 2).map((item, i) => (
                        <div key={i} style={{ fontSize: 12, color: '#475569' }}>{item.quantity}× {item.title || 'Item'}</div>
                      ))}
                      {o.items?.length > 2 && <span style={{ fontSize: 11, color: '#94a3b8' }}>+{o.items.length - 2} more</span>}
                    </td>
                    <td><strong style={{ color: '#16a34a' }}>₹{o.totalAmount}</strong></td>
                    <td><span className={`fd-badge ${STATUS_BADGE_MAP[o.status]}`}>{o.status?.replace(/_/g, ' ')}</span></td>
                    <td>
                      <div style={{ fontSize: 12, color: '#475569' }}>{dayjs(o.createdAt).format('DD MMM, h:mm A')}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{dayjs(o.createdAt).fromNow()}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <button
                          style={{ padding: '5px 12px', borderRadius: 20, border: '1.5px solid #e2e8f0', background: '#fff', color: '#475569', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                          onClick={() => setDetailView(o)}
                        ><i className="bi bi-eye me-1" />View</button>
                        <StatusPill status={o.status} onClick={() => handleAdvance(o._id, NEXT_IN_PIPELINE[o.status])} loading={updatingOrderId === o._id} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div style={{ padding: '14px 22px', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: '#64748b', fontSize: 13 }}>{total} orders</span>
            <nav>
              <ul className="pagination pagination-sm mb-0">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <li key={p} className={`page-item ${currentPage === p ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => setCurrentPage(p)}>{p}</button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailView && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 20 }} onClick={(e) => { if (e.target === e.currentTarget) setDetailView(null); }}>
          <div style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 560, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ padding: '22px 26px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h5 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, margin: 0 }}>Order Details</h5>
              <button style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }} onClick={() => setDetailView(null)}>
                <i className="bi bi-x" style={{ fontSize: 18 }} />
              </button>
            </div>
            <div style={{ padding: '24px 26px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                {[
                  ['Order ID', <span className="fd-order-id">#{detailView._id}</span>],
                  ['Status', <span className={`fd-badge ${STATUS_BADGE_MAP[detailView.status]}`}>{detailView.status?.replace(/_/g, ' ')}</span>],
                  ['Total', <strong style={{ color: '#16a34a', fontSize: 16 }}>₹{detailView.totalAmount}</strong>],
                  ['Placed At', dayjs(detailView.createdAt).format('DD MMM YYYY, h:mm A')],
                ].map(([label, val]) => (
                  <div key={label} style={{ background: '#f8fafc', borderRadius: 12, padding: '12px 14px' }}>
                    <div style={{ color: '#94a3b8', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 14 }}>{val}</div>
                  </div>
                ))}
              </div>
              {detailView.deliveryAddress && (
                <div style={{ background: '#f8fafc', borderRadius: 12, padding: '12px 14px', marginBottom: 20 }}>
                  <div style={{ color: '#94a3b8', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 }}>Delivery Address</div>
                  <div style={{ fontSize: 14 }}>{detailView.deliveryAddress}</div>
                </div>
              )}

              <h6 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, marginBottom: 12 }}>Ordered Items</h6>
              <div style={{ border: '1px solid #f1f5f9', borderRadius: 12, overflow: 'hidden', marginBottom: 20 }}>
                {detailView.items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px', borderBottom: i < detailView.items.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                    <span style={{ color: '#475569' }}>{item.quantity}× {item.title || 'Item'}</span>
                    <strong>₹{item.price * item.quantity}</strong>
                  </div>
                ))}
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 16px', background: '#f8fafc', fontWeight: 700 }}>
                  <span>Total</span>
                  <span style={{ color: '#16a34a', fontSize: 16 }}>₹{detailView.totalAmount}</span>
                </div>
              </div>

              <h6 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, marginBottom: 12 }}>Order Timeline</h6>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {STATUS_PIPELINE.map((s) => {
                  const currentIdx = STATUS_PIPELINE.indexOf(detailView.status);
                  const stepIdx = STATUS_PIPELINE.indexOf(s);
                  const done = stepIdx < currentIdx;
                  const active = stepIdx === currentIdx;
                  return (
                    <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 24, height: 24, borderRadius: '50%', background: done ? '#16a34a' : active ? '#f59e0b' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        {done && <i className="bi bi-check" style={{ color: '#fff', fontSize: 12 }} />}
                        {active && <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#fff' }} />}
                      </div>
                      <span style={{ fontSize: 13, color: done || active ? '#0f172a' : '#cbd5e1', fontWeight: done || active ? 600 : 400 }}>
                        {s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
