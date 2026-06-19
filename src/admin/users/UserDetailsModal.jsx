import React, { useState, useEffect } from 'react';
import styles from './UserDetailsModal.module.css';

export default function UserDetailsModal({ user, token, onClose, theme }) {
  const [loading, setLoading] = useState(true);
  const [userEvents, setUserEvents] = useState([]);
  const [userCourses, setUserCourses] = useState([]);

  useEffect(() => {
    let active = true;
    const loadDetails = async () => {
      setLoading(true);
      try {
        const headers = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        };

        // 1. Fetch Events, Event Registrations, and Courses simultaneously
        const [resEvents, resRegistrations, resCourses] = await Promise.all([
          fetch('https://brillon-tasks-1.onrender.com/api/v1/user/events', { headers }),
          fetch('https://brillon-tasks-1.onrender.com/api/v1/admin/registrations', { headers }),
          fetch('https://brillon-tasks-1.onrender.com/api/v1/content/courses', { headers })
        ]);

        const eventsData = await resEvents.json();
        const regsData = await resRegistrations.json();
        const coursesData = await resCourses.json();

        const allEvents = Array.isArray(eventsData) ? eventsData : (eventsData.events || eventsData.data || []);
        const allRegs = Array.isArray(regsData) ? regsData : (regsData.registrations || regsData.data || []);
        const allCourses = Array.isArray(coursesData) ? coursesData : (coursesData.courses || coursesData.data || []);

        // Filter event registrations for this specific user
        const matchedRegs = allRegs.filter(reg => {
          const regUserId = typeof reg.userId === 'object' ? reg.userId?._id || reg.userId?.id : reg.userId;
          const regUserEmail = typeof reg.userId === 'object' ? reg.userId?.email : reg.email;
          const userIdMatches = regUserId && (regUserId === user._id || regUserId === user.id);
          const emailMatches = regUserEmail && regUserEmail.toLowerCase() === user.email?.toLowerCase();
          return !!(userIdMatches || emailMatches);
        });

        console.log('USER DETAILS SCAN FOR USER:', user.email, {
          user,
          userIdVal: user._id,
          userIdProp: user.id,
          allRegsLength: allRegs.length,
          matchedRegsLength: matchedRegs.length,
          matchedRegs
        });

        // Map matched registrations to corresponding event details
        const matchedEvents = matchedRegs.map(reg => {
          const eventObj = typeof reg.eventId === 'object' ? reg.eventId : allEvents.find(e => e._id === reg.eventId || e.id === reg.eventId);
          const regDate = reg.registrationDate || reg.registeredAt || reg.createdAt;
          return {
            title: eventObj?.name || eventObj?.title || 'Unknown Tech Event',
            date: eventObj?.date ? new Date(eventObj.date).toLocaleDateString() : 'N/A',
            location: eventObj?.location || 'Online / N/A',
            registeredAt: regDate ? new Date(regDate).toLocaleDateString() : 'N/A'
          };
        });

        // 2. Fetch enrollments for each course in small batches to avoid rate limits or server choke on the free tier API
        const enrolledCourses = [];
        const batchSize = 10;
        for (let i = 0; i < allCourses.length; i += batchSize) {
          const batch = allCourses.slice(i, i + batchSize);
          await Promise.all(batch.map(async (course) => {
            try {
              const courseId = course._id || course.id;
              const resEnr = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/enrollments/course/${courseId}`, { headers });
              if (!resEnr.ok) return;
              const enrData = await resEnr.json();
              const enrollments = Array.isArray(enrData) ? enrData : (enrData.enrollments || enrData.data || []);

              // Search for our user in the enrollment list
              const userEnrollment = enrollments.find(e => {
                const eUserId = typeof e.userId === 'object' ? e.userId?._id || e.userId?.id : e.userId;
                const eUserEmail = typeof e.userId === 'object' ? e.userId?.email : e.email;
                const userIdMatches = eUserId && (eUserId === user._id || eUserId === user.id);
                const emailMatches = eUserEmail && eUserEmail.toLowerCase() === user.email?.toLowerCase();
                return !!(userIdMatches || emailMatches);
              });

              if (userEnrollment) {
                enrolledCourses.push({
                  id: course._id || course.id,
                  name: course.name,
                  description: course.description || 'No description provided.',
                  progress: userEnrollment.progressPercentage ?? userEnrollment.progress ?? 0,
                  enrolledAt: userEnrollment.createdAt ? new Date(userEnrollment.createdAt).toLocaleDateString() : 'N/A',
                  isCompleted: (userEnrollment.progressPercentage ?? userEnrollment.progress ?? 0) === 100
                });
              }
            } catch (e) {
              console.error(`Batched scan error on Course ${course.name}:`, e);
            }
          }));
        }

        if (active) {
          setUserEvents(matchedEvents);
          setUserCourses(enrolledCourses);
        }
      } catch (err) {
        console.error('Failed to load full student portfolio metrics:', err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDetails();
    return () => { active = false; };
  }, [user, token]);

  const cleanText = (text) => {
    if (!text || typeof text !== 'string') return '';
    return text.replace(/\[\s*(?:cite|source):\s*\d+\s*\]/gi, '').trim();
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div 
        className={styles.modalContent} 
        data-theme={theme}
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <header className={styles.modalHeader}>
          <div>
            <h2 className={styles.userInfoTitle}>👤 User Portfolio Summary</h2>
            <p className={styles.userInfoEmail}>
              Target: <strong>{cleanText(user.name)}</strong> ({cleanText(user.email)})
            </p>
            <div className={styles.badgeRow}>
              <span className={`${styles.statusBadge} ${user.isVerified ? styles.statusVerified : styles.statusPending}`}>
                {user.isVerified ? '✓ ACTIVE (VERIFIED)' : '⚠️ PENDING ACTIVATION'}
              </span>
              <span className={styles.statusBadge} style={{ background: '#e0f2fe', color: '#0369a1' }}>
                ID: {cleanText(user._id || user.id)}
              </span>
            </div>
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
              <p>Scanning course metrics & registrations database...</p>
            </div>
          ) : (
            <div className={styles.detailsGrid}>
              
              {/* TAB SECTION A: ENROLLED COURSES */}
              <section className={styles.sectionBox}>
                <h3 className={styles.sectionTitle}>
                  📚 Course Enrollments 
                  <span className={styles.countBadge}>{userCourses.length}</span>
                </h3>
                
                {userCourses.length === 0 ? (
                  <div className={styles.emptyState}>
                    <p>Not enrolled in any courses yet.</p>
                  </div>
                ) : (
                  <div className={styles.scrollList}>
                    {userCourses.map((course) => {
                      const hue = course.isCompleted ? 140 : 220;
                      const progressColor = `hsl(${hue}, 70%, 45%)`;
                      const progressBg = `hsl(${hue}, 80%, 95%)`;

                      return (
                        <div key={course.id} className={styles.itemCard}>
                          <div className={styles.itemHeader}>
                            <h4 className={styles.itemName}>{course.name}</h4>
                            <span 
                              className={styles.statusBadge} 
                              style={{ background: progressBg, color: progressColor }}
                            >
                              {course.isCompleted ? 'Completed' : 'In Progress'}
                            </span>
                          </div>
                          
                          <p className={styles.itemMeta} style={{ fontSize: '0.8rem', lineHeight: '1.4' }}>
                            {course.description.slice(0, 100)}{course.description.length > 100 && '...'}
                          </p>

                          <div className={styles.progressContainer}>
                            <div className={styles.progressBarWrapper}>
                              <div 
                                className={styles.progressBarFill} 
                                style={{ width: `${course.progress}%`, background: progressColor }}
                              />
                            </div>
                            <div className={styles.progressLabelText}>
                              <span style={{ color: '#64748b' }}>Joined: {course.enrolledAt}</span>
                              <span style={{ color: progressColor }}>{course.progress}% Complete</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* TAB SECTION B: REGISTERED TECH EVENTS */}
              <section className={styles.sectionBox}>
                <h3 className={styles.sectionTitle}>
                  📅 Registered Events 
                  <span className={styles.countBadge}>{userEvents.length}</span>
                </h3>

                {userEvents.length === 0 ? (
                  <div className={styles.emptyState}>
                    <p>No registered tech events found.</p>
                  </div>
                ) : (
                  <div className={styles.scrollList}>
                    {userEvents.map((event, index) => (
                      <div key={index} className={styles.itemCard}>
                        <div className={styles.itemHeader}>
                          <h4 className={styles.itemName}>📅 {event.title}</h4>
                        </div>
                        <p className={styles.itemMeta}>Date: <strong>{event.date}</strong></p>
                        <p className={styles.itemMeta}>Location: <strong>{event.location}</strong></p>
                        <div style={{ marginTop: '0.25rem', borderTop: '1px dashed #e2e8f0', paddingTop: '0.4rem', fontSize: '0.75rem', color: '#64748b', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Registered:</span>
                          <strong>{event.registeredAt}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

            </div>
          )}
        </main>

        {/* MODAL FOOTER */}
        <footer className={styles.modalFooter}>
          <button type="button" className={styles.btnConfirmClose} onClick={onClose}>
            Close Portfolio
          </button>
        </footer>
      </div>
    </div>
  );
}
