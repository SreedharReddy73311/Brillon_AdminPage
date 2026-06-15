import React, { useState, useEffect } from 'react';
import AdminNavbar from './AdminNavbar';
import AdminUsers from './AdminUsers';
import AdminEvents from './AdminEvents'; 
import AdminCourses from '../adminmodules/AdminCourses';
import styles from '../adminDashboardcss/AdminDashboard.module.css';

export default function AdminDashboard({ onLogout, onSimulateVerification }) {
  const [activeTab, setActiveTab] = useState('users');
  const [token, setToken] = useState(null);
  const [authError, setAuthError] = useState(false);
  
  // THEME STATE MANAGEMENT
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('adminTheme') || 'dark';
  });

  // 🌟 RECTIFIED: Explicit global side-margin elimination engine
  useEffect(() => {
    document.documentElement.style.margin = "0";
    document.documentElement.style.padding = "0";
    document.body.style.margin = "0";
    document.body.style.padding = "0";
    document.body.style.overflow = "hidden";
    document.body.style.backgroundColor = theme === 'dark' ? '#0f172a' : '#f1f5f9';
  }, [theme]);

  useEffect(() => {
    const storedToken = localStorage.getItem('adminToken');
    if (storedToken) {
      setToken(storedToken);
    } else {
      setAuthError(true);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('adminTheme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  const handleTabSelect = (tabName) => {
    setActiveTab(tabName);
  };

  const handleLogoutConfirmation = () => {
    if (window.confirm('Are you sure you want to log out of this admin session?')) {
      if (onLogout) {
        onLogout();
      } else {
        localStorage.removeItem('adminToken');
      }
      setTimeout(() => {
        window.location.reload(); 
      }, 300);
    }
  };

  const handleSimulateVerificationInternal = async (verificationToken) => {
    if (onSimulateVerification) {
      onSimulateVerification(verificationToken);
      return;
    }
    try {
      const response = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/user/verify-email/${verificationToken}`, {
        method: 'GET'
      });
      if (response.ok) {
        alert('✓ User email verified successfully!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (authError || !token) {
    return (
      <div className={styles.accessDeniedWrapper}>
        <div className={styles.accessDeniedCard}>
          <h2>Access Denied</h2>
          <p>Please authenticate via the administration login panel gateway.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.dashboardContainer} data-theme={theme}>
      {/* LEFT NAVIGATION FIXED SIDEBAR PANEL */}
      <AdminNavbar 
        activeTab={activeTab} 
        onTabSelect={handleTabSelect} 
        onLogout={handleLogoutConfirmation}
        theme={theme}             
        onToggleTheme={toggleTheme} 
      />

      {/* MAIN RIGHT WORKSPACE CONTENTS PANELS */}
      <div className={styles.mainContent}>
        <div className={styles.workspaceInnerBlock}>
          
          {activeTab === 'users' && (
            <AdminUsers 
              token={token} 
              onSimulateVerification={handleSimulateVerificationInternal} 
              theme={theme} 
            />
          )}

          {activeTab === 'courses' && (
            <AdminCourses 
              token={token} 
              theme={theme} 
            />
          )}

          {activeTab === 'events' && (
            <AdminEvents 
              token={token} 
              theme={theme} 
            />
          )}
          
        </div>
      </div>
    </div>
  );
}