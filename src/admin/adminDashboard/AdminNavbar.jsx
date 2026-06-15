import React, { useState } from 'react';
import { FaUsers, FaBookOpen, FaCalendarAlt, FaSun, FaMoon, FaSignOutAlt } from 'react-icons/fa';
import style from '../adminDashboardcss/AdminNavbar.module.css';

export default function AdminNavbar({ activeTab, onTabSelect, onLogout, theme, onToggleTheme }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleTabClick = (tabName) => {
    onTabSelect(tabName);
    setIsMobileMenuOpen(false);
  };

  const isDark = theme === 'dark';

  // Dynamic style parameters ensuring exact background overrides across the sidebar canvas frame
  const navbarStyle = {
    backgroundColor: isDark ? '#1e293b' : '#ffffff',
    borderRight: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
    color: isDark ? '#f8fafc' : '#0f172a',
    display: 'flex', 
    flexDirection: 'column', 
    justifyContent: 'space-between', 
    height: '100vh',
    position: 'sticky',
    top: 0,
    left: 0,
    boxSizing: 'border-box',
    transition: 'background-color 0.3s ease, color 0.3s ease'
  };

  const linkStyle = (isActive) => ({
    color: isDark ? (isActive ? '#38bdf8' : '#94a3b8') : (isActive ? '#2563eb' : '#475569'),
    backgroundColor: isActive ? (isDark ? '#334155' : '#f1f5f9') : 'transparent'
  });

  return (
    <>
      {/* 1. BACKGROUND SHADE OVERLAY */}
      <div 
        className={`${style.sidebarOverlay} ${isMobileMenuOpen ? style.sidebarOverlayVisible : ''}`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* 2. MOBILE FLOATING HAMBURGER TOGGLE */}
      <button 
        type="button"
        className={`${style.mobileMenuBtn} ${isMobileMenuOpen ? style.mobileMenuBtnOpen : ''}`}
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label="Toggle navigation menu"
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      {/* 3. CORE LEFT SIDEBAR NAVBAR ELEMENT */}
      <div className={style.sidebar} style={navbarStyle}>
        <div>
          {/* Header Title Block */}
          <div className={style.logoArea}>
            <h2 style={{ color: isDark ? '#f8fafc' : '#0f172a' }}>Admin Portal</h2>
            <span style={{ color: isDark ? '#64748b' : '#94a3b8' }}>CONTROL CONSOLE</span>
          </div>

          {/* Navigation Action Links List */}
          <div className={style.navMenu}>
            <button 
              type="button"
              onClick={() => handleTabClick('users')}
              className={`${style.navItem} ${activeTab === 'users' ? style.navItemActive : ''}`}
              style={linkStyle(activeTab === 'users')}
            >
              <FaUsers className={style.navIcon} /> Users
            </button>

            <button 
              type="button"
              onClick={() => handleTabClick('courses')}
              className={`${style.navItem} ${activeTab === 'courses' ? style.navItemActive : ''}`}
              style={linkStyle(activeTab === 'courses')}
            >
              <FaBookOpen className={style.navIcon} /> Courses
            </button>

            <button 
              type="button"
              onClick={() => handleTabClick('events')}
              className={`${style.navItem} ${activeTab === 'events' ? style.navItemActive : ''}`}
              style={linkStyle(activeTab === 'events')}
            >
              <FaCalendarAlt className={style.navIcon} /> Events
            </button>
          </div>
        </div>

        {/* BOTTOM ACTION BUTTON MANAGEMENT LAYOUT STRATIFICATION */}
        <div className={style.bottomActionContainer}>
          
          {/* INLINE SIDEBAR THEME SWITCH BUTTON CONTROLLER */}
          <button 
            type="button"
            onClick={onToggleTheme}
            className={style.themeToggleBtn}
            style={{
              backgroundColor: isDark ? '#334155' : '#cbd5e1',
              color: isDark ? '#f8fafc' : '#0f172a'
            }}
          >
            {isDark ? (
              <>
                <FaSun className={style.navIcon} /> Switch to Light Mode
              </>
            ) : (
              <>
                <FaMoon className={style.navIcon} /> Switch to Dark Mode
              </>
            )}
          </button>

          {/* Global Exit Profile Mechanism Block */}
          <button type="button" onClick={onLogout} className={style.logoutBtn}>
            <FaSignOutAlt className={style.navIcon} /> Logout Session
          </button>
        </div>
      </div>
    </>
  );
}