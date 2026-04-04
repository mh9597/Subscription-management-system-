import { NavLink, useNavigate } from 'react-router-dom';

const MAIN_LINKS = [
  { to: '/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/subscriptions', icon: '🔄', label: 'Subscriptions' },
  { to: '/plans', icon: '📋', label: 'Plans' },
  { to: '/invoices', icon: '🧾', label: 'Invoices' },
  { to: '/payments', icon: '💳', label: 'Payments' },
];

const PRODUCT_LINKS = [
  { to: '/products', icon: '📦', label: 'Products' },
  { to: '/quotation-templates', icon: '📝', label: 'Quotation Templates' },
];

const CONFIG_LINKS = [
  { to: '/taxes', icon: '🏷️', label: 'Taxes' },
  { to: '/discounts', icon: '🎁', label: 'Discounts' },
  { to: '/users', icon: '🛡️', label: 'Internal Users' },
];

const ANALYTICS_LINKS = [
  { to: '/customers', icon: '👥', label: 'Customers' },
  { to: '/reports', icon: '📈', label: 'Reports' },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const renderLinks = (links) =>
    links.map((link) => (
      <NavLink
        key={link.to}
        to={link.to}
        className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
      >
        <span className="link-icon">{link.icon}</span>
        {link.label}
      </NavLink>
    ));

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-text">⚡ SubTrack</div>
        <div className="sidebar-logo-sub">SUBSCRIPTION MANAGEMENT</div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Main Menu</div>
        {renderLinks(MAIN_LINKS)}

        <div className="sidebar-section-label" style={{ marginTop: 16 }}>Products & Billing</div>
        {renderLinks(PRODUCT_LINKS)}

        <div className="sidebar-section-label" style={{ marginTop: 16 }}>Configuration</div>
        {renderLinks(CONFIG_LINKS)}

        <div className="sidebar-section-label" style={{ marginTop: 16 }}>Analytics</div>
        {renderLinks(ANALYTICS_LINKS)}
      </nav>

      <div className="sidebar-footer">
        {user.role === 'admin' && (
          <span style={{
            position: 'absolute', left: 16, top: 12,
            fontSize: 10, fontWeight: 700, color: 'var(--yellow)',
            background: 'var(--yellow-glow)', padding: '2px 8px',
            borderRadius: 20, letterSpacing: 0.5,
          }}>👑 ADMIN</span>
        )}
        <div className="sidebar-avatar">{(user.name || 'U')[0].toUpperCase()}</div>
        <div>
          <div className="sidebar-user-name">{user.name || 'User'}</div>
          <div className="sidebar-user-email">{user.email || ''}</div>
        </div>
        <button className="sidebar-logout-btn" onClick={handleLogout} title="Logout">⏻</button>
      </div>
    </aside>
  );
}
