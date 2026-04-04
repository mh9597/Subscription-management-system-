import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const EMPTY = {
  name: '', type: 'percentage', value: '', minPurchase: '', minQuantity: '1',
  startDate: '', endDate: '', limitUsage: '0', appliesTo: 'Both'
};

export default function Discounts() {
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editDiscount, setEditDiscount] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  const load = async () => {
    try {
      const r = await api.get('/discounts');
      setDiscounts(r.data.data);
    } catch { setError('Failed to load discounts'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditDiscount(null); setForm(EMPTY); setError(''); setShowModal(true); };
  const openEdit = (d) => {
    setEditDiscount(d);
    setForm({
      name: d.name, type: d.type, value: d.value,
      minPurchase: d.minPurchase, minQuantity: d.minQuantity,
      startDate: d.startDate.slice(0, 10), endDate: d.endDate.slice(0, 10),
      limitUsage: d.limitUsage, appliesTo: d.appliesTo,
    });
    setError(''); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editDiscount) await api.put(`/discounts/${editDiscount.id}`, form);
      else await api.post('/discounts', form);
      setSuccess(editDiscount ? 'Discount updated!' : 'Discount created!');
      setShowModal(false); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Failed to save discount'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this discount?')) return;
    try { await api.delete(`/discounts/${id}`); load(); setSuccess('Discount deleted!'); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Cannot delete discount'); }
  };

  const isActive = (d) => {
    const now = new Date();
    return new Date(d.startDate) <= now && new Date(d.endDate) >= now;
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
  const fmtDate = (s) => new Date(s).toLocaleDateString('en-IN');

  const active = discounts.filter(isActive);
  const expired = discounts.filter(d => new Date(d.endDate) < new Date());

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">🎁 Discount Management</h1>
            <p className="page-subtitle">Create and manage discount rules. Only Admins can create discounts.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">✅ {success}</div>}

          <div className="stats-grid" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-icon purple">🎁</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{discounts.length}</div>
              <div className="stat-label">Total Discounts</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">✅</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{active.length}</div>
              <div className="stat-label">Active Now</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red">⏰</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{expired.length}</div>
              <div className="stat-label">Expired</div>
            </div>
          </div>

          <div className="toolbar">
            <div />
            {isAdmin && (
              <button className="btn btn-primary" onClick={openCreate}>+ Add Discount</button>
            )}
            {!isAdmin && (
              <span className="badge badge-yellow">👑 Admin access required to create discounts</span>
            )}
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? <div className="loading"><div className="spinner" /> Loading discounts…</div>
                : discounts.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🎁</div>
                    <div className="empty-state-text">No discounts yet</div>
                    <div className="empty-state-sub">{isAdmin ? 'Create your first discount rule.' : 'Contact Admin to create discounts.'}</div>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th><th>Type</th><th>Value</th><th>Min Purchase</th>
                        <th>Applies To</th><th>Valid Period</th><th>Usage</th><th>Status</th>
                        {isAdmin && <th>Actions</th>}
                      </tr>
                    </thead>
                    <tbody>
                      {discounts.map(d => (
                        <tr key={d.id}>
                          <td><span className="fw-700 text-primary">{d.name}</span></td>
                          <td>
                            <span className={`badge ${d.type === 'percentage' ? 'badge-purple' : 'badge-yellow'}`}>
                              {d.type === 'percentage' ? '% Percent' : '₹ Fixed'}
                            </span>
                          </td>
                          <td className="fw-700 text-green">
                            {d.type === 'percentage' ? `${d.value}%` : fmt(d.value)}
                          </td>
                          <td style={{ fontSize: 13 }}>{d.minPurchase > 0 ? fmt(d.minPurchase) : '—'}</td>
                          <td><span className="badge badge-gray">{d.appliesTo}</span></td>
                          <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {fmtDate(d.startDate)} → {fmtDate(d.endDate)}
                          </td>
                          <td style={{ fontSize: 13 }}>
                            {d.limitUsage > 0 ? `${d.usageCount}/${d.limitUsage}` : `${d.usageCount} (unlimited)`}
                          </td>
                          <td>
                            <span className={`badge ${isActive(d) ? 'badge-green' : new Date(d.endDate) < new Date() ? 'badge-red' : 'badge-yellow'}`}>
                              {isActive(d) ? '✅ Active' : new Date(d.endDate) < new Date() ? '❌ Expired' : '⏳ Upcoming'}
                            </span>
                          </td>
                          {isAdmin && (
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(d)}>✏️</button>
                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>🗑</button>
                              </div>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 580, maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <span className="modal-title">{editDiscount ? '✏️ Edit Discount' : '➕ New Discount'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group">
                  <label className="form-label">Discount Name *</label>
                  <input className="form-input" placeholder="e.g. Summer Sale 20%" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Discount Type *</label>
                    <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₹)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Value * {form.type === 'percentage' ? '(%)' : '(₹)'}</label>
                    <input type="number" step="0.01" min="0" max={form.type === 'percentage' ? 100 : undefined} className="form-input" placeholder={form.type === 'percentage' ? '20' : '500'} value={form.value} onChange={e => setForm({ ...form, value: e.target.value })} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Min Purchase (₹)</label>
                    <input type="number" step="0.01" min="0" className="form-input" placeholder="0" value={form.minPurchase} onChange={e => setForm({ ...form, minPurchase: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min Quantity</label>
                    <input type="number" min="1" className="form-input" placeholder="1" value={form.minQuantity} onChange={e => setForm({ ...form, minQuantity: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Start Date *</label>
                    <input type="date" className="form-input" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date *</label>
                    <input type="date" className="form-input" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Usage Limit (0 = unlimited)</label>
                    <input type="number" min="0" className="form-input" placeholder="0" value={form.limitUsage} onChange={e => setForm({ ...form, limitUsage: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Applies To</label>
                    <select className="form-select" value={form.appliesTo} onChange={e => setForm({ ...form, appliesTo: e.target.value })}>
                      <option>Both</option>
                      <option>Products</option>
                      <option>Subscriptions</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editDiscount ? '✅ Update' : '✅ Create Discount'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
