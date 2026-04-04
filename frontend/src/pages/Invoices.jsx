import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { getInvoices } from '../services/invoiceService';

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  const load = async () => {
    try { const r = await getInvoices(); setInvoices(r.data.data); }
    catch { setError('Failed to load invoices'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = filter === 'All' ? invoices : invoices.filter(i => i.status === filter);

  const statusBadge = (s) => {
    const map = { Draft: 'badge-yellow', Paid: 'badge-green' };
    return <span className={`badge ${map[s] || 'badge-gray'}`}>{s}</span>;
  };

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

  const totalRevenue = invoices.filter(i => i.status === 'Paid').reduce((acc, i) => acc + i.totalAmount, 0);
  const draftCount = invoices.filter(i => i.status === 'Draft').length;

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">🧾 Invoices</h1>
            <p className="page-subtitle">Track all invoices. Invoices auto-generate when subscriptions are created.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          {/* Quick stats */}
          <div className="stats-grid" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-icon green">💰</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{fmt(totalRevenue)}</div>
              <div className="stat-label">Collected Revenue</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow">📄</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{draftCount}</div>
              <div className="stat-label">Pending Invoices</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple">🧾</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{invoices.length}</div>
              <div className="stat-label">Total Invoices</div>
            </div>
          </div>

          <div className="toolbar">
            <div style={{ display: 'flex', gap: 8 }}>
              {['All', 'Draft', 'Paid'].map(f => (
                <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
            <span className="text-muted" style={{ fontSize: 13 }}>{filtered.length} invoice{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? <div className="loading"><div className="spinner" /> Loading invoices…</div>
                : filtered.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🧾</div>
                    <div className="empty-state-text">No invoices found</div>
                    <div className="empty-state-sub">Create a subscription to auto-generate an invoice.</div>
                  </div>
                ) : (
                  <table>
                    <thead>
                      <tr><th>Invoice ID</th><th>Customer</th><th>Plan</th><th>Amount</th><th>Status</th><th>Payments</th><th>Created</th></tr>
                    </thead>
                    <tbody>
                      {filtered.map(inv => (
                        <tr key={inv.id}>
                          <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text-muted)' }}>#{inv.id.slice(0, 12)}…</td>
                          <td>
                            <div className="fw-700 text-primary">{inv.subscription?.user?.name || 'N/A'}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{inv.subscription?.user?.email}</div>
                          </td>
                          <td><span className="badge badge-purple">{inv.subscription?.plan?.name || '—'}</span></td>
                          <td>
                            <div className="fw-700 text-green">{fmt(inv.totalAmount)}</div>
                            {inv.lines && inv.lines.length > 0 && (
                              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                                {inv.lines.map(l => `${l.quantity}x ${l.product?.name || 'Item'}`).join(', ')}
                              </div>
                            )}
                          </td>
                          <td>{statusBadge(inv.status)}</td>
                          <td>
                            <span className="badge badge-gray">{inv.payments?.length || 0} payment{(inv.payments?.length || 0) !== 1 ? 's' : ''}</span>
                          </td>
                          <td style={{ fontSize: 13 }}>{new Date(inv.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
