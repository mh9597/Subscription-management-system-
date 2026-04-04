import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      const r = await api.get('/customers');
      setCustomers(r.data.data);
    } catch {
      setError('Failed to load customers');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = customers.reduce((s, c) => s + c.totalPaid, 0);
  const totalActive = customers.reduce((s, c) => s + c.activeSubscriptions, 0);

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">👥 Customers</h1>
            <p className="page-subtitle">Manage your customers and view their subscription history.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          {/* Stats */}
          <div className="stats-grid" style={{ marginBottom: 20 }}>
            <div className="stat-card">
              <div className="stat-icon purple">👥</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{customers.length}</div>
              <div className="stat-label">Total Customers</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">🔄</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{totalActive}</div>
              <div className="stat-label">Active Subscriptions</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow">💰</div>
              <div className="stat-value" style={{ fontSize: 24 }}>{fmt(totalRevenue)}</div>
              <div className="stat-label">Total Revenue</div>
            </div>
          </div>

          {/* Search */}
          <div className="toolbar">
            <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
              <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 16 }}>🔍</span>
              <input
                className="form-input"
                style={{ paddingLeft: 38 }}
                placeholder="Search by name or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <span className="text-muted" style={{ fontSize: 13 }}>{filtered.length} customer{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          <div className="card">
            <div className="table-wrap">
              {loading ? (
                <div className="loading"><div className="spinner" /> Loading customers…</div>
              ) : filtered.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">👥</div>
                  <div className="empty-state-text">{search ? 'No customers match your search' : 'No customers yet'}</div>
                  <div className="empty-state-sub">{search ? 'Try a different search term.' : 'Customers appear here after they register.'}</div>
                </div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Role</th>
                      <th>Subscriptions</th>
                      <th>Active</th>
                      <th>Total Paid</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((c) => (
                      <tr key={c.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 36, height: 36, borderRadius: '50%',
                              background: 'linear-gradient(135deg, #6c63ff, #22c55e)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontWeight: 700, fontSize: 14, color: '#fff', flexShrink: 0,
                            }}>
                              {(c.name || 'U')[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="fw-700 text-primary">{c.name}</div>
                              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${c.role === 'admin' ? 'badge-red' : 'badge-purple'}`}>
                            {c.role === 'admin' ? '👑 Admin' : '👤 User'}
                          </span>
                        </td>
                        <td>
                          <span className="badge badge-gray">{c.totalSubscriptions} total</span>
                        </td>
                        <td>
                          {c.activeSubscriptions > 0
                            ? <span className="badge badge-green">✅ {c.activeSubscriptions} active</span>
                            : <span className="badge badge-gray">None</span>}
                        </td>
                        <td className="fw-700 text-green">{fmt(c.totalPaid)}</td>
                        <td style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                          {new Date(c.createdAt).toLocaleDateString('en-IN')}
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
    </div>
  );
}
