import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const TABS = ['Revenue', 'Subscriptions', 'Customers'];

export default function Reports() {
  const [tab, setTab] = useState('Revenue');
  const [monthly, setMonthly] = useState([]);
  const [subStats, setSubStats] = useState(null);
  const [revSummary, setRevSummary] = useState(null);
  const [topCustomers, setTopCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const load = async (from = '', to = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      const qs = params.toString() ? `?${params}` : '';

      const [m, s, r, t] = await Promise.all([
        api.get('/reports/monthly-revenue'),
        api.get('/reports/subscription-stats'),
        api.get(`/reports/revenue-summary${qs}`),
        api.get('/reports/top-customers'),
      ]);
      setMonthly(m.data.data);
      setSubStats(s.data.data);
      setRevSummary(r.data.data);
      setTopCustomers(t.data.data);
    } catch {
      setError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const fmtK = (n) => n >= 1000 ? `₹${(n / 1000).toFixed(1)}K` : `₹${n}`;

  const barOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#a0aec0' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#a0aec0', callback: fmtK }, grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true },
    },
  };

  const dOpts = {
    responsive: true, maintainAspectRatio: false, cutout: '60%',
    plugins: { legend: { labels: { color: '#a0aec0', font: { size: 12 } } } },
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">📈 Reports</h1>
            <p className="page-subtitle">Analytics and business insights across revenue, subscriptions, and customers.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          {/* Date Filter */}
          <div className="card" style={{ padding: '16px 24px', marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ margin: 0, minWidth: 180 }}>
                <label className="form-label">From Date</label>
                <input type="date" className="form-input" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
              </div>
              <div className="form-group" style={{ margin: 0, minWidth: 180 }}>
                <label className="form-label">To Date</label>
                <input type="date" className="form-input" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-primary" onClick={() => load(dateFrom, dateTo)}>🔍 Apply</button>
                <button className="btn btn-secondary" onClick={() => { setDateFrom(''); setDateTo(''); load(); }}>✕ Clear</button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {TABS.map((t) => (
              <button key={t} className={`btn btn-sm ${tab === t ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setTab(t)}>
                {t === 'Revenue' && '💰 '}{t === 'Subscriptions' && '🔄 '}{t === 'Customers' && '👥 '}{t}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="card" style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="loading"><div className="spinner" /> Loading report…</div>
            </div>
          ) : (
            <>
              {/* ── Revenue Tab ─────────────────────────── */}
              {tab === 'Revenue' && (
                <>
                  <div className="stats-grid" style={{ marginBottom: 20 }}>
                    <div className="stat-card">
                      <div className="stat-icon green">💰</div>
                      <div className="stat-value" style={{ fontSize: 22 }}>{fmt(revSummary?.totalRevenue)}</div>
                      <div className="stat-label">Total Collected</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon purple">💳</div>
                      <div className="stat-value" style={{ fontSize: 22 }}>{revSummary?.payments?.length || 0}</div>
                      <div className="stat-label">Total Payments</div>
                    </div>
                    {Object.entries(revSummary?.byMethod || {}).map(([method, amt]) => (
                      <div className="stat-card" key={method}>
                        <div className="stat-icon yellow">🏦</div>
                        <div className="stat-value" style={{ fontSize: 22 }}>{fmt(amt)}</div>
                        <div className="stat-label">{method}</div>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
                    <div className="card" style={{ padding: 24 }}>
                      <div style={{ marginBottom: 16 }}>
                        <span className="card-title">📊 Monthly Revenue</span>
                      </div>
                      <div style={{ height: 240 }}>
                        <Bar
                          data={{
                            labels: monthly.map((m) => m.month),
                            datasets: [{
                              label: 'Revenue',
                              data: monthly.map((m) => m.revenue),
                              backgroundColor: 'rgba(108,99,255,0.7)',
                              borderRadius: 6,
                            }],
                          }}
                          options={barOpts}
                        />
                      </div>
                    </div>
                    <div className="card" style={{ padding: 24 }}>
                      <div style={{ marginBottom: 16 }}>
                        <span className="card-title">🏦 by Payment Method</span>
                      </div>
                      {Object.keys(revSummary?.byMethod || {}).length > 0 ? (
                        <div style={{ height: 220 }}>
                          <Doughnut
                            data={{
                              labels: Object.keys(revSummary.byMethod),
                              datasets: [{
                                data: Object.values(revSummary.byMethod),
                                backgroundColor: ['#6c63ff', '#22c55e', '#f59e0b', '#ef4444'],
                                borderColor: '#1a1d2e',
                                borderWidth: 3,
                              }],
                            }}
                            options={dOpts}
                          />
                        </div>
                      ) : (
                        <div className="empty-state">
                          <div className="empty-state-icon">🏦</div>
                          <div className="empty-state-text">No payment data</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Payment Table */}
                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">📋 Payment History</span>
                      <span className="badge badge-purple">{revSummary?.payments?.length || 0} records</span>
                    </div>
                    <div className="table-wrap">
                      {!revSummary?.payments?.length ? (
                        <div className="empty-state">
                          <div className="empty-state-icon">💳</div>
                          <div className="empty-state-text">No payments in selected range</div>
                        </div>
                      ) : (
                        <table>
                          <thead>
                            <tr><th>Customer</th><th>Plan</th><th>Method</th><th>Amount</th><th>Date</th></tr>
                          </thead>
                          <tbody>
                            {revSummary.payments.map((p) => (
                              <tr key={p.id}>
                                <td>
                                  <div className="fw-700 text-primary">{p.invoice?.subscription?.user?.name || '—'}</div>
                                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.invoice?.subscription?.user?.email}</div>
                                </td>
                                <td><span className="badge badge-purple">{p.invoice?.subscription?.plan?.name || '—'}</span></td>
                                <td><span className="badge badge-gray">{p.method}</span></td>
                                <td className="fw-700 text-green">{fmt(p.amount)}</td>
                                <td style={{ fontSize: 13 }}>{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* ── Subscriptions Tab ───────────────────── */}
              {tab === 'Subscriptions' && (
                <>
                  <div className="stats-grid" style={{ marginBottom: 20 }}>
                    <div className="stat-card"><div className="stat-icon green">✅</div><div className="stat-value" style={{ fontSize: 24 }}>{subStats?.active || 0}</div><div className="stat-label">Active</div></div>
                    <div className="stat-card"><div className="stat-icon gray">⏸</div><div className="stat-value" style={{ fontSize: 24 }}>{subStats?.inactive || 0}</div><div className="stat-label">Inactive</div></div>
                    <div className="stat-card"><div className="stat-icon purple">🔢</div><div className="stat-value" style={{ fontSize: 24 }}>{subStats?.total || 0}</div><div className="stat-label">Total</div></div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                    <div className="card" style={{ padding: 24 }}>
                      <div style={{ marginBottom: 16 }}><span className="card-title">📋 By Plan</span></div>
                      {subStats?.byPlan?.length ? (
                        <div style={{ height: 240 }}>
                          <Bar
                            data={{
                              labels: subStats.byPlan.map((b) => b.plan),
                              datasets: [{ label: 'Subscriptions', data: subStats.byPlan.map((b) => b.count), backgroundColor: ['#6c63ff', '#22c55e', '#f59e0b'], borderRadius: 6 }],
                            }}
                            options={{ ...barOpts, scales: { ...barOpts.scales, y: { ...barOpts.scales.y, ticks: { color: '#a0aec0', stepSize: 1 }, callback: undefined } } }}
                          />
                        </div>
                      ) : <div className="empty-state"><div className="empty-state-icon">📋</div><div className="empty-state-text">No data</div></div>}
                    </div>
                    <div className="card" style={{ padding: 24 }}>
                      <div style={{ marginBottom: 16 }}><span className="card-title">🔄 Status Distribution</span></div>
                      {subStats?.total > 0 ? (
                        <div style={{ height: 240 }}>
                          <Doughnut
                            data={{
                              labels: ['Active', 'Inactive'],
                              datasets: [{ data: [subStats.active, subStats.inactive], backgroundColor: ['#22c55e', '#64748b'], borderColor: '#1a1d2e', borderWidth: 3 }],
                            }}
                            options={dOpts}
                          />
                        </div>
                      ) : <div className="empty-state"><div className="empty-state-icon">🔄</div><div className="empty-state-text">No data</div></div>}
                    </div>
                  </div>
                </>
              )}

              {/* ── Customers Tab ───────────────────────── */}
              {tab === 'Customers' && (
                <>
                  <div className="stats-grid" style={{ marginBottom: 20 }}>
                    <div className="stat-card"><div className="stat-icon purple">👥</div><div className="stat-value" style={{ fontSize: 24 }}>{topCustomers.length}</div><div className="stat-label">Paying Customers</div></div>
                    <div className="stat-card"><div className="stat-icon green">💰</div><div className="stat-value" style={{ fontSize: 20 }}>{fmt(topCustomers.reduce((s, c) => s + c.total, 0))}</div><div className="stat-label">Total Revenue</div></div>
                    <div className="stat-card"><div className="stat-icon yellow">💳</div><div className="stat-value" style={{ fontSize: 24 }}>{topCustomers.reduce((s, c) => s + c.count, 0)}</div><div className="stat-label">Total Payments</div></div>
                  </div>
                  <div className="card">
                    <div className="card-header">
                      <span className="card-title">🏆 Top Customers by Revenue</span>
                    </div>
                    <div className="table-wrap">
                      {!topCustomers.length ? (
                        <div className="empty-state">
                          <div className="empty-state-icon">👥</div>
                          <div className="empty-state-text">No data yet</div>
                        </div>
                      ) : (
                        <table>
                          <thead>
                            <tr><th>#</th><th>Customer</th><th>Payments</th><th>Total Revenue</th><th>Avg/Payment</th></tr>
                          </thead>
                          <tbody>
                            {topCustomers.map((c, i) => (
                              <tr key={c.id}>
                                <td>
                                  <span className={`badge ${i === 0 ? 'badge-yellow' : i === 1 ? 'badge-gray' : 'badge-purple'}`}>
                                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                                  </span>
                                </td>
                                <td>
                                  <div className="fw-700 text-primary">{c.name}</div>
                                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.email}</div>
                                </td>
                                <td><span className="badge badge-gray">{c.count} payment{c.count !== 1 ? 's' : ''}</span></td>
                                <td className="fw-700 text-green">{fmt(c.total)}</td>
                                <td style={{ fontSize: 13 }}>{fmt(c.count > 0 ? c.total / c.count : 0)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
