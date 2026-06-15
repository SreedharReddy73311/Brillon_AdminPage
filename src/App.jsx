import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// 📂 User Side Interface Components (src/user/usesDashboard/...)
import UserPortal from './user/usesDashboard/UserPortal';
import VerifyEmail from './user/usesDashboard/VerifyEmail';

// 📂 Administrative Side Interface Components (src/admin/adminDashboard/...)
import AdminLogin from './admin/adminDashboard/AdminLogin';
import AdminDashboard from './admin/adminDashboard/AdminDashboard';

export default function App() {
  // Global Session Token State Management Tracking Filters
  const [adminToken, setAdminToken] = useState(localStorage.getItem('adminToken') || '');
  const [verificationToken, setVerificationToken] = useState('');

  const handleAdminLoginSuccess = (token) => {
    localStorage.setItem('adminToken', token);
    setAdminToken(token);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    setAdminToken('');
  };

  return (
    <Router>
      <div className="app-container">
        
        {/* INTERACTION ELEMENT A: Bypass Overlay Modal Window Context Layer */}
        {verificationToken && (
          <div style={{ 
            position: 'fixed', 
            top: 0, 
            left: 0, 
            right: 0, 
            bottom: 0, 
            background: 'rgba(15, 23, 42, 0.8)', 
            zIndex: 9999, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            <VerifyEmail 
              verificationToken={verificationToken} 
              onClearVerification={() => setVerificationToken('')} 
            />
          </div>
        )}

        {/* INTERACTION ELEMENT B: Core System Application Routing Matrix */}
        <Routes>
          {/* 1. Root Route Path: Default User Portal Interface Layout */}
          <Route path="/" element={<UserPortal />} />

          {/* 2. Admin Router Path: Core Administrative Dashboard Gateways */}
          <Route 
            path="/admin" 
            element={
              adminToken ? (
                <AdminDashboard 
                  token={adminToken} 
                  onLogout={handleAdminLogout} 
                  onSimulateVerification={(tok) => setVerificationToken(tok)}
                />
              ) : (
                <AdminLogin onLoginSuccess={handleAdminLoginSuccess} />
              )
            } 
          />

          {/* 3. Dedicated Verification Path: Parses token strings directly from URL links */}
          <Route 
            path="/verify-email/:verificationToken" 
            element={
              <VerifyEmail 
                onClearVerification={() => window.location.href = '/'} 
              />
            } 
          />

          {/* 4. Catch-All Fallback Redirection Framework */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}