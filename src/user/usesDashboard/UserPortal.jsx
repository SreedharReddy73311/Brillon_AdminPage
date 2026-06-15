import React, { useState, useEffect } from 'react';
import UserDataStore from './UserDataStore';
import UserCourseStore from './UserCourseStore';
import styles from '../style/UserPortal.module.css';

export default function UserPortal({ forcedResetCredentials, onClearRedirectCache }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); 
  const [newPassword, setNewPassword] = useState('');

  // Prefill fields automatically if redirected from the admin panel creation workflow
  useEffect(() => {
    if (forcedResetCredentials) {
      setEmail(forcedResetCredentials.email);
      setPassword(forcedResetCredentials.password);
    }
  }, [forcedResetCredentials]);

  return (
    <UserDataStore 
      forcedResetCredentials={forcedResetCredentials} 
      onClearRedirectCache={onClearRedirectCache}
    >
      {({
        isLoggedIn,
        isFirstLogin,
        loading,
        message,
        handleLogin,
        handlePasswordReset,
        handleLogout
      }) => {

        const onLoginSubmit = async (e) => {
          e.preventDefault();
          const res = await handleLogin(email, password);
          if (res?.success) {
            setEmail('');
            setPassword('');
          }
        };

        const onPasswordResetSubmit = async (e) => {
          e.preventDefault();
          const res = await handlePasswordReset(password, newPassword);
          if (res?.success) {
            setNewPassword('');
            setPassword(''); 
            setEmail('');
          }
        };

        // VIEW 1: Logged-in Student Dashboard Layout
        if (isLoggedIn) {
          return (
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff', padding: '1rem 1.5rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                <h1 style={{ margin: 0, fontSize: '1.5rem', color: '#1f2937' }}>🎓 LMS Student Dashboard</h1>
                <button onClick={handleLogout} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}>
                  Sign Out
                </button>
              </div>

              <UserCourseStore>
                {({ courses, loading: coursesLoading, actionLoading, error: coursesError, enrollInCourse }) => (
                  <div style={{ marginTop: '2.5rem' }}>
                    <h2 style={{ color: '#374151', marginBottom: '1.25rem', fontSize: '1.4rem' }}>Available Course Catalog</h2>
                    {coursesLoading && <p style={{ color: '#6b7280' }}>Loading training data...</p>}
                    {coursesError && <p style={{ color: '#dc2626' }}>{coursesError}</p>}
                    
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                      {courses.map((course) => (
                        <div key={course._id} style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div>
                            <h3 style={{ margin: '0 0 0.5rem 0', color: '#111827', fontSize: '1.2rem' }}>{course.name}</h3>
                            <p style={{ color: '#4b5563', fontSize: '0.875rem', marginBottom: '1rem' }}>{course.description}</p>
                          </div>
                          <button onClick={() => enrollInCourse(course._id)} disabled={actionLoading} style={{ width: '100%', padding: '0.65rem', background: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '6px', fontWeight: '600', cursor: 'pointer' }}>
                            Enroll in Course
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </UserCourseStore>
            </div>
          );
        }

        // VIEW 2: Authentication & Password Reset Layout Form Block Elements
        return (
          <div className={styles.pageWrapper} style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6', padding: '1rem' }}>
            <div className={styles.container} style={{ background: '#ffffff', padding: '2.5rem 2rem', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', width: '100%', maxWidth: '420px' }}>
              
              {message.text && (
                <div style={{ padding: '0.75rem 1rem', borderRadius: '6px', marginBottom: '1.5rem', fontSize: '0.85rem', fontWeight: '500', background: message.type === 'success' ? '#d1fae5' : '#fee2e2', color: message.type === 'success' ? '#065f46' : '#991b1b' }}>
                  {message.text}
                </div>
              )}

              {!isFirstLogin ? (
                /* Standard Login Interface Form Element */
                <form onSubmit={onLoginSubmit}>
                  <h2 style={{ margin: '0 0 1.5rem 0', color: '#111827', fontSize: '1.5rem', fontWeight: '700' }}>User Portal</h2>
                  
                  <div className={styles.formGroup} style={{ marginBottom: '1.25rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.875rem', fontWeight: '500' }}>Email Address</label>
                    <input type="email" placeholder="student@example.com" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', padding: '0.65rem', border: '1px solid #d1d5db', borderRadius: '6px' }} />
                  </div>

                  <div className={styles.formGroup} style={{ marginBottom: '1.75rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.875rem', fontWeight: '500' }}>Password</label>
                    <input type="password" placeholder="Enter temporary access code key" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: '0.65rem', border: '1px solid #d1d5db', borderRadius: '6px' }} />
                  </div>

                  <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.75rem', background: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                    {loading ? 'Authenticating...' : 'Authenticate Profile'}
                  </button>
                </form>
              ) : (
                /* Updated Password Reset Form: Captures all required payload parameters */
                <form onSubmit={onPasswordResetSubmit}>
                  <h3 style={{ margin: '0 0 0.5rem 0', color: '#111827', fontSize: '1.3rem', fontWeight: '700' }}>🔒 Reset Temporary Password</h3>
                  <p style={{ margin: '0 0 1.5rem 0', fontSize: '0.85rem', color: '#b45309', lineHeight: '1.4' }}>
                    Please review your current temporary credentials and define your new secure permanent password below.
                  </p>

                  <div className={styles.formGroup} style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Target Profile Email</label>
                    <input type="email" value={email} disabled style={{ width: '100%', padding: '0.65rem', border: '1px solid #d1d5db', borderRadius: '6px', background: '#f9fafb', color: '#6b7280' }} />
                  </div>

                  <div className={styles.formGroup} style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Current Temporary Password</label>
                    <input type="text" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: '0.65rem', border: '1px solid #d1d5db', borderRadius: '6px', background: '#f9fafb' }} />
                  </div>

                  <div className={styles.formGroup} style={{ marginBottom: '1.75rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.875rem', fontWeight: '500', color: '#374151' }}>Define New Secure Password</label>
                    <input type="password" placeholder="Create a new secure password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required style={{ width: '100%', padding: '0.65rem', border: '1px solid #d1d5db', borderRadius: '6px' }} />
                  </div>

                  <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.75rem', background: '#d97706', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                    {loading ? 'Processing updates...' : 'Update Password & Enter Dashboard'}
                  </button>
                </form>
              )}
            </div>
          </div>
        );
      }}
    </UserDataStore>
  );
}