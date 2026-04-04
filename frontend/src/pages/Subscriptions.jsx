import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { getSubscriptions, createSubscription, updateSubscription } from '../services/subscriptionService';
import { getPlans } from '../services/planService';
import { getDashboardStats } from '../services/dashboardService';
import api from '../services/api';

const EMPTY = { userId: '', planId: '', startDate: '', endDate: '', paymentTerms: 'Immediate' };

export default function Subscriptions() {
  const [subs, setSubs] = useState([]);
  const [plans, setPlans] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [lines, setLines] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    try {
      const [subsRes, plansRes, ur, pr] = await Promise.all([
        getSubscriptions(), 
        getPlans(),
        api.get('/dashboard/users'),
        api.get('/products')
      ]);
      setSubs(subsRes.data.data);
      setPlans(plansRes.data.data);
      setUsers(ur.data.data);
      setProducts(pr.data.data);
    } catch { setError('Failed to load data'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleAddLine = () => setLines([...lines, { productId: '', quantity: 1, unitPrice: 0 }]);
  const handleLineChange = (i, field, val) => {
    const copy = [...lines];
    copy[i][field] = val;
    // Auto-fill price if product selected
    if (field === 'productId') {
      const prod = products.find(p => p.id === val);
      if (prod) copy[i].unitPrice = prod.salesPrice;
    }
    setLines(copy);
  };
  const removeLine = (i) => setLines(lines.filter((_, idx) => idx !== i));

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const payload = { ...form, lines: lines.map(L => ({ ...L, quantity: Number(L.quantity), unitPrice: Number(L.unitPrice) })) };
      const res = await createSubscription(payload);
      const { subscription, invoice } = res.data.data;
      setSuccess(`✅ Subscription created! ${invoice ? `Invoice #${invoice.id.slice(0, 8)}… auto-generated` : ''}`);
      setShowModal(false); setForm(EMPTY); setLines([]); load();
      setTimeout(() => setSuccess(''), 6000);
    } catch (err) { setError(err.response?.data?.message || 'Failed to create subscription'); }
    finally { setSaving(false); }
  };

  const advanceStatus = async (sub) => {
    const sequence = ["Draft", "Quotation", "Confirmed", "Active", "Closed"];
    const curIdx = sequence.indexOf(sub.status || "Draft");
    if (curIdx === -1 || curIdx >= sequence.length - 1) return;
    try { await updateSubscription(sub.id, { status: sequence[curIdx + 1] }); load(); }
    catch { setError('Failed to update status'); }
  };

  const statusBadge = (s) => {
    const map = { Draft: 'badge-gray', Quotation: 'badge-yellow', Confirmed: 'badge-purple', Active: 'badge-green', Closed: 'badge-red' };
    return <span className={`badge ${map[s] || 'badge-gray'}`}>{s || 'Draft'}</span>;
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">🔄 Subscriptions</h1>
            <p className="page-subtitle">Manage customer subscriptions, order lines, and status flow.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success" style={{ whiteSpace: 'pre-line' }}>{success}</div>}

          <div className="toolbar">
            <div />
            <button className="btn btn-primary" onClick={() => { setShowModal(true); setError(''); setLines([]); setForm(EMPTY); }}>+ New Subscription</button>
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? <div className="loading"><div className="spinner" /> Loading…</div>
                : subs.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🔄</div>
                    <div className="empty-state-text">No subscriptions yet</div>
                    <div className="empty-state-sub">Create a subscription to get started.</div>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr><th>Sub #</th><th>Customer</th><th>Plan</th><th>Period</th><th>Status</th><th>Lines</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {subs.map(s => (
                        <tr key={s.id}>
                          <td><span className="fw-700" style={{fontFamily: 'monospace'}}>{s.subNumber || s.id.slice(0,8)}</span></td>
                          <td>
                            <div className="fw-700 text-primary">{s.user?.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{s.user?.email}</div>
                          </td>
                          <td><span className="badge badge-purple">{s.plan?.name}</span></td>
                          <td style={{ fontSize: 13 }}>
                            {new Date(s.startDate).toLocaleDateString('en-IN')} → {new Date(s.endDate).toLocaleDateString('en-IN')}
                          </td>
                          <td>{statusBadge(s.status)}</td>
                          <td><span className="badge badge-gray">{s.lines?.length || 0} items</span></td>
                          <td>
                            {s.status !== "Closed" && (
                               <button className="btn btn-secondary btn-sm" onClick={() => advanceStatus(s)}>
                                 Advance Status ➡
                               </button>
                            )}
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
          <div className="modal" style={{ maxWidth: 700 }}>
            <div className="modal-header">
              <span className="modal-title">➕ New Subscription</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Customer</label>
                    <select className="form-select" value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })} required>
                      <option value="">— Select Customer —</option>
                      {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                    </select>
                  </div>
                  <div className="form-group mb-0">
                    <label className="form-label">Plan</label>
                    <select className="form-select" value={form.planId} onChange={e => setForm({ ...form, planId: e.target.value })} required>
                      <option value="">— Select Plan —</option>
                      {plans.map(p => <option key={p.id} value={p.id}>{p.name} — ₹{Number(p.price).toLocaleString('en-IN')}/{p.billingPeriod}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input type="date" className="form-input" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} required />
                  </div>
                  <div className="form-group mb-0">
                    <label className="form-label">End Date</label>
                    <input type="date" className="form-input" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} required />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Payment Terms</label>
                  <select className="form-select" value={form.paymentTerms} onChange={e => setForm({ ...form, paymentTerms: e.target.value })} required>
                    <option value="Immediate">Immediate</option>
                    <option value="Net 15">Net 15</option>
                    <option value="Net 30">Net 30</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginTop: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>Order Lines</label>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddLine}>+ Add Line</button>
                  </div>
                  
                  {lines.map((ln, i) => (
                    <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10, alignItems: 'center', background: 'var(--surface)', padding: 10, borderRadius: 8 }}>
                      <select className="form-select" style={{ flex: 2 }} value={ln.productId} onChange={e => handleLineChange(i, 'productId', e.target.value)} required>
                        <option value="">Select Product...</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <input type="number" min="1" className="form-input" style={{ width: 80 }} placeholder="Qty" value={ln.quantity} onChange={e => handleLineChange(i, 'quantity', e.target.value)} required />
                      <input type="number" step="0.01" className="form-input" style={{ width: 100 }} placeholder="Unit ₹" value={ln.unitPrice} onChange={e => handleLineChange(i, 'unitPrice', e.target.value)} required />
                      <div className="fw-700" style={{ width: 80 }}>₹{ (ln.quantity * ln.unitPrice).toFixed(2) }</div>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => removeLine(i)}>✕</button>
                    </div>
                  ))}
                  {lines.length === 0 && <div className="text-muted" style={{ fontSize: 13, padding: '10px 0' }}>No lines added. If empty, legacy invoice total maps to plan price.</div>}
                </div>

                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  💡 Submission flows Sub through 'Draft' and creates auto 'Draft' Invoice.
                </p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Creating…' : '✅ Create Subscription'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
