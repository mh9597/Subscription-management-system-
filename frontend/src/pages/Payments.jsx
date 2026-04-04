import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { getPayments, createPayment } from '../services/paymentService';
import { getInvoices } from '../services/invoiceService';

const EMPTY = { invoiceId: '', amount: '', method: 'UPI' };

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = async () => {
    try {
      const [paymentsRes, invoicesRes] = await Promise.all([getPayments(), getInvoices()]);
      setPayments(paymentsRes.data.data);
      // Only show Draft invoices in the dropdown
      setInvoices(invoicesRes.data.data.filter(i => i.status === 'Draft'));
    } catch { setError('Failed to load data'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleInvoiceSelect = (e) => {
    const id = e.target.value;
    const inv = invoices.find(i => i.id === id);
    setForm({ ...form, invoiceId: id, amount: inv ? inv.totalAmount : '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await createPayment(form);
      setSuccess('✅ Payment recorded! Invoice status updated to Paid.');
      setShowModal(false); setForm(EMPTY); load();
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) { setError(err.response?.data?.message || 'Payment failed'); }
    finally { setSaving(false); }
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const totalCollected = payments.reduce((acc, p) => acc + p.amount, 0);

  const methodBadge = (m) => {
    const map = { UPI: 'badge-purple', card: 'badge-green', cash: 'badge-yellow', netbanking: 'badge-gray' };
    return <span className={`badge ${map[m] || 'badge-gray'}`}>{m}</span>;
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">💳 Payments</h1>
            <p className="page-subtitle">Record payments against invoices. Invoice status flips Draft → Paid.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          {/* Stats bar */}
          <div className="stats-grid" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-icon green">💰</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{fmt(totalCollected)}</div>
              <div className="stat-label">Total Collected</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow">📄</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{invoices.length}</div>
              <div className="stat-label">Pending Invoices</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple">💳</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{payments.length}</div>
              <div className="stat-label">Total Payments</div>
            </div>
          </div>

          <div className="toolbar">
            <div />
            <button className="btn btn-primary" onClick={() => { setShowModal(true); setError(''); setForm(EMPTY); }}>
              + Record Payment
            </button>
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? <div className="loading"><div className="spinner" /> Loading payments…</div>
                : payments.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">💳</div>
                    <div className="empty-state-text">No payments yet</div>
                    <div className="empty-state-sub">Record a payment against a Draft invoice.</div>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr><th>Customer</th><th>Plan</th><th>Amount</th><th>Method</th><th>Invoice Status</th><th>Date</th></tr>
                    </thead>
                    <tbody>
                      {payments.map(p => (
                        <tr key={p.id}>
                          <td>
                            <div className="fw-700 text-primary">{p.invoice?.subscription?.user?.name || '—'}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.invoice?.subscription?.user?.email}</div>
                          </td>
                          <td><span className="badge badge-purple">{p.invoice?.subscription?.plan?.name || '—'}</span></td>
                          <td className="fw-700 text-green">{fmt(p.amount)}</td>
                          <td>{methodBadge(p.method)}</td>
                          <td><span className="badge badge-green">{p.invoice?.status}</span></td>
                          <td style={{ fontSize: 13 }}>{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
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
              <span className="modal-title">💳 Record Payment</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group">
                  <label className="form-label">Select Draft Invoice</label>
                  <select className="form-select" value={form.invoiceId} onChange={handleInvoiceSelect} required>
                    <option value="">— Select Invoice —</option>
                    {invoices.map(inv => (
                      <option key={inv.id} value={inv.id}>
                        {inv.subscription?.user?.name} · {inv.subscription?.plan?.name} · ₹{Number(inv.totalAmount).toLocaleString('en-IN')}
                      </option>
                    ))}
                  </select>
                  {invoices.length === 0 && (
                    <p style={{ fontSize: 12, color: 'var(--yellow)', marginTop: 6 }}>⚠️ No pending invoices. All invoices are Paid or none exist.</p>
                  )}
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Amount (₹)</label>
                    <input type="number" step="0.01" className="form-input" placeholder="Auto-filled" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required />
                  </div>
                  <div className="form-group mb-0">
                    <label className="form-label">Payment Method</label>
                    <select className="form-select" value={form.method} onChange={e => setForm({ ...form, method: e.target.value })}>
                      <option>UPI</option><option>card</option><option>netbanking</option><option>cash</option>
                    </select>
                  </div>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                  💡 Recording payment will atomically set invoice status to <strong style={{ color: 'var(--green)' }}>Paid</strong>.
                </p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Processing…' : '✅ Record Payment'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
