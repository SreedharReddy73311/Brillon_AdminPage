/* src/admin/courses/HierarchyEnrollmentModal.jsx */

import React, { useState, useEffect } from 'react';
import styles from './CourseEnrollmentModal.module.css';

export default function HierarchyEnrollmentModal({
  type, // 'department', 'category', 'domain', 'track', 'course' (or matching singular strings like 'categorie')
  itemId,
  itemName,
  courses = [],
  tracksList = [],
  domainsList = [],
  categoriesList = [],
  departmentsList = [],
  token,
  onClose,
  theme
}) {
  const [loading, setLoading] = useState(true);
  const [enrollments, setEnrollments] = useState([]);
  const [events, setEvents] = useState([]);
  const [eventRegs, setEventRegs] = useState([]);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const headers = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        };

        // 1. Resolve target courses under the selected item
        let targetCourses = [];
        const normType = type?.toLowerCase();

        if (normType === 'course') {
          targetCourses = courses.filter(c => (c._id || c.id) === itemId);
        } else if (normType === 'track') {
          targetCourses = courses.filter(c => {
            const cTrackId = c.trackId && typeof c.trackId === 'object' ? c.trackId._id || c.trackId.id : c.trackId;
            return cTrackId === itemId;
          });
        } else if (normType === 'domain' || normType === 'ssub course' || normType === 'ssub courses') {
          const trackIds = tracksList.filter(t => {
            const tDomId = t.domainId && typeof t.domainId === 'object' ? t.domainId._id || t.domainId.id : t.domainId;
            return tDomId === itemId;
          }).map(t => t._id || t.id);
          targetCourses = courses.filter(c => {
            const cTrackId = c.trackId && typeof c.trackId === 'object' ? c.trackId._id || c.trackId.id : c.trackId;
            const cDomId = c.domainId && typeof c.domainId === 'object' ? c.domainId._id || c.domainId.id : c.domainId;
            return cDomId === itemId || trackIds.includes(cTrackId);
          });
        } else if (normType === 'category' || normType === 'categorie' || normType === 'sub course' || normType === 'sub courses') {
          const domIds = domainsList.filter(d => {
            const dCatId = d.categoryId && typeof d.categoryId === 'object' ? d.categoryId._id || d.categoryId.id : d.categoryId;
            return dCatId === itemId;
          }).map(d => d._id || d.id);
          const trackIds = tracksList.filter(t => {
            const tDomId = t.domainId && typeof t.domainId === 'object' ? t.domainId._id || t.domainId.id : t.domainId;
            return domIds.includes(tDomId);
          }).map(t => t._id || t.id);
          targetCourses = courses.filter(c => {
            const cTrackId = c.trackId && typeof c.trackId === 'object' ? c.trackId._id || c.trackId.id : c.trackId;
            const cDomId = c.domainId && typeof c.domainId === 'object' ? c.domainId._id || c.domainId.id : c.domainId;
            return domIds.includes(cDomId) || trackIds.includes(cTrackId);
          });
        } else if (normType === 'department' || normType === 'it / non-it stream' || normType === 'it / non-it streams') {
          const catIds = categoriesList.filter(c => {
            const cDeptId = c.departmentId && typeof c.departmentId === 'object' ? c.departmentId._id || c.departmentId.id : c.departmentId;
            return cDeptId === itemId;
          }).map(c => c._id || c.id);
          const domIds = domainsList.filter(d => {
            const dCatId = d.categoryId && typeof d.categoryId === 'object' ? d.categoryId._id || d.categoryId.id : d.categoryId;
            return catIds.includes(dCatId);
          }).map(d => d._id || d.id);
          const trackIds = tracksList.filter(t => {
            const tDomId = t.domainId && typeof t.domainId === 'object' ? t.domainId._id || t.domainId.id : t.domainId;
            return domIds.includes(tDomId);
          }).map(t => t._id || t.id);
          targetCourses = courses.filter(c => {
            const cTrackId = c.trackId && typeof c.trackId === 'object' ? c.trackId._id || c.trackId.id : c.trackId;
            const cDomId = c.domainId && typeof c.domainId === 'object' ? c.domainId._id || c.domainId.id : c.domainId;
            return domIds.includes(cDomId) || trackIds.includes(cTrackId);
          });
        }

        if (targetCourses.length === 0) {
          if (active) {
            setEnrollments([]);
            setLoading(false);
          }
          return;
        }

        // 2. Fetch enrollments for resolved courses and events metadata in parallel
        const [enrollmentResList, resEvents, resRegs] = await Promise.all([
          Promise.all(targetCourses.map(c => 
            fetch(`https://brillon-tasks-1.onrender.com/api/v1/enrollments/course/${c._id || c.id}`, { headers })
              .then(res => res.ok ? res.json() : [])
              .catch(() => [])
          )),
          fetch('https://brillon-tasks-1.onrender.com/api/v1/user/events', { headers }).then(res => res.ok ? res.json() : []).catch(() => []),
          fetch('https://brillon-tasks-1.onrender.com/api/v1/admin/registrations', { headers }).then(res => res.ok ? res.json() : []).catch(() => [])
        ]);

        if (active) {
          // Flatten enrollment lists and append course title details
          const accumulatedEnrollments = [];
          enrollmentResList.forEach((enrollData, index) => {
            const course = targetCourses[index];
            const list = Array.isArray(enrollData) ? enrollData : (enrollData.data || enrollData.enrollments || []);
            list.forEach(enr => {
              accumulatedEnrollments.push({
                ...enr,
                courseName: course.name
              });
            });
          });

          setEnrollments(accumulatedEnrollments);

          const rawEvents = Array.isArray(resEvents) ? resEvents : (resEvents.events || resEvents.data || []);
          setEvents(rawEvents);

          const rawRegs = Array.isArray(resRegs) ? resRegs : (resRegs.registrations || resRegs.data || []);
          setEventRegs(rawRegs);
        }
      } catch (err) {
        console.error("Failed to compile registrations hierarchy data:", err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (itemId && token) {
      fetchData();
    }

    return () => {
      active = false;
    };
  }, [itemId, type, courses, tracksList, domainsList, categoriesList, token]);

  const cleanText = (text) => {
    if (!text || typeof text !== 'string') return '';
    return text.replace(/\[\s*(?:cite|source):\s*\d+\s*\]/gi, '').trim();
  };

  // Helper to resolve all registered events for a specific user
  const getUserRegisteredEvents = (userObj) => {
    if (!userObj) return [];
    
    const userId = userObj._id || userObj.id;
    const userEmail = userObj.email?.toLowerCase();

    // Filter registrations matching this user's ID or email address
    const matchedRegs = eventRegs.filter(reg => {
      const regUserId = typeof reg.userId === 'object' ? reg.userId?._id || reg.userId?.id : reg.userId;
      const regUserEmail = typeof reg.userId === 'object' ? reg.userId?.email : reg.email;
      
      const idMatches = regUserId && userId && regUserId === userId;
      const emailMatches = regUserEmail && userEmail && regUserEmail.toLowerCase() === userEmail;
      return !!(idMatches || emailMatches);
    });

    // Map matched registrations to their corresponding event titles
    return matchedRegs.map(reg => {
      if (typeof reg.eventId === 'object' && reg.eventId !== null) {
        return reg.eventId.name || reg.eventId.title || 'Unknown Event';
      }
      const matchedEvent = events.find(e => e._id === reg.eventId || e.id === reg.eventId);
      return matchedEvent?.name || matchedEvent?.title || 'Unknown Event';
    });
  };

  const totalEnrollments = enrollments.length;
  const completedEnrollments = enrollments.filter(e => e.status === 'completed' || (e.progressPercentage ?? e.progress ?? 0) === 100).length;
  const inProgressEnrollments = totalEnrollments - completedEnrollments;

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
            <h3>🎓 Hierarchy Registration Details</h3>
            <p className={styles.headerSubtitle}>
              Viewing registered students for {type}: <strong>{itemName}</strong>
            </p>
          </div>
          <button type="button" className={styles.btnCloseModal} onClick={onClose}>
            &times;
          </button>
        </header>

        {/* MODAL BODY */}
        <main className={styles.modalBody}>
          {loading ? (
            <div className={styles.loadingSpinnerWrapper}>
              <div className={styles.spinner} />
              <p>Fetching enrolled student profiles & matching registered events...</p>
            </div>
          ) : (
            <>
              {/* METRICS COUNTER BOXES */}
              <div className={styles.metricsRow}>
                <div className={styles.metricCard}>
                  <div className={styles.metricLabel}>Total Registrations</div>
                  <div className={styles.metricValue}>{totalEnrollments}</div>
                </div>
                <div className={styles.metricCard} style={{ borderLeft: '4px solid #16803d' }}>
                  <div className={styles.metricLabel} style={{ color: '#16803d' }}>Completed</div>
                  <div className={styles.metricValue} style={{ color: '#16803d' }}>{completedEnrollments}</div>
                </div>
                <div className={styles.metricCard} style={{ borderLeft: '4px solid #0284c7' }}>
                  <div className={styles.metricLabel} style={{ color: '#0284c7' }}>In Progress</div>
                  <div className={styles.metricValue} style={{ color: '#0284c7' }}>{inProgressEnrollments}</div>
                </div>
              </div>

              {/* ENROLLED STUDENTS LIST */}
              {totalEnrollments === 0 ? (
                <div className={styles.emptyState}>
                  <p>No student has enrolled under this section yet.</p>
                </div>
              ) : (
                <div className={styles.tableContainer}>
                  <div className={styles.tableScroller}>
                    <table className={styles.studentsTable}>
                      <thead>
                        <tr>
                          <th>Student Details</th>
                          <th>Course Name</th>
                          <th>Course Status</th>
                          <th>Progress</th>
                          <th>Registered Events</th>
                        </tr>
                      </thead>
                      <tbody>
                        {enrollments.map((enr, idx) => {
                          const user = enr.userId || {};
                          const userRegisteredEvents = getUserRegisteredEvents(enr.userId);
                          const progress = enr.progressPercentage ?? enr.progress ?? 0;
                          
                          let statusClass = styles.statusNotStarted;
                          if (enr.status === 'completed' || progress === 100) {
                            statusClass = styles.statusCompleted;
                          } else if (enr.status === 'in progress') {
                            statusClass = styles.statusInProgress;
                          } else if (enr.status === 'cancelled') {
                            statusClass = styles.statusCancelled;
                          }

                          return (
                            <tr key={enr._id || idx}>
                              <td>
                                <div className={styles.boldText}>
                                  {cleanText(user.name) || 'Anonymous Student'}
                                </div>
                                <div className={styles.emailText}>
                                  {cleanText(user.email) || 'N/A'}
                                </div>
                                <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                                  ID: {cleanText(user._id || user.id) || 'N/A'}
                                </span>
                              </td>
                              <td style={{ fontSize: '0.85rem', fontWeight: '600' }}>
                                {enr.courseName || 'N/A'}
                              </td>
                              <td>
                                <span className={`${styles.statusBadge} ${statusClass}`}>
                                  {enr.status === 'completed' || progress === 100 ? 'Completed' : (enr.status || 'In Progress')}
                                </span>
                              </td>
                              <td>
                                <div className={styles.progressBarContainer}>
                                  <div className={styles.progressBarTrack}>
                                    <div 
                                      className={styles.progressBarFill} 
                                      style={{ 
                                        width: `${progress}%`,
                                        background: progress === 100 ? '#16803d' : '#0ea5e9'
                                      }}
                                    />
                                  </div>
                                  <span className={styles.progressText}>{progress}%</span>
                                </div>
                              </td>
                              <td>
                                {userRegisteredEvents.length === 0 ? (
                                  <span className={styles.noEventsText}>No registered events</span>
                                ) : (
                                  <div className={styles.eventsList}>
                                    {userRegisteredEvents.map((evt, eIdx) => (
                                      <span key={eIdx} className={styles.eventItemBadge} title={evt}>
                                        📅 {evt}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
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
