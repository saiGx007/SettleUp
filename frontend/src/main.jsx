import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Sparkles, WalletCards } from 'lucide-react';
import { AuthProvider, useAuth } from './auth';
import { ThemeProvider, ThemeToggle } from './theme';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Group from './pages/Group';
import './styles.css';

function Shell() {
  const { user, ready, logout } = useAuth();
  const nav = useNavigate();
  if (!ready) return <div className="center muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="logo"><WalletCards size={20} /></span>
          <span>settle<span className="brand-light">up</span></span>
        </Link>
        <p className="sidebar-label">Workspace</p>
        <nav className="side-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={18} /> Overview
          </NavLink>
        </nav>
        <div className="sidebar-note">
          <span className="note-icon"><Sparkles size={17} /></span>
          <strong>Good company.<br />Clear balances.</strong>
          <span>Spend together, stay in sync.</span>
        </div>
        <div className="sidebar-footer">
          <div className="profile">
            <span className="avatar">{user.name[0].toUpperCase()}</span>
            <span className="profile-copy"><strong>{user.name}</strong><small>Personal account</small></span>
          </div>
          <button className="logout-button" onClick={async () => { await logout(); nav('/login'); }}>
            <LogOut size={17} /> Log out
          </button>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-note"><span className="status-dot" /> Your shared expenses, simplified</div>
          <div className="who">
            <ThemeToggle />
            <button className="logout-mobile" aria-label="Log out" title="Log out" onClick={async () => { await logout(); nav('/login'); }}>
              <LogOut size={17} />
            </button>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth mode="login" />} />
      <Route path="/register" element={<Auth mode="register" />} />
      <Route element={<Shell />}>
        <Route index element={<Dashboard />} />
        <Route path="groups/:id" element={<Group />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
