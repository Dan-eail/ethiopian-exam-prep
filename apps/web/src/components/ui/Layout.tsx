import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { to: '/exams', label: 'Exams', icon: '📝' },
  { to: '/practice', label: 'Practice', icon: '🎯' },
  { to: '/progress', label: 'Progress', icon: '📊' },
  { to: '/bookmarks', label: 'Bookmarks', icon: '🔖' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand-icon">🎓</span>
          <div>
            <div className="brand-title">EUEE Prep</div>
            <div className="brand-sub">Ethiopia</div>
          </div>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span>{n.icon}</span> {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          {user?.isPremium && <div className="premium-badge">⭐ Premium</div>}
          <div className="user-info">
            <div className="user-avatar">{user?.name[0].toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-stream">{user?.stream || 'Student'}</div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>Sign out</button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}