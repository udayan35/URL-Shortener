import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Link2, BarChart3, Plus,
  ShieldCheck, LogOut, Menu, X, Zap, ChevronRight
} from 'lucide-react';
import styles from './Layout.module.css';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/links', icon: Link2, label: 'My Links' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
];

export default function Layout() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={styles.root}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className={styles.overlay} onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.open : ''}`}>
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}><Zap size={18} /></div>
          <span className={styles.logoText}>snip<span className={styles.logoDot}>.</span></span>
          <button className={styles.closeMobile} onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Create button */}
        <button className={styles.createBtn} onClick={() => { navigate('/links/create'); setSidebarOpen(false); }}>
          <Plus size={16} />
          <span>New Link</span>
        </button>

        {/* Navigation */}
        <nav className={styles.nav}>
          <span className={styles.navLabel}>Navigation</span>
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
              <ChevronRight size={14} className={styles.navArrow} />
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <span className={styles.navLabel} style={{ marginTop: 16 }}>Admin</span>
              <NavLink
                to="/admin"
                className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <ShieldCheck size={18} />
                <span>Admin Panel</span>
                <ChevronRight size={14} className={styles.navArrow} />
              </NavLink>
            </>
          )}
        </nav>

        {/* User info */}
        <div className={styles.userSection}>
          <div className={styles.userAvatar}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className={styles.userInfo}>
            <p className={styles.userName}>{user?.name}</p>
            <p className={styles.userRole}>{user?.role}</p>
          </div>
          <button className={styles.logoutBtn} onClick={logout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className={styles.main}>
        {/* Topbar */}
        <header className={styles.topbar}>
          <button className={styles.menuBtn} onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div className={styles.topbarRight}>
            <span className={styles.topbarUser}>{user?.name}</span>
            <div className={styles.topbarAvatar}>{user?.name?.[0]?.toUpperCase()}</div>
          </div>
        </header>

        {/* Page content */}
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
