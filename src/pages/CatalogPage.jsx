import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loadCatalog, createMenuItem, editMenuItem, removeMenuItem } from '../features/catalog/catalogSlice';

const MENU_CATEGORIES = ['Starter', 'Main Course', 'Dessert', 'Beverages', 'Snacks', 'Other'];
const CATEGORY_PALETTE = {
  Starter: '#ea580c', 'Main Course': '#2563eb', Dessert: '#db2777',
  Beverages: '#0891b2', Snacks: '#65a30d', Other: '#64748b',
};

function FdToast({ message, variant = 'success', onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  const colors = variant === 'success' ? { bg: '#f0fdf4', border: '#bbf7d0', text: '#15803d', icon: 'bi-check-circle-fill' }
    : { bg: '#fff1f2', border: '#fecdd3', text: '#be123c', icon: 'bi-exclamation-circle-fill' };
  return (
    <div className="fd-toast-zone">
      <div style={{ background: colors.bg, border: `1px solid ${colors.border}`, borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 10, color: colors.text, fontSize: 14, fontWeight: 500, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', minWidth: 260 }}>
        <i className={`bi ${colors.icon}`} />
        <span style={{ flex: 1 }}>{message}</span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: colors.text, padding: 0 }}><i className="bi bi-x" style={{ fontSize: 18 }} /></button>
      </div>
    </div>
  );
}

export default function CatalogPage() {
  const dispatch = useDispatch();
  const { items: menuItems, loading } = useSelector((s) => s.catalog);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [itemForm, setItemForm] = useState({ title: '', description: '', price: '', category: '', isAvailable: true });
  const [toast, setToast] = useState(null);
  const [removeTargetId, setRemoveTargetId] = useState(null);
  const imageInputRef = useRef(null);

  useEffect(() => { dispatch(loadCatalog()); }, [dispatch]);

  const openCreateModal = () => {
    setEditingItem(null); setImageFile(null); setPreviewUrl(null);
    setItemForm({ title: '', description: '', price: '', category: '', isAvailable: true });
    setModalVisible(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item); setImageFile(null);
    setPreviewUrl(item.image ? `https://zomato-clone-api-5e4m.onrender.com${item.image}` : null);
    setItemForm({ title: item.title, description: item.description || '', price: item.price, category: item.category, isAvailable: item.isAvailable });
    setModalVisible(true);
  };

  const handleRemove = async (id) => {
    const result = await dispatch(removeMenuItem(id));
    setRemoveTargetId(null);
    setToast(result.error ? { msg: 'Failed to remove item', variant: 'danger' } : { msg: 'Item removed from catalog', variant: 'success' });
  };

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) { setToast({ msg: 'Image must be under 5MB', variant: 'danger' }); return; }
    setImageFile(file); setPreviewUrl(URL.createObjectURL(file));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(itemForm).forEach(([k, v]) => { if (v !== undefined && v !== null) fd.append(k, v); });
    if (imageFile) fd.append('image', imageFile);
    const result = editingItem
      ? await dispatch(editMenuItem({ id: editingItem._id, formData: fd }))
      : await dispatch(createMenuItem(fd));
    if (!result.error) {
      setToast({ msg: editingItem ? 'Item updated!' : 'Item added to catalog!', variant: 'success' });
      setModalVisible(false);
    } else {
      setToast({ msg: result.payload, variant: 'danger' });
    }
  };

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = !searchQuery || item.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !activeCategory || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      {toast && <FdToast message={toast.msg} variant={toast.variant} onClose={() => setToast(null)} />}

      <div className="fd-page-header">
        <div>
          <h3 className="fd-page-title">Catalog</h3>
          <p className="fd-page-sub">{menuItems.length} items in your menu</p>
        </div>
        <button className="btn btn-primary" style={{ borderRadius: 12, fontWeight: 600, padding: '10px 20px' }} onClick={openCreateModal}>
          <i className="bi bi-plus-lg me-2" />Add Item
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div className="input-group" style={{ maxWidth: 320 }}>
          <span className="input-group-text"><i className="bi bi-search" /></span>
          <input type="text" className="form-control" placeholder="Search menu items..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            style={{ padding: '8px 16px', borderRadius: 24, border: `1.5px solid ${!activeCategory ? '#16a34a' : '#e2e8f0'}`, background: !activeCategory ? '#f0fdf4' : '#fff', color: !activeCategory ? '#16a34a' : '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
            onClick={() => setActiveCategory('')}
          >All</button>
          {MENU_CATEGORIES.map((cat) => (
            <button
              key={cat}
              style={{ padding: '8px 16px', borderRadius: 24, border: `1.5px solid ${activeCategory === cat ? CATEGORY_PALETTE[cat] : '#e2e8f0'}`, background: activeCategory === cat ? CATEGORY_PALETTE[cat] + '15' : '#fff', color: activeCategory === cat ? CATEGORY_PALETTE[cat] : '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
              onClick={() => setActiveCategory(activeCategory === cat ? '' : cat)}
            >{cat}</button>
          ))}
        </div>
      </div>

      <div className="fd-card">
        {loading ? (
          <div className="fd-spinner-wrap"><div className="spinner-border" /></div>
        ) : filteredItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 20px', color: '#94a3b8' }}>
            <i className="bi bi-egg-fried" style={{ fontSize: 52 }} />
            <p style={{ marginTop: 12, fontSize: 15 }}>No items found</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="fd-table fd-table-full">
              <thead>
                <tr>
                  <th>Photo</th>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <img
                        src={item.image ? `https://zomato-clone-api-5e4m.onrender.com${item.image}` : 'https://placehold.co/48x48/f0fdf4/16a34a?text=🍽'}
                        alt={item.title}
                        style={{ width: 46, height: 46, borderRadius: 10, objectFit: 'cover', border: '1px solid #e2e8f0' }}
                      />
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{item.title}</div>
                      {item.description && (
                        <div style={{ color: '#94a3b8', fontSize: 12, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 2 }}>{item.description}</div>
                      )}
                    </td>
                    <td>
                      <span style={{ background: CATEGORY_PALETTE[item.category] + '18', color: CATEGORY_PALETTE[item.category], fontSize: 11, fontWeight: 700, padding: '4px 11px', borderRadius: 20, letterSpacing: 0.3 }}>
                        {item.category}
                      </span>
                    </td>
                    <td><strong style={{ color: '#16a34a', fontSize: 15 }}>₹{item.price}</strong></td>
                    <td>
                      <span className={`fd-badge ${item.isAvailable ? 'fd-badge-available' : 'fd-badge-unavailable'}`}>
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#2563eb', transition: 'all 0.15s' }} onClick={() => openEditModal(item)} title="Edit">
                          <i className="bi bi-pencil" style={{ fontSize: 13 }} />
                        </button>
                        <button style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #fecdd3', background: '#fff1f2', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#be123c', transition: 'all 0.15s' }} onClick={() => setRemoveTargetId(item._id)} title="Remove">
                          <i className="bi bi-trash" style={{ fontSize: 13 }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Remove confirm */}
      {removeTargetId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999 }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: 32, maxWidth: 360, width: '90%', textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24 }}>⚠️</div>
            <h5 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, marginBottom: 8 }}>Remove this item?</h5>
            <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24 }}>This action cannot be undone. The item will be permanently removed from your catalog.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button style={{ flex: 1, padding: '10px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontWeight: 600, fontFamily: 'DM Sans, sans-serif' }} onClick={() => setRemoveTargetId(null)}>Cancel</button>
              <button style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', background: '#be123c', color: '#fff', cursor: 'pointer', fontWeight: 700, fontFamily: 'DM Sans, sans-serif' }} onClick={() => handleRemove(removeTargetId)}>Remove</button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit modal */}
      {modalVisible && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 20 }} onClick={(e) => { if (e.target === e.currentTarget) setModalVisible(false); }}>
          <div style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ padding: '22px 26px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h5 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, margin: 0 }}>{editingItem ? 'Edit Menu Item' : 'Add Menu Item'}</h5>
              <button style={{ width: 32, height: 32, borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }} onClick={() => setModalVisible(false)}>
                <i className="bi bi-x" style={{ fontSize: 18 }} />
              </button>
            </div>
            <div style={{ padding: '24px 26px' }}>
              {/* Image upload */}
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <input type="file" ref={imageInputRef} style={{ display: 'none' }} accept="image/*" onChange={handleImageSelect} />
                <div className="fd-image-upload" onClick={() => imageInputRef.current.click()}>
                  {previewUrl
                    ? <img src={previewUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <i className="bi bi-camera" style={{ fontSize: 26, color: '#16a34a' }} />}
                </div>
                <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 6 }}>Click to upload food photo</div>
              </div>

              <form onSubmit={handleFormSubmit}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6, color: '#0f172a' }}>Item Name</label>
                  <input type="text" className="form-control" placeholder="e.g. Butter Chicken" value={itemForm.title} onChange={(e) => setItemForm({ ...itemForm, title: e.target.value })} required />
                </div>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6, color: '#0f172a' }}>Description</label>
                  <textarea className="form-control" rows={2} placeholder="Brief description..." value={itemForm.description} onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6, color: '#0f172a' }}>Price (₹)</label>
                    <div className="input-group">
                      <span className="input-group-text" style={{ fontWeight: 700 }}>₹</span>
                      <input type="number" className="form-control" min="0" placeholder="0" value={itemForm.price} onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })} required />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6, color: '#0f172a' }}>Category</label>
                    <select className="form-select" value={itemForm.category} onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })} required>
                      <option value="">Select…</option>
                      {MENU_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 14, background: '#f8fafc', borderRadius: 12, padding: '12px 16px' }}>
                  <label style={{ fontWeight: 600, fontSize: 13, color: '#0f172a', flex: 1 }}>Available for orders</label>
                  <div className="form-check form-switch" style={{ margin: 0 }}>
                    <input className="form-check-input" type="checkbox" role="switch" checked={itemForm.isAvailable} onChange={(e) => setItemForm({ ...itemForm, isAvailable: e.target.checked })} style={{ width: 44, height: 24, cursor: 'pointer' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <button type="button" style={{ padding: '10px 20px', borderRadius: 10, border: '1.5px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontWeight: 600, fontFamily: 'DM Sans, sans-serif', fontSize: 14 }} onClick={() => setModalVisible(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px', borderRadius: 10, fontWeight: 700, fontFamily: 'DM Sans, sans-serif' }}>
                    {editingItem ? 'Save Changes' : 'Add to Catalog'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
