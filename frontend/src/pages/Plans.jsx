import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { getPlans, createPlan, deletePlan } from '../services/planService';

const EMPTY = { name: '', price: '', billingPeriod: 'Monthly', startDate: '', endDate: '', features: '' };

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    try { const r = await getPlans(); setPlans(r.data.data); }
    catch { setError('Failed to load plans'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await createPlan(form);
      setSuccess('Plan created!'); setShowModal(false); setForm(EMPTY); load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Failed to create plan'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this plan?')) return;
    try { await deletePlan(id); load(); setSuccess('Plan deleted!'); setTimeout(() => setSuccess(''), 3000); }
    catch { setError('Cannot delete plan with active subscriptions'); }
  };

  const fmt = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">📋 Plans</h1>
            <p className="page-subtitle">Manage your subscription plans and pricing.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">✅ {success}</div>}

          <div className="toolbar">
            <div />
            <button className="btn btn-primary" onClick={() => { setShowModal(true); setError(''); }}>
              + Add Plan
            </button>
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? <div className="loading"><div className="spinner" /> Loading plans…</div> :
                plans.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📋</div>
                    <div className="empty-state-text">No plans yet</div>
                    <div className="empty-state-sub">Create your first subscription plan.</div>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr>
                        <th>Plan Name</th><th>Price</th><th>Billing</th><th>Features</th><th>Valid Until</th><th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plans.map(p => (
                        <tr key={p.id}>
                          <td><span className="fw-700 text-primary">{p.name}</span></td>
                          <td><span className="text-green fw-700">{fmt(p.price)}</span><span className="text-muted" style={{ fontSize: 12 }}>/mo</span></td>
                          <td><span className="badge badge-purple">{p.billingPeriod}</span></td>
                          <td style={{ maxWidth: 200, fontSize: 13 }}>{p.features || '—'}</td>
                          <td style={{ fontSize: 13 }}>{new Date(p.endDate).toLocaleDateString('en-IN')}</td>
                          <td>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>🗑 Delete</button>
                          </td>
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
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">➕ New Plan</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group">
                  <label className="form-label">Plan Name</label>
                  <input className="form-input" placeholder="e.g. Pro" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Price (₹)</label>
                    <input type="number" className="form-input" placeholder="1999" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Billing Period</label>
                    <select className="form-select" value={form.billingPeriod} onChange={e => setForm({ ...form, billingPeriod: e.target.value })}>
                      <option>Monthly</option><option>Quarterly</option><option>Yearly</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input type="date" className="form-input" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input type="date" className="form-input" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group mb-0">
                  <label className="form-label">Features</label>
                  <input className="form-input" placeholder="e.g. 25 users, 100GB storage" value={form.features} onChange={e => setForm({ ...form, features: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : '✅ Create Plan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
