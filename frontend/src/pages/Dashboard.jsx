import { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { getDashboardStats } from '../services/dashboardService';
import api from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Tooltip, Legend, Filler
);

const CHART_DEFAULTS = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#a0aec0', font: { size: 12 } } } },
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [subStats, setSubStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, monthlyRes, subRes] = await Promise.all([
          getDashboardStats(),
          api.get('/reports/monthly-revenue'),
          api.get('/reports/subscription-stats'),
        ]);
        setStats(statsRes.data.data);
        setMonthly(monthlyRes.data.data);
        setSubStats(subRes.data.data);
      } catch {
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`;

  /* ── Chart Data ─────────────────────────────────────────────── */
  const lineData = {
    labels: monthly.map((m) => m.month),
    datasets: [{
      label: 'Revenue (₹)',
      data: monthly.map((m) => m.revenue),
      borderColor: '#6c63ff',
      backgroundColor: 'rgba(108,99,255,0.15)',
      borderWidth: 2.5,
      pointBackgroundColor: '#6c63ff',
      pointRadius: 5,
      fill: true,
      tension: 0.4,
    }],
  };

  const doughnutData = subStats ? {
    labels: ['Active', 'Inactive'],
    datasets: [{
      data: [subStats.active, subStats.inactive],
      backgroundColor: ['#22c55e', '#64748b'],
      borderColor: ['#1a1d2e', '#1a1d2e'],
      borderWidth: 3,
    }],
  } : null;

  const planBarData = subStats?.byPlan?.length ? {
    labels: subStats.byPlan.map((b) => b.plan),
    datasets: [{
      label: 'Subscriptions',
      data: subStats.byPlan.map((b) => b.count),
      backgroundColor: ['#6c63ff', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4'],
      borderRadius: 6,
    }],
  } : null;

  const lineOpts = {
    ...CHART_DEFAULTS,
    scales: {
      x: { ticks: { color: '#a0aec0' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: {
        ticks: { color: '#a0aec0', callback: (v) => `₹${(v / 1000).toFixed(0)}K` },
        grid: { color: 'rgba(255,255,255,0.05)' },
        beginAtZero: true,
      },
    },
  };

  const barOpts = {
    ...CHART_DEFAULTS,
    scales: {
      x: { ticks: { color: '#a0aec0' }, grid: { display: false } },
      y: { ticks: { color: '#a0aec0', stepSize: 1 }, grid: { color: 'rgba(255,255,255,0.05)' }, beginAtZero: true },
    },
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <div className="page-container fade-in">
          <div className="page-header">
            <h1 className="page-title">📊 Dashboard</h1>
            <p className="page-subtitle">Welcome back! Here's your business overview.</p>
          </div>

          {error && <div className="alert alert-error">⚠️ {error}</div>}

          {/* ── KPI Cards ────────────────────────── */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon green">💰</div>
              {loading ? <div className="loading" style={{ padding: '8px 0' }}><div className="spinner" /></div>
                : <div className="stat-value">{fmt(stats?.totalRevenue)}</div>}
              <div className="stat-label">Total Revenue</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon purple">🔄</div>
              {loading ? <div className="loading" style={{ padding: '8px 0' }}><div className="spinner" /></div>
                : <div className="stat-value">{stats?.activeSubscriptions ?? 0}</div>}
              <div className="stat-label">Active Subscriptions</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red">⚠️</div>
              {loading ? <div className="loading" style={{ padding: '8px 0' }}><div className="spinner" /></div>
                : <div className="stat-value">{stats?.overdueInvoices ?? 0}</div>}
              <div className="stat-label">Overdue Invoices</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon yellow">🧾</div>
              {loading ? <div className="loading" style={{ padding: '8px 0' }}><div className="spinner" /></div>
                : <div className="stat-value">{stats?.totalInvoices ?? 0}</div>}
              <div className="stat-label">Total Invoices</div>
            </div>
          </div>

          {/* ── Charts Row ───────────────────────── */}
          {!loading && (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
              {/* Revenue Line Chart */}
              <div className="card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <span className="card-title">📈 Revenue Trend (Last 6 Months)</span>
                  <span className="badge badge-purple">{fmt(monthly.reduce((s, m) => s + m.revenue, 0))} total</span>
                </div>
                <div style={{ height: 220 }}>
                  <Line data={lineData} options={lineOpts} />
                </div>
              </div>

              {/* Donut Chart */}
              <div className="card" style={{ padding: 24 }}>
                <div style={{ marginBottom: 16 }}>
                  <span className="card-title">🔄 Subscription Status</span>
                </div>
                {doughnutData ? (
                  <>
                    <div style={{ height: 170 }}>
                      <Doughnut data={doughnutData} options={{ ...CHART_DEFAULTS, cutout: '65%' }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginTop: 12 }}>
                      <span className="badge badge-green">✅ {subStats?.active} Active</span>
                      <span className="badge badge-gray">⏸ {subStats?.inactive} Inactive</span>
                    </div>
                  </>
                ) : <div className="empty-state"><div className="empty-state-icon">🔄</div><div className="empty-state-text">No data</div></div>}
              </div>
            </div>
          )}

          {/* ── Bar Chart + Recent Payments ──────── */}
          {!loading && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              {/* Subscriptions by Plan */}
              <div className="card" style={{ padding: 24 }}>
                <div style={{ marginBottom: 16 }}>
                  <span className="card-title">📋 Subscriptions by Plan</span>
                </div>
                {planBarData ? (
                  <div style={{ height: 200 }}>
                    <Bar data={planBarData} options={barOpts} />
                  </div>
                ) : <div className="empty-state"><div className="empty-state-icon">📋</div><div className="empty-state-text">No plan data</div></div>}
              </div>

              {/* Recent Payments */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">💳 Recent Payments</span>
                  <span className="badge badge-purple">{stats?.recentPayments?.length || 0} records</span>
                </div>
                <div className="card-body" style={{ padding: '8px 24px' }}>
                  {!stats?.recentPayments?.length ? (
                    <div className="empty-state">
                      <div className="empty-state-icon">💳</div>
                      <div className="empty-state-text">No payments yet</div>
                      <div className="empty-state-sub">Payments will appear here once recorded.</div>
                    </div>
                  ) : stats.recentPayments.map((p) => (
                    <div className="recent-item" key={p.id}>
                      <div className="recent-item-left">
                        <div className="recent-avatar">
                          {(p.invoice?.subscription?.user?.name || 'U')[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="recent-name">{p.invoice?.subscription?.user?.name || 'Unknown'}</div>
                          <div className="recent-sub">
                            {p.invoice?.subscription?.plan?.name} · {p.method} · {new Date(p.createdAt).toLocaleDateString('en-IN')}
                          </div>
                        </div>
                      </div>
                      <div className="recent-amount">{fmt(p.amount)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Loading skeleton */}
          {loading && (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
              <div className="card" style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="loading"><div className="spinner" /> Loading charts…</div>
              </div>
              <div className="card" style={{ height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="loading"><div className="spinner" /></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
