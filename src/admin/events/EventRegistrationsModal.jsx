/* src/admin/events/EventRegistrationsModal.jsx */

import React from 'react';
import styles from '../courses/CourseEnrollmentModal.module.css';

export default function EventRegistrationsModal({ eventId, eventTitle, registrations = [], onClose, theme }) {
  const cleanText = (text) => {
    if (!text || typeof text !== 'string') return '';
    return text.replace(/\[\s*(?:cite|source):\s*\d+\s*\]/gi, '').trim();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const dateObj = new Date(dateString);
      if (isNaN(dateObj.getTime())) return dateString;
      return dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) { return dateString; }
  };

  // Filter registrations matching this event's ID
  const matchedRegs = registrations.filter(reg => {
    const regEventId = typeof reg.eventId === 'object' && reg.eventId !== null ? reg.eventId._id || reg.eventId.id : reg.eventId;
    return regEventId === eventId;
  });

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div 
        className={styles.modalContent} 
        data-theme={theme}
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <header className={styles.modalHeader}>
          <div className={styles.headerTitleArea}>
            <h3>📅 Event Registration Details</h3>
            <p className={styles.headerSubtitle}>
              Tech Event: <strong>{cleanText(eventTitle)}</strong>
            </p>
          </div>
          <button type="button" className={styles.btnCloseModal} onClick={onClose}>
            &times;
          </button>
        </header>

        {/* MODAL BODY */}
        <main className={styles.modalBody}>
          {/* METRICS COUNTER BOX */}
          <div className={styles.metricsRow}>
            <div className={styles.metricCard}>
              <div className={styles.metricLabel}>Total Registrants</div>
              <div className={styles.metricValue}>{matchedRegs.length}</div>
            </div>
          </div>

          {/* REGISTRANTS LIST */}
          {matchedRegs.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No student has registered for this tech event yet.</p>
            </div>
          ) : (
            <div className={styles.tableContainer}>
              <div className={styles.tableScroller}>
                <table className={styles.studentsTable}>
                  <thead>
                    <tr>
                      <th>Student Details</th>
                      <th>User Unique ID</th>
                      <th>Registration Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matchedRegs.map((reg, idx) => {
                      const user = typeof reg.userId === 'object' && reg.userId !== null ? reg.userId : {};
                      const userName = cleanText(user.name) || cleanText(reg.name) || 'Anonymous Student';
                      const userEmail = cleanText(user.email) || cleanText(reg.email) || 'N/A';
                      const userId = cleanText(user._id || user.id || reg.userId) || 'N/A';
                      const regDate = reg.registrationDate || reg.registeredAt || reg.createdAt;

                      return (
                        <tr key={reg._id || idx}>
                          <td>
                            <div className={styles.boldText}>{userName}</div>
                            <div className={styles.emailText}>{userEmail}</div>
                          </td>
                          <td>
                            <span className={styles.idBadge}>{userId}</span>
                          </td>
                          <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                            {formatDate(regDate)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>

        {/* MODAL FOOTER */}
        <footer className={styles.modalFooter}>
          <button type="button" className={styles.btnCloseFooter} onClick={onClose}>
            Close Details
          </button>
        </footer>
      </div>
    </div>
  );
}
