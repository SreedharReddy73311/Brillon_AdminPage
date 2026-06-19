import React, { useState, useEffect } from 'react';
import UserDataStore from './UserDataStore';
import UserCourseStore from './UserCourseStore';
import styles from '../style/UserPortal.module.css';

export default function UserPortal({ forcedResetCredentials, onClearRedirectCache }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(''); 
  const [newPassword, setNewPassword] = useState('');
  const [activeTab, setActiveTab] = useState('my-learning');
  const [expandedCourseId, setExpandedCourseId] = useState(null);

  // Selection states for hierarchical Course discovery Browser
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedCat, setSelectedCat] = useState(null);
  const [selectedDom, setSelectedDom] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);

  // Reset drill-down views when navigating tab sections
  useEffect(() => {
    setSelectedDept(null);
    setSelectedCat(null);
    setSelectedDom(null);
    setSelectedCourse(null);
  }, [activeTab]);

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
        loading: authLoading,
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
            <UserCourseStore>
              {({ 
                courses, 
                enrollments, 
                events, 
                myEvents, 
                certificates, 
                departments,
                categories,
                domains,
                tracks = [],
                loading: coursesLoading, 
                actionLoading, 
                error: coursesError, 
                enrollInCourse,
                updateEnrollmentProgress,
                cancelEnrollment,
                registerForEvent,
                generateCertificate,
                fetchModules,
                fetchSubModules,
                fetchVideos,
                fetchAssignments
              }) => (
                <div className={styles.dashboardLayout}>
                  {/* Top Navigation Bar */}
                  <header className={styles.dashboardHeader}>
                    <div className={styles.headerTitle}>
                      <span className={styles.logoIcon}>🎓</span>
                      <h1 className={styles.logoText}>Brillon LMS</h1>
                    </div>
                    <div className={styles.headerUserActions}>
                      <button onClick={handleLogout} className={styles.signOutBtn}>
                        Sign Out
                      </button>
                    </div>
                  </header>

                  <div className={styles.dashboardBody}>
                    {/* Navigation Sidebar */}
                    <nav className={styles.sidebarNav}>
                      <button 
                        onClick={() => setActiveTab('my-learning')} 
                        className={`${styles.navItem} ${activeTab === 'my-learning' ? styles.navItemActive : ''}`}
                      >
                        📚 My Learning
                      </button>
                      <button 
                        onClick={() => setActiveTab('explore')} 
                        className={`${styles.navItem} ${activeTab === 'explore' ? styles.navItemActive : ''}`}
                      >
                        🌐 Course Catalog
                      </button>
                      <button 
                        onClick={() => setActiveTab('events')} 
                        className={`${styles.navItem} ${activeTab === 'events' ? styles.navItemActive : ''}`}
                      >
                        📅 Tech Events
                      </button>
                      <button 
                        onClick={() => setActiveTab('certificates')} 
                        className={`${styles.navItem} ${activeTab === 'certificates' ? styles.navItemActive : ''}`}
                      >
                        🏆 Certificates
                      </button>
                      <button 
                        onClick={() => setActiveTab('security')} 
                        className={`${styles.navItem} ${activeTab === 'security' ? styles.navItemActive : ''}`}
                      >
                        🔒 Security Settings
                      </button>
                    </nav>

                    {/* Main Content Pane */}
                    <main className={styles.mainContentPane}>
                      {coursesError && <div className={styles.errorMessage}>{coursesError}</div>}
                      {coursesLoading && <p className={styles.loadingMessage}>Loading system records...</p>}

                      {/* TAB 1: MY LEARNING */}
                      {activeTab === 'my-learning' && (
                        <div className={styles.tabContentBlock}>
                          <h2 className={styles.tabTitle}>My Active Enrolled Courses</h2>
                          {enrollments.filter(enr => enr.courseId !== null).length === 0 ? (
                            <div className={styles.emptyStateCard}>
                              <p>You are not currently enrolled in any courses.</p>
                              <button onClick={() => setActiveTab('explore')} className={styles.accentActionBtn}>
                                Explore Course Catalog
                              </button>
                            </div>
                          ) : (
                            <div className={styles.enrollmentsGrid}>
                              {enrollments
                                .filter(enr => enr.courseId !== null)
                                .map((enr) => {
                                  const courseObj = (enr.courseId && typeof enr.courseId === 'object') 
                                    ? enr.courseId 
                                    : (courses.find(c => c._id === enr.courseId || c.id === enr.courseId) || {});
                                  const courseIdStr = courseObj._id || courseObj.id;
                                  const isExpanded = expandedCourseId === enr._id;
                                  const progressPercent = enr.progressPercentage ?? enr.progress ?? 0;
                                  const isCompleted = progressPercent === 100;

                                  return (
                                    <div key={enr._id} className={styles.enrollmentCard}>
                                      <div className={styles.enrollmentCardHeader}>
                                        <div>
                                          <h3 className={styles.courseNameTitle}>{courseObj.name || "Loading Course Details..."}</h3>
                                          <p className={styles.courseDescText}>{courseObj.description}</p>
                                        </div>
                                        <div className={styles.enrollmentStatusBadge}>
                                          {isCompleted ? <span className={styles.statusCompleted}>Completed</span> : <span className={styles.statusActive}>In Progress</span>}
                                        </div>
                                      </div>

                                      {/* Progress bar */}
                                      <div className={styles.progressContainer}>
                                        <div className={styles.progressBarWrapper}>
                                          <div 
                                            className={styles.progressBarFill} 
                                            style={{ width: `${progressPercent}%` }}
                                          />
                                        </div>
                                        <span className={styles.progressText}>{progressPercent}% Complete</span>
                                      </div>

                                      {/* Buttons panel */}
                                      <div className={styles.actionsPanel}>
                                        <button 
                                          onClick={() => setExpandedCourseId(isExpanded ? null : enr._id)} 
                                          className={styles.toggleSyllabusBtn}
                                        >
                                          {isExpanded ? '🔒 Hide Syllabus' : '📖 View Syllabus & Topics'}
                                        </button>

                                        {isCompleted && (
                                          <button 
                                            onClick={() => generateCertificate(courseIdStr)}
                                            disabled={actionLoading}
                                            className={styles.goldCertificateBtn}
                                          >
                                            🏆 Claim Certificate
                                          </button>
                                        )}

                                        <button 
                                          onClick={() => cancelEnrollment(enr._id)}
                                          disabled={actionLoading}
                                          className={styles.cancelEnrollmentBtn}
                                        >
                                          Cancel Enrollment
                                        </button>
                                      </div>

                                      {/* Collapsible Syllabus Section */}
                                      {isExpanded && (
                                        <div className={styles.syllabusDrawer}>
                                          <SyllabusViewer 
                                            courseId={courseIdStr} 
                                            enrollmentId={enr._id} 
                                            progress={enr} 
                                            updateEnrollmentProgress={updateEnrollmentProgress} 
                                            fetchModules={fetchModules} 
                                            fetchSubModules={fetchSubModules} 
                                            fetchVideos={fetchVideos} 
                                            fetchAssignments={fetchAssignments}
                                          />
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                            </div>
                          )}
                        </div>
                      )}

                      {/* TAB 2: EXPLORE CATALOG */}
                      {activeTab === 'explore' && (
                        <div className={styles.tabContentBlock}>
                          <h2 className={styles.tabTitle}>Explore Curriculum Catalog</h2>

                          {/* Breadcrumbs Navigation */}
                          <div className={styles.breadcrumbs}>
                            <span 
                              className={`${styles.breadcrumbLink} ${!selectedDept ? styles.breadcrumbActive : ''}`}
                              onClick={() => {
                                setSelectedDept(null);
                                setSelectedCat(null);
                                setSelectedDom(null);
                                setSelectedCourse(null);
                              }}
                            >
                              📂 Catalog Home
                            </span>
                            {selectedDept && (
                              <>
                                <span className={styles.breadcrumbDivider}>➔</span>
                                <span 
                                  className={`${styles.breadcrumbLink} ${!selectedCat ? styles.breadcrumbActive : ''}`}
                                  onClick={() => {
                                    setSelectedCat(null);
                                    setSelectedDom(null);
                                    setSelectedCourse(null);
                                  }}
                                >
                                  🏢 {selectedDept.name}
                                </span>
                              </>
                            )}
                            {selectedCat && (
                              <>
                                <span className={styles.breadcrumbDivider}>➔</span>
                                <span 
                                  className={`${styles.breadcrumbLink} ${!selectedDom ? styles.breadcrumbActive : ''}`}
                                  onClick={() => {
                                    setSelectedDom(null);
                                    setSelectedCourse(null);
                                  }}
                                >
                                  🏷️ {selectedCat.name}
                                </span>
                              </>
                            )}
                            {selectedDom && (
                              <>
                                <span className={styles.breadcrumbDivider}>➔</span>
                                <span 
                                  className={`${styles.breadcrumbLink} ${!selectedCourse ? styles.breadcrumbActive : ''}`}
                                  onClick={() => {
                                    setSelectedCourse(null);
                                  }}
                                >
                                  🌐 {selectedDom.name}
                                </span>
                              </>
                            )}
                            {selectedCourse && (
                              <>
                                <span className={styles.breadcrumbDivider}>➔</span>
                                <span className={`${styles.breadcrumbLink} ${styles.breadcrumbActive}`}>
                                  📘 {selectedCourse.name}
                                </span>
                              </>
                            )}
                          </div>

                          {/* Level 5: Course Syllabus & Detail View */}
                          {selectedCourse ? (
                            <div className={styles.courseDetailsPane}>
                              <div className={styles.courseDetailsHeader}>
                                <div>
                                  <h3 className={styles.courseDetailsName}>{selectedCourse.name}</h3>
                                  <p className={styles.courseDetailsDesc}>{selectedCourse.description}</p>
                                  <div className={styles.courseDetailsMeta}>
                                    <span>⏱ Duration: {selectedCourse.duration || 'Self-paced'}</span>
                                    <span>👤 Instructor: {selectedCourse.instructor || 'LMS Staff'}</span>
                                  </div>
                                </div>
                                <div className={styles.courseDetailsCTA}>
                                  {enrollments.some(e => {
                                    const enrCourseId = e.courseId && typeof e.courseId === 'object' ? e.courseId._id || e.courseId.id : e.courseId;
                                    return enrCourseId === selectedCourse._id || enrCourseId === selectedCourse.id;
                                  }) ? (
                                    <button 
                                      onClick={() => {
                                        const enrolledRecord = enrollments.find(e => {
                                          const enrCourseId = e.courseId && typeof e.courseId === 'object' ? e.courseId._id || e.courseId.id : e.courseId;
                                          return enrCourseId === selectedCourse._id || enrCourseId === selectedCourse.id;
                                        });
                                        if (enrolledRecord) {
                                          setExpandedCourseId(enrolledRecord._id);
                                          setActiveTab('my-learning');
                                        }
                                      }}
                                      className={styles.catalogEnrolledGoBtn}
                                    >
                                      ✓ Enrolled (Go to Study Room)
                                    </button>
                                  ) : (
                                    <button 
                                      onClick={async () => {
                                        const res = await enrollInCourse(selectedCourse._id);
                                        if (res?.success) {
                                          setSelectedCourse(null);
                                          setActiveTab('my-learning');
                                        }
                                      }}
                                      disabled={actionLoading}
                                      className={styles.catalogEnrollBtnLarge}
                                    >
                                      Enroll Now
                                    </button>
                                  )}
                                </div>
                              </div>

                              <div className={styles.courseCurriculumSection}>
                                <SyllabusViewer 
                                  courseId={selectedCourse._id || selectedCourse.id} 
                                  enrollmentId={
                                    (enrollments.find(e => {
                                      const enrCourseId = e.courseId && typeof e.courseId === 'object' ? e.courseId._id || e.courseId.id : e.courseId;
                                      return enrCourseId === selectedCourse._id || enrCourseId === selectedCourse.id;
                                    }))?._id
                                  } 
                                  progress={
                                    enrollments.find(e => {
                                      const enrCourseId = e.courseId && typeof e.courseId === 'object' ? e.courseId._id || e.courseId.id : e.courseId;
                                      return enrCourseId === selectedCourse._id || enrCourseId === selectedCourse.id;
                                    })
                                  } 
                                  updateEnrollmentProgress={updateEnrollmentProgress} 
                                  fetchModules={fetchModules} 
                                  fetchSubModules={fetchSubModules} 
                                  fetchVideos={fetchVideos} 
                                  fetchAssignments={fetchAssignments}
                                />
                              </div>
                            </div>
                          ) : selectedDom ? (
                            /* Level 4: Courses list under Domain */
                            <div>
                              <div className={styles.hierarchyViewTitle}>
                                <h3>Available Courses under: <strong>{selectedDom.name}</strong></h3>
                                <button className={styles.backButtonMini} onClick={() => setSelectedDom(null)}>🔙 Back to Domains</button>
                              </div>
                              {(() => {
                                const activeDomId = selectedDom._id || selectedDom.id;
                                const domainTrackIds = (tracks || [])
                                  .filter(t => t.domainId === activeDomId)
                                  .map(t => t._id || t.id);
                                
                                const filteredCourses = courses.filter(c => {
                                  const cTrackId = c.trackId && typeof c.trackId === 'object' ? c.trackId._id || c.trackId.id : c.trackId;
                                  return domainTrackIds.includes(cTrackId) || c.domainId === activeDomId;
                                });

                                return filteredCourses.length === 0 ? (
                                  <div className={styles.emptyHierarchyState}>
                                    <p>No courses are currently registered under this domain.</p>
                                  </div>
                                ) : (
                                  <div className={styles.coursesGrid}>
                                    {filteredCourses.map((course) => {
                                      const isEnrolled = enrollments.some(e => {
                                        const enrCourseId = e.courseId && typeof e.courseId === 'object' ? e.courseId._id || e.courseId.id : e.courseId;
                                        return enrCourseId === course._id || enrCourseId === course.id;
                                      });
                                      return (
                                        <div key={course._id} className={styles.courseExploreCard} onClick={() => setSelectedCourse(course)}>
                                          <div className={styles.exploreCardBody}>
                                            <h3 className={styles.exploreCourseTitle}>{course.name}</h3>
                                            <p className={styles.exploreCourseDesc}>{course.description}</p>
                                            <div className={styles.exploreCourseMeta}>
                                              <span>⏱ {course.duration || 'Self-paced'}</span>
                                              <span>👤 {course.instructor || 'LMS Staff'}</span>
                                            </div>
                                          </div>
                                          <div className={styles.cardFooterActions}>
                                            <span className={styles.viewDetailsBtn}>View Syllabus & Lectures ➜</span>
                                            {isEnrolled && <span className={styles.badgeEnrolledSmall}>✓ Enrolled</span>}
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                );
                              })()}
                            </div>
                          ) : selectedCat ? (
                            /* Level 3: Domains list under Category */
                            <div>
                              <div className={styles.hierarchyViewTitle}>
                                <h3>Select Study Domain in: <strong>{selectedCat.name}</strong></h3>
                                <button className={styles.backButtonMini} onClick={() => setSelectedCat(null)}>🔙 Back to Categories</button>
                              </div>
                              {domains.filter(dom => dom.categoryId === selectedCat._id || dom.categoryId === selectedCat.id).length === 0 ? (
                                <div className={styles.emptyHierarchyState}>
                                  <p>No domains registered under this category.</p>
                                </div>
                              ) : (
                                <div className={styles.hierarchyGrid}>
                                  {domains
                                    .filter(dom => dom.categoryId === selectedCat._id || dom.categoryId === selectedCat.id)
                                    .map((dom, index) => {
                                      const courseCount = courses.filter(c => c.domainId === dom._id || c.domainId === dom.id).length;
                                      const hue = (index * 45) % 360;
                                      const bgGradient = `linear-gradient(135deg, hsl(${hue}, 85%, 95%) 0%, hsl(${hue}, 80%, 90%) 100%)`;
                                      const textAccent = `hsl(${hue}, 70%, 25%)`;

                                      return (
                                        <div 
                                          key={dom._id || dom.id} 
                                          className={styles.hierarchyCard} 
                                          style={{ background: bgGradient }}
                                          onClick={() => setSelectedDom(dom)}
                                        >
                                          <span className={styles.hierarchyCardIcon} style={{ color: textAccent }}>🌐</span>
                                          <h4 className={styles.hierarchyCardTitle} style={{ color: textAccent }}>{dom.name}</h4>
                                          <p className={styles.hierarchyCardDesc}>{dom.description || 'Explore learning tracks.'}</p>
                                          <span className={styles.hierarchyCardCountBadge} style={{ background: textAccent, color: '#fff' }}>
                                            {courseCount} Course{courseCount === 1 ? '' : 's'}
                                          </span>
                                        </div>
                                      );
                                    })}
                                </div>
                              )}
                            </div>
                          ) : selectedDept ? (
                            /* Level 2: Categories list under Department */
                            <div>
                              <div className={styles.hierarchyViewTitle}>
                                <h3>Select Learning Category in: <strong>{selectedDept.name}</strong></h3>
                                <button className={styles.backButtonMini} onClick={() => setSelectedDept(null)}>🔙 Back to Departments</button>
                              </div>
                              {categories.filter(cat => cat.departmentId === selectedDept._id || cat.departmentId === selectedDept.id).length === 0 ? (
                                <div className={styles.emptyHierarchyState}>
                                  <p>No categories registered under this department.</p>
                                </div>
                              ) : (
                                <div className={styles.hierarchyGrid}>
                                  {categories
                                    .filter(cat => cat.departmentId === selectedDept._id || cat.departmentId === selectedDept.id)
                                    .map((cat, index) => {
                                      const domainCount = domains.filter(dom => dom.categoryId === cat._id || dom.categoryId === cat.id).length;
                                      const hue = (index * 60 + 120) % 360;
                                      const bgGradient = `linear-gradient(135deg, hsl(${hue}, 80%, 95%) 0%, hsl(${hue}, 75%, 88%) 100%)`;
                                      const textAccent = `hsl(${hue}, 75%, 25%)`;

                                      return (
                                        <div 
                                          key={cat._id || cat.id} 
                                          className={styles.hierarchyCard} 
                                          style={{ background: bgGradient }}
                                          onClick={() => setSelectedCat(cat)}
                                        >
                                          <span className={styles.hierarchyCardIcon} style={{ color: textAccent }}>🏷️</span>
                                          <h4 className={styles.hierarchyCardTitle} style={{ color: textAccent }}>{cat.name}</h4>
                                          <p className={styles.hierarchyCardDesc}>{cat.description || 'Structured learning curriculums.'}</p>
                                          <span className={styles.hierarchyCardCountBadge} style={{ background: textAccent, color: '#fff' }}>
                                            {domainCount} Domain{domainCount === 1 ? '' : 's'}
                                          </span>
                                        </div>
                                      );
                                    })}
                                </div>
                              )}
                            </div>
                          ) : (
                            /* Level 1: All Departments list */
                            <div>
                              <div className={styles.hierarchyViewTitle}>
                                <h3>Select Department</h3>
                              </div>
                              {departments.length === 0 ? (
                                <div className={styles.emptyHierarchyState}>
                                  <p>Loading departments...</p>
                                </div>
                              ) : (
                                <div className={styles.hierarchyGrid}>
                                  {departments.map((dept, index) => {
                                    const catCount = categories.filter(cat => cat.departmentId === dept._id || cat.departmentId === dept.id).length;
                                    const hue = (index * 90 + 200) % 360;
                                    const bgGradient = `linear-gradient(135deg, hsl(${hue}, 80%, 96%) 0%, hsl(${hue}, 75%, 90%) 100%)`;
                                    const textAccent = `hsl(${hue}, 75%, 25%)`;

                                    return (
                                      <div 
                                        key={dept._id || dept.id} 
                                        className={styles.hierarchyCard} 
                                        style={{ background: bgGradient }}
                                        onClick={() => setSelectedDept(dept)}
                                      >
                                        <span className={styles.hierarchyCardIcon} style={{ color: textAccent }}>🏢</span>
                                        <h4 className={styles.hierarchyCardTitle} style={{ color: textAccent }}>{dept.name}</h4>
                                        <p className={styles.hierarchyCardDesc}>{dept.description || 'Specialized learning departments.'}</p>
                                        <span className={styles.hierarchyCardCountBadge} style={{ background: textAccent, color: '#fff' }}>
                                          {catCount} Categor{catCount === 1 ? 'y' : 'ies'}
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* TAB 3: EVENTS */}
                      {activeTab === 'events' && (
                        <div className={styles.tabContentBlock}>
                          <h2 className={styles.tabTitle}>Available Technology Events</h2>
                          <div className={styles.eventsGrid}>
                            {events.map((event) => {
                              const isRegistered = myEvents.some(me => me._id === event._id || me.id === event._id || me._id === event.id || me.id === event.id);

                              return (
                                <div key={event._id || event.id} className={styles.eventCard}>
                                  <div className={styles.eventCardHeader}>
                                    <h3 className={styles.eventTitle}>{event.title}</h3>
                                    <span className={styles.eventDate}>📅 {event.date}</span>
                                  </div>
                                  <p className={styles.eventDesc}>{event.description}</p>
                                  <div className={styles.eventMeta}>
                                    <span>📍 {event.location || 'Online'}</span>
                                    {isRegistered ? (
                                      <span className={styles.eventRegisteredBadge}>✓ Registered</span>
                                    ) : (
                                      <button 
                                        onClick={() => registerForEvent(event._id || event.id)} 
                                        disabled={actionLoading}
                                        className={styles.eventRegisterBtn}
                                      >
                                        Register Now
                                      </button>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* TAB 4: CERTIFICATES */}
                      {activeTab === 'certificates' && (
                        <div className={styles.tabContentBlock}>
                          <h2 className={styles.tabTitle}>My Earned Credentials</h2>
                          {certificates.length === 0 ? (
                            <div className={styles.emptyStateCard}>
                              <p>No certificates earned yet. Finish a course syllabus to 100% to generate yours.</p>
                            </div>
                          ) : (
                            <div className={styles.certificatesGrid}>
                              {certificates.map((cert) => {
                                const courseObj = courses.find(c => c._id === cert.courseId || c.id === cert.courseId) || {};
                                return (
                                  <div key={cert._id} className={styles.certificateCard}>
                                    <div className={styles.certBorder}>
                                      <span className={styles.certBadge}>🏆</span>
                                      <h3 className={styles.certHeading}>Certificate of Completion</h3>
                                      <p className={styles.certText}>This is proud evidence that the student has completed</p>
                                      <h4 className={styles.certCourseName}>{courseObj.name || "LMS Training Course"}</h4>
                                      <p className={styles.certMeta}>Issued on: {cert.issueDate ? new Date(cert.issueDate).toLocaleDateString() : 'N/A'}</p>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}

                      {/* TAB 5: SECURITY SETTINGS */}
                      {activeTab === 'security' && (
                        <div className={styles.tabContentBlock}>
                          <h2 className={styles.tabTitle}>Account Security</h2>
                          <div className={styles.securityFormCard}>
                            <form onSubmit={onPasswordResetSubmit}>
                              {message.text && (
                                <div style={{ 
                                  padding: '0.75rem 1rem', 
                                  borderRadius: '6px', 
                                  marginBottom: '1.5rem', 
                                  fontSize: '0.85rem', 
                                  fontWeight: '500', 
                                  background: message.type === 'success' ? '#d1fae5' : '#fee2e2', 
                                  color: message.type === 'success' ? '#065f46' : '#991b1b' 
                                }}>
                                  {message.text}
                                </div>
                              )}
                              
                              <div className={styles.formGroup} style={{ marginBottom: '1.25rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.875rem', fontWeight: '600' }}>Current Password</label>
                                <input 
                                  type="password" 
                                  placeholder="Confirm current password" 
                                  value={password} 
                                  onChange={e => setPassword(e.target.value)} 
                                  required 
                                  style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '6px' }} 
                                />
                              </div>

                              <div className={styles.formGroup} style={{ marginBottom: '1.75rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.35rem', fontSize: '0.875rem', fontWeight: '600' }}>New Secure Password</label>
                                <input 
                                  type="password" 
                                  placeholder="Create new secure password" 
                                  value={newPassword} 
                                  onChange={e => setNewPassword(e.target.value)} 
                                  required 
                                  style={{ width: '100%', padding: '0.65rem', border: '1px solid #cbd5e1', borderRadius: '6px' }} 
                                />
                              </div>

                              <button 
                                type="submit" 
                                disabled={authLoading} 
                                className={styles.accentActionBtn}
                                style={{ width: '100%' }}
                              >
                                {authLoading ? 'Updating security settings...' : 'Update Password'}
                              </button>
                            </form>
                          </div>
                        </div>
                      )}
                    </main>
                  </div>
                </div>
              )}
            </UserCourseStore>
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

                  <button type="submit" disabled={authLoading} style={{ width: '100%', padding: '0.75rem', background: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                    {authLoading ? 'Authenticating...' : 'Authenticate Profile'}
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

                  <button type="submit" disabled={authLoading} style={{ width: '100%', padding: '0.75rem', background: '#d97706', color: '#ffffff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: '600' }}>
                    {authLoading ? 'Processing updates...' : 'Update Password & Enter Dashboard'}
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

// Interactive Multiple-Choice Quiz Player Component
function InteractiveQuizPlayer({ title, questions, maxMarks }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = React.useState(0);
  const [selectedAnswers, setSelectedAnswers] = React.useState({}); // { qIndex: 'OptionKey' }
  const [tempSelected, setTempSelected] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);

  if (!Array.isArray(questions) || questions.length === 0) {
    return <p style={{ fontSize: '0.8rem', color: '#ef4444' }}>Error: Quiz has no questions.</p>;
  }

  const currentQuestion = questions[currentQuestionIndex];

  const handleNext = () => {
    if (!tempSelected) {
      alert("Please select an option before proceeding!");
      return;
    }
    
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestionIndex]: tempSelected
    }));

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTempSelected(selectedAnswers[currentQuestionIndex + 1] || '');
    } else {
      setSubmitted(true);
    }
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
      setTempSelected(selectedAnswers[currentQuestionIndex - 1] || '');
    }
  };

  const handleRetake = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setTempSelected('');
    setSubmitted(false);
  };

  let score = 0;
  if (submitted) {
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        score += 1;
      }
    });
  }

  return (
    <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #cbd5e1', marginBottom: '0.75rem', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setIsOpen(!isOpen)}>
        <strong style={{ fontSize: '0.875rem', color: '#1e1b4b', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          🏆 {title}
        </strong>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.7rem', background: '#dbeafe', color: '#1e40af', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: '600' }}>
            Interactive Quiz
          </span>
          <button type="button" style={{ background: 'none', border: 'none', color: '#4f46e5', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold' }}>
            {isOpen ? 'Collapse ▴' : 'Start / Open ▾'}
          </button>
        </div>
      </div>

      {isOpen && (
        <div style={{ marginTop: '1rem', borderTop: '1px dashed #cbd5e1', paddingTop: '1rem' }}>
          {!submitted ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b' }}>
                  Question {currentQuestionIndex + 1} of {questions.length}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                  Marks: {Math.round(maxMarks / questions.length)} each
                </span>
              </div>

              <p style={{ fontSize: '0.85rem', fontWeight: '700', color: '#334155', marginBottom: '1rem' }}>
                {currentQuestion.question}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.25rem' }}>
                {Object.entries(currentQuestion.options || {}).map(([key, text]) => {
                  const isChecked = tempSelected === key;
                  return (
                    <label 
                      key={key} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.6rem', 
                        padding: '0.6rem 0.8rem', 
                        border: isChecked ? '1px solid #6366f1' : '1px solid #e2e8f0', 
                        background: isChecked ? 'rgba(99, 102, 241, 0.05)' : '#ffffff', 
                        borderRadius: '6px', 
                        cursor: 'pointer', 
                        fontSize: '0.8rem',
                        transition: 'all 0.2s ease-in-out'
                      }}
                    >
                      <input 
                        type="radio" 
                        name={`q-${currentQuestionIndex}`} 
                        checked={isChecked} 
                        onChange={() => setTempSelected(key)} 
                        style={{ cursor: 'pointer' }}
                      />
                      <span><strong>{key}.</strong> {text}</span>
                    </label>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <button 
                  type="button" 
                  onClick={handleBack} 
                  disabled={currentQuestionIndex === 0} 
                  style={{ border: '1px solid #cbd5e1', background: '#ffffff', color: '#475569', padding: '0.4rem 0.8rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', cursor: currentQuestionIndex === 0 ? 'not-allowed' : 'pointer', opacity: currentQuestionIndex === 0 ? 0.5 : 1 }}
                >
                  ◀ Previous
                </button>
                <button 
                  type="button" 
                  onClick={handleNext} 
                  style={{ border: 'none', background: '#4f46e5', color: '#ffffff', padding: '0.4rem 1rem', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}
                >
                  {currentQuestionIndex === questions.length - 1 ? 'Submit Quiz' : 'Next Question ▶'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '1rem', borderRadius: '6px', textAlign: 'center', marginBottom: '1.25rem' }}>
                <h5 style={{ margin: '0 0 0.25rem 0', color: '#166534', fontSize: '1rem', fontWeight: 'bold' }}>Quiz Completed!</h5>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#166534' }}>
                  Score: <strong>{score}</strong> out of <strong>{questions.length}</strong> correct ({Math.round((score / questions.length) * 100)}%)
                </p>
              </div>

              <h6 style={{ margin: '0 0 0.75rem 0', fontSize: '0.85rem', color: '#475569', fontWeight: '700' }}>Review Answers:</h6>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.25rem' }}>
                {questions.map((q, qIdx) => {
                  const userAns = selectedAnswers[qIdx];
                  const isCorrect = userAns === q.correctAnswer;
                  return (
                    <div key={qIdx} style={{ border: '1px solid #e2e8f0', padding: '0.75rem', borderRadius: '6px', background: '#ffffff' }}>
                      <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.8rem', fontWeight: '700', color: '#1e293b' }}>
                        Q{qIdx + 1}. {q.question}
                      </p>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', margin: '0.5rem 0' }}>
                        {Object.entries(q.options || {}).map(([optKey, optText]) => {
                          let optStyle = { fontSize: '0.75rem', color: '#475569', padding: '0.25rem 0.5rem', borderRadius: '4px' };
                          
                          if (optKey === q.correctAnswer) {
                            optStyle = { ...optStyle, background: '#dcfce7', color: '#15803d', fontWeight: 'bold' };
                          } else if (optKey === userAns && !isCorrect) {
                            optStyle = { ...optStyle, background: '#fee2e2', color: '#b91c1c', textDecoration: 'line-through' };
                          }

                          return (
                            <div key={optKey} style={optStyle}>
                              <span><strong>{optKey}.</strong> {optText}</span>
                              {optKey === q.correctAnswer && <span style={{ marginLeft: '0.4rem', fontSize: '0.7rem' }}>✓ (Correct Answer)</span>}
                              {optKey === userAns && !isCorrect && <span style={{ marginLeft: '0.4rem', fontSize: '0.7rem' }}>✗ (Your Selection)</span>}
                            </div>
                          );
                        })}
                      </div>

                      <div style={{ marginTop: '0.5rem', background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', borderLeft: '3px solid #6366f1', fontSize: '0.75rem', color: '#4f46e5' }}>
                        <strong>Explanation:</strong> {q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>

              <button 
                type="button" 
                onClick={handleRetake} 
                style={{ border: 'none', background: '#4f46e5', color: '#ffffff', padding: '0.5rem 1rem', borderRadius: '6px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', width: '100%' }}
              >
                Retake Quiz
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Collapsible Syllabus & Progress Interactive Component
function SyllabusViewer({ courseId, enrollmentId, progress, updateEnrollmentProgress, fetchModules, fetchSubModules, fetchVideos, fetchAssignments }) {
  const [modulesList, setModulesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState(null);
  const [subModuleData, setSubModuleData] = useState({}); 
  const [contentData, setContentData] = useState({}); 

  useEffect(() => {
    if (!courseId) {
      setLoading(false);
      return;
    }
    let active = true;
    fetchModules(courseId).then(mods => {
      if (active) {
        setModulesList(mods);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [courseId, fetchModules]);

  const toggleModule = async (moduleId) => {
    if (expandedModule === moduleId) {
      setExpandedModule(null);
      return;
    }
    setExpandedModule(moduleId);
    if (!subModuleData[moduleId]) {
      const subs = await fetchSubModules(moduleId);
      setSubModuleData(prev => ({ ...prev, [moduleId]: subs }));
      
      const assigns = await fetchAssignments(moduleId);
      setContentData(prev => ({ 
        ...prev, 
        [`assignments_${moduleId}`]: assigns 
      }));
    }
  };

  const expandSubModule = async (subModuleId, moduleId) => {
    if (!contentData[subModuleId]) {
      const vids = await fetchVideos(subModuleId);
      setContentData(prev => ({ 
        ...prev, 
        [subModuleId]: { videos: vids } 
      }));
    } else {
      setContentData(prev => {
        const copy = { ...prev };
        delete copy[subModuleId];
        return copy;
      });
    }
  };

  if (loading) {
    return <p style={{ fontSize: '0.875rem', color: '#64748b', padding: '0.5rem 0' }}>Loading syllabus curriculum...</p>;
  }

  return (
    <div style={{ marginTop: '1rem', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
      <h4 style={{ margin: '0 0 1rem 0', fontSize: '1rem', color: '#1e293b', fontWeight: '700' }}>📚 Course Curriculum</h4>
      
      {!enrollmentId && (
        <div style={{
          background: '#fffbeb',
          border: '1px solid #fef3c7',
          padding: '0.75rem 1rem',
          borderRadius: '6px',
          marginBottom: '1rem',
          color: '#b45309',
          fontSize: '0.85rem',
          fontWeight: '500',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.02)'
        }}>
          🔒 <strong>Access Locked:</strong> Please enroll in this course to unlock modules, assignments, and quizzes.
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {modulesList.map((mod) => {
          const isExpanded = expandedModule === (mod._id || mod.id);
          const subModules = subModuleData[mod._id || mod.id] || [];
          const assignments = contentData[`assignments_${mod._id || mod.id}`] || [];

          return (
            <div key={mod._id || mod.id} style={{ border: '1px solid #e2e8f0', borderRadius: '6px', overflow: 'hidden' }}>
              <div 
                onClick={() => {
                  if (!enrollmentId) {
                    alert('Please enroll in this course to access its modules, assignments, and quizzes.');
                    return;
                  }
                  toggleModule(mod._id || mod.id);
                }}
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  background: enrollmentId ? '#f8fafc' : '#f1f5f9', 
                  padding: '0.75rem 1rem', 
                  cursor: enrollmentId ? 'pointer' : 'not-allowed', 
                  fontWeight: '600', 
                  fontSize: '0.9rem', 
                  color: enrollmentId ? '#334155' : '#64748b',
                  opacity: enrollmentId ? 1 : 0.8,
                  userSelect: 'none'
                }}
              >
                <span>{enrollmentId ? '📦' : '🔒'} Module: {mod.name}</span>
                <span>{enrollmentId ? (isExpanded ? '▼' : '▶') : '🔒'}</span>
              </div>
              
              {isExpanded && (
                <div style={{ padding: '1rem', background: '#ffffff', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  
                  {/* Sub-Modules / Topics */}
                  <div>
                    <h5 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Topics:</h5>
                    {subModules.length === 0 ? (
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>No topics registered under this module.</p>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {subModules.map((sm) => {
                          const content = contentData[sm._id || sm.id];
                          const isSubModuleExpanded = !!content;
                          const isCompleted = progress?.completedSubModules?.includes(sm._id || sm.id);

                          return (
                            <div key={sm._id || sm.id} style={{ border: '1px solid #f1f5f9', borderRadius: '4px', padding: '0.5rem' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <input 
                                    type="checkbox" 
                                    checked={!!isCompleted} 
                                    onChange={() => enrollmentId ? updateEnrollmentProgress(enrollmentId, sm._id || sm.id) : null}
                                    disabled={!enrollmentId}
                                    style={{ cursor: enrollmentId ? 'pointer' : 'default', width: '1.1rem', height: '1.1rem' }}
                                  />
                                  <span style={{ fontSize: '0.875rem', fontWeight: '600', color: '#1e293b' }}>
                                    {sm.name.split(':')[1]?.toUpperCase() || sm.name}
                                  </span>
                                </div>
                                <button 
                                  onClick={() => expandSubModule(sm._id || sm.id, mod._id || mod.id)}
                                  style={{ border: 'none', background: '#f1f5f9', color: '#475569', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer' }}
                                >
                                  {isSubModuleExpanded ? 'Hide Lectures' : 'View Lectures'}
                                </button>
                              </div>

                              {isSubModuleExpanded && (
                                <div style={{ marginTop: '0.5rem', padding: '0.5rem 0.5rem 0 0.5rem', borderTop: '1px dashed #e2e8f0' }}>
                                  <strong style={{ fontSize: '0.8rem', color: '#475569' }}>📹 Video Content:</strong>
                                  {content.videos?.length === 0 ? (
                                    <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.8rem', color: '#94a3b8' }}>No lectures available.</p>
                                  ) : (
                                    <ul style={{ margin: '0.25rem 0 0 0', paddingLeft: '1.25rem', fontSize: '0.8rem', color: '#334155' }}>
                                      {content.videos?.map((vid, vIdx) => (
                                        <li key={vIdx} style={{ marginBottom: '0.25rem' }}>
                                          <a href={vid.videoUrl} target="_blank" rel="noreferrer" style={{ color: '#2563eb', textDecoration: 'none' }}>
                                            📹 {vid.title} (Open Video Link)
                                          </a>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Assignments and Quizzes */}
                  {assignments.length > 0 && (
                    <div style={{ borderTop: '1px dashed #e2e8f0', paddingTop: '0.75rem' }}>
                      <h5 style={{ margin: '0 0 0.5rem 0', fontSize: '0.85rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase' }}>Practice Assignments & Quizzes:</h5>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.5rem' }}>
                        {assignments.map((assign, aIdx) => {
                          const isQuiz = assign.title.toLowerCase().includes('quiz');
                          let quizQuestions = null;
                          try {
                            if (isQuiz && assign.description) {
                              quizQuestions = JSON.parse(assign.description);
                            }
                          } catch (e) {
                            quizQuestions = null;
                          }

                          if (isQuiz && Array.isArray(quizQuestions)) {
                            return (
                              <InteractiveQuizPlayer 
                                key={aIdx} 
                                title={assign.title} 
                                questions={quizQuestions} 
                                maxMarks={assign.maxMarks || 100} 
                              />
                            );
                          }

                          return (
                            <div key={aIdx} style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '6px', border: '1px solid #e2e8f0', textAlign: 'left' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                                <strong style={{ fontSize: '0.85rem', color: '#334155' }}>
                                  {isQuiz ? '🏆 ' : '📝 '} {assign.title}
                                </strong>
                                <span style={{ fontSize: '0.75rem', background: '#e0f2fe', color: '#0369a1', padding: '0.1rem 0.4rem', borderRadius: '4px', fontWeight: '600' }}>
                                  Max Marks: {assign.maxMarks || 100}
                                </span>
                              </div>
                              <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', whiteSpace: 'pre-line', lineHeight: '1.4' }}>
                                {assign.description}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}