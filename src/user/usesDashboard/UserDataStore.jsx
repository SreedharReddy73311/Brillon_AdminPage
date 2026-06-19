import React, { useState, useEffect } from 'react';

// Inlined API Configurations to make this file completely self-contained
const BASE_URL = 'https://brillon-tasks-1.onrender.com/api/v1';
const getHeaders = (token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

export default function UserDataStore({ forcedResetCredentials, onClearRedirectCache, children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('userToken'));
  const [isFirstLogin, setIsFirstLogin] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Watch for automated administrative handshakes from the registration workflow
  useEffect(() => {
    if (forcedResetCredentials) {
      setIsFirstLogin(true);
      setTempToken(forcedResetCredentials.token);
      setMessage({
        type: 'success',
        text: '🚀 Account created and verified automatically! Please define your new permanent password below.'
      });
    }
  }, [forcedResetCredentials]);

  // Step A: Submit Login (POST /user/login)
  const handleLogin = async (email, password) => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`${BASE_URL}/user/login`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email, password }) 
      });

      // Read response as text first to avoid JSON parsing crashes
      const responseText = await response.text();
      let data = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (e) {}

      // 1. HARDENED FIRST LOGIN CHECK: If backend explicitly sends the flag OR mentions password changes
      if (data && (data.isFirstLogin || data.mustChangePassword || responseText.toLowerCase().includes('change password'))) { 
        setIsFirstLogin(true);
        setTempToken(data.token || ''); 
        setMessage({ 
          type: 'success', 
          text: 'Temporary credentials accepted. You must update your password before accessing the dashboard.'
        });
        return { firstLogin: true };
      }

      // 2. SUCCESSFUL AUTHENTICATION (Normal User)
      if (response.ok) {
        localStorage.setItem('userToken', data.token); 
        setIsLoggedIn(true);
        return { success: true };
      }

      // 3. GATEKEEPER INTERCEPTION: Handle 401 statuses safely if it wasn't caught as a first login
      if (response.status === 401) {
        let errorMsg = '❌ Access Denied: This account requires email verification status flags set to active.';
        if (data.error) {
          errorMsg = data.error.toLowerCase().includes('credential') || data.error.toLowerCase().includes('password')
            ? `❌ Login Failed: ${data.error}`
            : data.error;
        }
        setMessage({ type: 'error', text: errorMsg });
        return { unauthorized: true };
      }

      // 4. GENERAL SERVER REJECTION
      setMessage({ type: 'error', text: data.error || `Authentication rejected (Status: ${response.status})` }); 
      return { error: true };

    } catch (err) {
      console.error("Authentication Layer Error:", err);
      setMessage({ type: 'error', text: 'Network layer timeout error or connection failure.' });
      return { error: true };
    } finally {
      setLoading(false);
    }
  };

  // Step B: Change Password (PUT /user/change-password)
  const handlePasswordReset = async (currentPassword, newPassword) => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`${BASE_URL}/user/change-password`, { 
        method: 'PUT',
        headers: getHeaders(tempToken), 
        body: JSON.stringify({ currentPassword, newPassword })
      });
      
      const responseText = await response.text();
      let data = {};
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (e) {}

      if (response.ok || data.success) {
        setMessage({ type: 'success', text: 'Password modified successfully! Please log in using your new password.' });
        setIsFirstLogin(false);
        setTempToken('');
        if (onClearRedirectCache) onClearRedirectCache();
        return { success: true };
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to update password.' }); 
        return { error: true };
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Network error during password migration.' });
      return { error: true };
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    setIsLoggedIn(false);
    setIsFirstLogin(false);
    setTempToken('');
    setMessage({ type: '', text: '' });
    if (onClearRedirectCache) onClearRedirectCache();
  };

  return children({
    isLoggedIn,
    isFirstLogin,
    loading,
    message,
    handleLogin,
    handlePasswordReset,
    handleLogout
  });
}