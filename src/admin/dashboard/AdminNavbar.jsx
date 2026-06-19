import React, { useState } from 'react';
import { FaUsers, FaBookOpen, FaCalendarAlt, FaSun, FaMoon, FaSignOutAlt } from 'react-icons/fa';
import style from './AdminNavbar.module.css';

export default function AdminNavbar({ activeTab, onTabSelect, onLogout, theme, onToggleTheme }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleTabClick = (tabName) => {
    onTabSelect(tabName);
    setIsMobileMenuOpen(false);
  };

  const isDark = theme === 'dark';

  // Left vertical sidebar rendering
  return (
    <>
      <div 
        className={`${style.sidebarOverlay} ${isMobileMenuOpen ? style.sidebarOverlayVisible : ''}`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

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

      <div 
        className={`${style.sidebar} ${isMobileMenuOpen ? style.sidebarOpen : ''}`} 
        data-theme={theme}
      >
        <div>
          <div className={style.logoArea}>
            <h2>Admin Portal</h2>
            <span>CONTROL CONSOLE</span>
          </div>

          <div className={style.navMenu}>
            <button 
              type="button"
              onClick={() => handleTabClick('users')}
              className={`${style.navItem} ${activeTab === 'users' ? style.navItemActive : ''}`}
              data-active={activeTab === 'users'}
            >
              <FaUsers className={style.navIcon} /> Users
            </button>

            <button 
              type="button"
              onClick={() => handleTabClick('courses')}
              className={`${style.navItem} ${activeTab === 'courses' ? style.navItemActive : ''}`}
              data-active={activeTab === 'courses'}
            >
              <FaBookOpen className={style.navIcon} /> Courses
            </button>

            <button 
              type="button"
              onClick={() => handleTabClick('events')}
              className={`${style.navItem} ${activeTab === 'events' ? style.navItemActive : ''}`}
              data-active={activeTab === 'events'}
            >
              <FaCalendarAlt className={style.navIcon} /> Events
            </button>
          </div>
        </div>

        <div className={style.bottomActionContainer}>
          <button 
            type="button"
            onClick={onToggleTheme}
            className={style.themeToggleBtn}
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

          <button type="button" onClick={onLogout} className={style.logoutBtn}>
            <FaSignOutAlt className={style.navIcon} /> Logout Session
          </button>
        </div>
      </div>
    </>
  );
}
