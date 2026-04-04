import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const EMPTY_TEMPLATE = { name: '', validityDays: '30', planId: '' };
const EMPTY_LINE = { planId: '', description: '', quantity: '1', unitPrice: '' };

export default function QuotationTemplates() {
  const [templates, setTemplates] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTemplate, setEditTemplate] = useState(null);
  const [form, setForm] = useState(EMPTY_TEMPLATE);
  const [lines, setLines] = useState([]);
  const [lineForm, setLineForm] = useState(EMPTY_LINE);
  const [saving, setSaving] = useState(false);
  const [viewTemplate, setViewTemplate] = useState(null);

  const load = async () => {
    try {
      const [tmplRes, planRes] = await Promise.all([api.get('/quotation-templates'), api.get('/plans')]);
      setTemplates(tmplRes.data.data);
      setPlans(planRes.data.data);
    } catch { setError('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditTemplate(null); setForm(EMPTY_TEMPLATE); setLines([]); setLineForm(EMPTY_LINE); setError(''); setShowModal(true);
  };

  const openEdit = (t) => {
    setEditTemplate(t);
    setForm({ name: t.name, validityDays: t.validityDays, planId: t.planId || '' });
    setLines(t.lines || []);
    setLineForm(EMPTY_LINE);
    setError(''); setShowModal(true);
  };

  const addLine = () => {
    if (!lineForm.description || !lineForm.unitPrice) return;
    setLines(prev => [...prev, { ...lineForm, id: `_new_${Date.now()}` }]);
    setLineForm(EMPTY_LINE);
  };

  const removeLine = (idx) => setLines(prev => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const newLines = lines.filter(l => l.id?.startsWith('_new_'));
      const payload = { ...form, planId: form.planId || null, lines: newLines.map(l => ({ planId: l.planId || null, description: l.description, quantity: l.quantity, unitPrice: l.unitPrice })) };
      if (editTemplate) await api.put(`/quotation-templates/${editTemplate.id}`, { ...form, planId: form.planId || null });
      else await api.post('/quotation-templates', payload);
      setSuccess(editTemplate ? 'Template updated!' : 'Template created!');
      setShowModal(false); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Failed to save template'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this template?')) return;
    try { await api.delete(`/quotation-templates/${id}`); load(); setSuccess('Template deleted!'); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Cannot delete template'); }
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">📝 Quotation Templates</h1>
            <p className="page-subtitle">Predefined templates to speed up subscription creation.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">✅ {success}</div>}

          <div className="stats-grid" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-icon purple">📝</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{templates.length}</div>
              <div className="stat-label">Total Templates</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">🔗</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{templates.filter(t => t.planId).length}</div>
              <div className="stat-label">Linked to Plans</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow">📋</div>
              <div className="stat-value" style={{ fontSize: 28 }}>{templates.reduce((s, t) => s + (t.lines?.length || 0), 0)}</div>
              <div className="stat-label">Total Line Items</div>
            </div>
          </div>

          <div className="toolbar">
            <div />
            <button className="btn btn-primary" onClick={openCreate}>+ New Template</button>
          </div>

          {loading ? <div className="loading"><div className="spinner" /> Loading templates…</div>
            : templates.length === 0 ? (
              <div className="card">
                <div className="empty-state">
                  <div className="empty-state-icon">📝</div>
                  <div className="empty-state-text">No templates yet</div>
                  <div className="empty-state-sub">Create your first quotation template to speed up billing.</div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 }}>
                {templates.map(t => (
                  <div key={t.id} className="card" style={{ padding: 24, transition: 'all 0.2s', cursor: 'pointer' }} onClick={() => setViewTemplate(viewTemplate?.id === t.id ? null : t)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                      <div>
                        <div className="fw-700 text-primary" style={{ fontSize: 16 }}>{t.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                          Valid {t.validityDays} days · {t.lines?.length || 0} line item{(t.lines?.length || 0) !== 1 ? 's' : ''}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm" onClick={e => { e.stopPropagation(); openEdit(t); }}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={e => { e.stopPropagation(); handleDelete(t.id); }}>🗑</button>
                      </div>
                    </div>

                    {t.plan && (
                      <div style={{ marginBottom: 12 }}>
                        <span className="badge badge-purple">📋 {t.plan.name}</span>
                        <span className="text-muted" style={{ fontSize: 12, marginLeft: 8 }}>₹{Number(t.plan.price).toLocaleString('en-IN')}/{t.plan.billingPeriod}</span>
                      </div>
                    )}

                    {viewTemplate?.id === t.id && t.lines?.length > 0 && (
                      <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 12, marginTop: 4 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8 }}>LINE ITEMS</div>
                        {t.lines.map((l, i) => (
                          <div key={l.id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < t.lines.length - 1 ? '1px solid var(--border-subtle)' : 'none' }}>
                            <div>
                              <div style={{ fontSize: 13, color: 'var(--text-primary)', fontWeight: 600 }}>{l.description}</div>
                              {l.plan && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Plan: {l.plan.name}</div>}
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div className="text-green fw-700" style={{ fontSize: 13 }}>{fmt(l.unitPrice)}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>×{l.quantity}</div>
                            </div>
                          </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, fontWeight: 700 }}>
                          <span style={{ color: 'var(--text-secondary)' }}>Total</span>
                          <span className="text-green">{fmt(t.lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0))}</span>
                        </div>
                      </div>
                    )}

                    {!viewTemplate || viewTemplate?.id !== t.id ? (
                      <div style={{ fontSize: 12, color: 'var(--accent-light)', marginTop: 8 }}>👁 Click to view line items</div>
                    ) : (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>▲ Click to collapse</div>
                    )}
                  </div>
                ))}
              </div>
            )}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal" style={{ maxWidth: 620, maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <span className="modal-title">{editTemplate ? '✏️ Edit Template' : '➕ New Quotation Template'}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group">
                  <label className="form-label">Template Name *</label>
                  <input className="form-input" placeholder="e.g. Enterprise Onboarding" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Validity (days)</label>
                    <input type="number" min="1" className="form-input" value={form.validityDays} onChange={e => setForm({ ...form, validityDays: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Recurring Plan</label>
                    <select className="form-select" value={form.planId} onChange={e => setForm({ ...form, planId: e.target.value })}>
                      <option value="">— None —</option>
                      {plans.map(p => <option key={p.id} value={p.id}>{p.name} — ₹{Number(p.price).toLocaleString('en-IN')}/{p.billingPeriod}</option>)}
                    </select>
                  </div>
                </div>

                {/* Product lines */}
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 16, marginTop: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 12, color: 'var(--text-primary)' }}>📋 Product Lines</div>
                  {lines.length > 0 && (
                    <table style={{ marginBottom: 12 }}>
                      <thead><tr><th>Description</th><th>Plan</th><th>Qty</th><th>Unit Price</th><th></th></tr></thead>
                      <tbody>
                        {lines.map((l, i) => (
                          <tr key={l.id || i}>
                            <td style={{ fontSize: 13 }}>{l.description}</td>
                            <td style={{ fontSize: 12 }}>{plans.find(p => p.id === l.planId)?.name || '—'}</td>
                            <td style={{ fontSize: 13 }}>{l.quantity}</td>
                            <td className="text-green fw-700" style={{ fontSize: 13 }}>₹{Number(l.unitPrice).toLocaleString('en-IN')}</td>
                            <td>
                              {(l.id?.startsWith('_new_') || !editTemplate) && (
                                <button type="button" className="btn btn-danger btn-sm" onClick={() => removeLine(i)}>✕</button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div className="form-group mb-0" style={{ flex: 2 }}>
                      <label className="form-label">Description</label>
                      <input className="form-input" placeholder="e.g. Pro subscription" value={lineForm.description} onChange={e => setLineForm({ ...lineForm, description: e.target.value })} />
                    </div>
                    <div className="form-group mb-0" style={{ flex: 1 }}>
                      <label className="form-label">Plan</label>
                      <select className="form-select" value={lineForm.planId} onChange={e => setLineForm({ ...lineForm, planId: e.target.value })}>
                        <option value="">None</option>
                        {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                    </div>
                    <div className="form-group mb-0" style={{ flex: 0.5 }}>
                      <label className="form-label">Qty</label>
                      <input type="number" min="1" className="form-input" value={lineForm.quantity} onChange={e => setLineForm({ ...lineForm, quantity: e.target.value })} />
                    </div>
                    <div className="form-group mb-0" style={{ flex: 1 }}>
                      <label className="form-label">Unit Price (₹)</label>
                      <input type="number" step="0.01" className="form-input" placeholder="999" value={lineForm.unitPrice} onChange={e => setLineForm({ ...lineForm, unitPrice: e.target.value })} />
                    </div>
                    <button type="button" className="btn btn-secondary btn-sm" style={{ marginBottom: 18 }} onClick={addLine}>+ Add</button>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editTemplate ? '✅ Update' : '✅ Create Template'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
