import React, { useState } from 'react';
import styles from '../adminDashboardcss/AdminLogin.module.css';

// Inlined API Configurations
const BASE_URL = 'https://brillon-tasks-1.onrender.com/api/v1';
const getHeaders = (token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

export default function AdminLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState('admin@lms.com');
  const [password, setPassword] = useState('adminpassword123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${BASE_URL}/admin/login`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.success && data.role === 'admin') {
        onLoginSuccess(data.token, data.role);
      } else {
        setError(data.error || 'Invalid credentials or access level.');
      }
    } catch (err) {
      setError('Server network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h2 className={styles.title}>Admin Portal</h2>
        
        {error && <div className={styles.error}>{error}</div>}

        <div className={styles.formGroup}>
          <label className={styles.label}>Email Address</label>
          <input 
            type="email" 
            className={styles.input}
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Password</label>
          <input 
            type="password" 
            className={styles.input}
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
        </div>

        <button type="submit" className={styles.button} disabled={loading}>
          {loading ? 'Authenticating...' : 'Login'}
        </button>
      </form>
    </div>
  );
}