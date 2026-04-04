import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const EMPTY = { name: '', percentage: '', type: 'GST', isActive: true };
const TAX_TYPES = ['GST', 'VAT', 'IGST', 'CGST', 'SGST', 'Service Tax', 'Other'];

export default function Taxes() {
  const [taxes, setTaxes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTax, setEditTax] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';

  const load = async () => {
    try {
      const r = await api.get('/taxes');
      setTaxes(r.data.data);
    } catch { setError('Failed to load taxes'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditTax(null); setForm(EMPTY); setError(''); setShowModal(true); };
  const openEdit = (t) => { setEditTax(t); setForm({ name: t.name, percentage: t.percentage, type: t.type, isActive: t.isActive }); setError(''); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editTax) await api.put(`/taxes/${editTax.id}`, form);
      else await api.post('/taxes', form);
      setSuccess(editTax ? 'Tax updated!' : 'Tax created!');
      setShowModal(false); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Failed to save tax'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this tax rule?')) return;
    try { await api.delete(`/taxes/${id}`); load(); setSuccess('Tax deleted!'); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Cannot delete tax'); }
  };

  const handleToggle = async (id) => {
    try { await api.patch(`/taxes/${id}/toggle`); load(); }
    catch { setError('Failed to toggle tax'); }
  };

  const activeTaxes = taxes.filter(t => t.isActive);
  const totalTaxRate = activeTaxes.reduce((s, t) => s + t.percentage, 0);

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">🏷️ Tax Management</h1>
            <p className="page-subtitle">Configure tax rules applied on invoice lines. Only Admins can create/edit.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">✅ {success}</div>}

          <div className="stats-grid" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-icon purple">🏷️</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{taxes.length}</div>
              <div className="stat-label">Total Tax Rules</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">✅</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{activeTaxes.length}</div>
              <div className="stat-label">Active Rules</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow">%</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{totalTaxRate.toFixed(1)}%</div>
              <div className="stat-label">Combined Active Rate</div>
            </div>
          </div>

          <div className="toolbar">
            <div />
            {isAdmin && (
              <button className="btn btn-primary" onClick={openCreate}>+ Add Tax Rule</button>
            )}
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? <div className="loading"><div className="spinner" /> Loading taxes…</div>
                : taxes.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🏷️</div>
                    <div className="empty-state-text">No tax rules yet</div>
                    <div className="empty-state-sub">{isAdmin ? 'Add a tax rule to apply on invoices.' : 'Tax rules will appear here.'}</div>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr><th>Name</th><th>Type</th><th>Rate</th><th>Status</th><th>Applied on Invoice</th>{isAdmin && <th>Actions</th>}</tr>
                    </thead>
                    <tbody>
                      {taxes.map(t => (
                        <tr key={t.id}>
                          <td><span className="fw-700 text-primary">{t.name}</span></td>
                          <td><span className="badge badge-purple">{t.type}</span></td>
                          <td><span className="fw-700 text-green">{t.percentage}%</span></td>
                          <td>
                            <span className={`badge ${t.isActive ? 'badge-green' : 'badge-gray'}`}>
                              {t.isActive ? '✅ Active' : '⏸ Inactive'}
                            </span>
                          </td>
                          <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                            {t.isActive ? `Adds ${t.percentage}% to invoice total` : 'Not applied'}
                          </td>
                          {isAdmin && (
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(t)}>✏️</button>
                                <button className={`btn btn-sm ${t.isActive ? 'btn-danger' : 'btn-success'}`} onClick={() => handleToggle(t.id)}>
                                  {t.isActive ? '⏸ Disable' : '▶ Enable'}
                                </button>
                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}>🗑</button>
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

          {taxes.length > 0 && (
            <div className="card" style={{ marginTop: 20, padding: 20 }}>
              <div className="card-title" style={{ marginBottom: 12 }}>💡 Tax Calculation Preview</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                {[1000, 5000, 10000, 50000].map(base => (
                  <div key={base} style={{ background: 'var(--bg-surface)', borderRadius: 8, padding: 16 }}>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Base: ₹{base.toLocaleString('en-IN')}</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)' }}>
                      ₹{(base * (1 + totalTaxRate / 100)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--green)' }}>+₹{(base * totalTaxRate / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 })} tax</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">{editTax ? '✏️ Edit Tax' : '➕ New Tax Rule'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Tax Name *</label>
                    <input className="form-input" placeholder="e.g. GST 18%" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tax Type</label>
                    <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                      {TAX_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Rate (%)*</label>
                    <input type="number" step="0.01" min="0" max="100" className="form-input" placeholder="18" value={form.percentage} onChange={e => setForm({ ...form, percentage: e.target.value })} required />
                  </div>
                  <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 2 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: 'var(--text-secondary)', fontSize: 14, fontWeight: 600 }}>
                      <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} style={{ width: 18, height: 18, accentColor: 'var(--accent)' }} />
                      Active (apply to invoices)
                    </label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editTax ? '✅ Update Tax' : '✅ Create Tax'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
