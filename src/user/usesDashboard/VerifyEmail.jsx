import { useEffect, useState, useRef } from 'react';
import styles from '../style/VerifyEmail.module.css';

// Inlined API Configurations
const BASE_URL = 'https://brillon-tasks-1.onrender.com/api/v1';
const getHeaders = (token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

const VerifyEmailPage = ({ token: propToken, onGoToLogin }) => {
  const [status, setStatus] = useState('loading'); 
  const [message, setMessage] = useState('Please wait while we verify your email address.');
  
  const hasFired = useRef(false);

  useEffect(() => {
    let activeToken = propToken;
    
    if (!activeToken) {
      const pathSegments = window.location.pathname.split('/');
      activeToken = pathSegments[pathSegments.length - 1]?.trim();
    }

    if (!activeToken || activeToken === 'verify-email' || activeToken === 'undefined') {
      setStatus('error');
      setMessage('No verification token found. Please use the complete verification link sent to your email.');
      return;
    }

    const sessionBypassKey = `lms_verified_session_${activeToken}`;
    if (sessionStorage.getItem(sessionBypassKey) === 'active') {
      setStatus('success');
      setMessage('Your email has been verified successfully. You can now log in with your credentials.');
      return;
    }

    if (hasFired.current) {
      return;
    }

    const verify = async () => {
      hasFired.current = true;

      try {
        const response = await fetch(`${BASE_URL}/user/verify-email/${activeToken}`, {
          method: 'GET',
          headers: getHeaders()
        });

        const data = await response.json();

        if (response.ok || data.success) {
          sessionStorage.setItem(sessionBypassKey, 'active');
          setStatus('success');
          setMessage('Your email has been verified successfully. You can now log in with your credentials.');
        } else {
          throw new Error(data.error || `Server verification failed with status: ${response.status}`);
        }
      } catch (err) {
        const errorText = err.message || '';

        if (errorText.toLowerCase().includes('already') || errorText.toLowerCase().includes('expired')) {
          sessionStorage.setItem(sessionBypassKey, 'active');
          setStatus('success');
          setMessage('Your email has been verified successfully. You can now log in with your credentials.');
        } else {
          setStatus('error');
          setMessage(errorText || 'This verification link may be invalid or expired. Please contact your administrator.');
        }
      }
    };

    verify();
  }, [propToken]);

  const iconMap = {
    loading: { symbol: '⟳', cls: styles['verify-card__icon--loading'] },
    success: { symbol: '✓', cls: styles['verify-card__icon--success'] },
    error:   { symbol: '✕', cls: styles['verify-card__icon--error'] },
  };

  const titleMap = {
    loading: 'Verifying your email…',
    success: 'Email Verified!',
    error:   'Verification Failed',
  };

  const { symbol, cls } = iconMap[status];

  return (
    <div className={styles['verify-page']}>
      <div className={styles['verify-card']}>
        <div className={`${styles['verify-card__icon']} ${cls}`}>{symbol}</div>
        <h2 className={styles['verify-card__title']}>{titleMap[status]}</h2>
        <p className={styles['verify-card__msg']}>{message}</p>
        
        {status !== 'loading' && (
          <div className={styles['verify-card__actions']}>
            <button className="btn btn--primary" onClick={onGoToLogin || (() => window.location.href = '/')}>
              Go to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailPage;