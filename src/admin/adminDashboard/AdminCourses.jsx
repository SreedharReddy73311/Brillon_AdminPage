import React, { useState, useEffect } from 'react';
import AdminCourseDataStore from './AdminCourseDataStore'; // Path adjusted to your data store layout
import styles from '../adminDashboardcss/AdminUsers.module.css'; // Reusing your high-quality centralized dashboard design system

export default function AdminCourses({ token, theme }) {
  // Navigation drop-down trace states
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedModule, setSelectedModule] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // 🌟 State management for Editing Course Modal Popup
  const [editingCourse, setEditingCourse] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [editInstructor, setEditInstructor] = useState('');
  const [editStatus, setEditStatus] = useState('active');

  // Dynamic Style Variables based on Active Theme
  const isDark = theme === 'dark';
  
  const cardStyle = {
    backgroundColor: isDark ? '#1e293b' : '#ffffff',
    color: isDark ? '#f8fafc' : '#0f172a',
    border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
    boxShadow: isDark ? '0 4px 6px -1px rgba(0,0,0,0.5)' : '0 1px 3px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease'
  };

  const textStyle = { color: isDark ? '#f8fafc' : '#0f172a' };
  const subTextStyle = { color: isDark ? '#94a3b8' : '#64748b' };
  const inputBg = isDark ? '#334155' : '#ffffff';
  const inputTextColor = isDark ? '#f8fafc' : '#0f172a';

  return (
    <AdminCourseDataStore token={token}>
      {({
        courses,
        modules,
        subModules,
        videos,
        loading,
        fetchCourses,
        fetchModules,
        fetchSubModules,
        // Assuming your backend supports standard PUT/DELETE content modifications
        // directly at BASE_URL/content/courses/:id matching the structural endpoint context
      }) => {
        
        useEffect(() => {
          fetchCourses();
        }, [fetchCourses]);

        // 🌟 HANDLER: Opens up the popup modal with prefilled data values
        const handleEditClick = (course) => {
          setEditingCourse(course);
          setEditName(course.name || '');
          setEditDescription(course.description || '');
          setEditDuration(course.duration || '');
          setEditInstructor(course.instructor || 'Staff');
          setEditStatus(course.status || 'active');
        };

        // 🌟 HANDLER: Save course modifications
        const handleUpdateSubmit = async (e) => {
          e.preventDefault();
          if (!editingCourse) return;

          try {
            const response = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/courses/${editingCourse._id}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                name: editName,
                description: editDescription,
                duration: editDuration,
                instructor: editInstructor,
                status: editStatus
              })
            });

            if (response.ok) {
              alert("✏️ Course metadata updated successfully!");
              setEditingCourse(null);
              fetchCourses(); // Instantly sync directory row updates
            } else {
              const data = await response.json();
              alert(`✕ Update Failed: ${data.error || 'Server error.'}`);
            }
          } catch (err) {
            console.error(err);
            alert("✕ Network failure during update operation.");
          }
        };

        // 🌟 HANDLER: Delete Course record
        const handleDeleteClick = async (courseId, courseName) => {
          if (window.confirm(`Are you absolutely sure you want to permanently remove the course: "${courseName}"?`)) {
            try {
              const response = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/content/courses/${courseId}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${token}`
                }
              });

              if (response.ok) {
                alert("🗑️ Course removed successfully from registry!");
                fetchCourses(); // Sync listings array view layout
              } else {
                alert("✕ Deletion failed. Ensure no modules remain linked to this structural course entity.");
              }
            } catch (err) {
              console.error(err);
              alert("✕ Network failure during deletion sequence.");
            }
          }
        };

        return (
          <div className={styles.wrapper}>
            
            {/* 1. HIERARCHY SUMMARY METRICS GRID ROW */}
            <div className={styles.metricsRowGrid}>
              <div className={styles.summaryMetricCard} style={cardStyle}>
                <div className={styles.metricCardLabel} style={subTextStyle}>IT / NON-IT STREAMS</div>
                <div className={styles.metricCardValue} style={textStyle}>{courses.length || 0}</div>
                <span style={{ color: '#38bdf8', fontSize: '0.875rem', fontWeight: '500' }}>Click to view table</span>
              </div>

              <div className={styles.summaryMetricCard} style={cardStyle}>
                <div className={styles.metricCardLabel} style={subTextStyle}>SUB COURSES</div>
                <div className={styles.metricCardValue} style={textStyle}>{modules.length || 0}</div>
                <span style={{ color: '#38bdf8', fontSize: '0.875rem', fontWeight: '500' }}>Click to view table</span>
              </div>

              <div className={styles.summaryMetricCard} style={cardStyle}>
                <div className={styles.metricCardLabel} style={subTextStyle}>SSUB COURSES</div>
                <div className={styles.metricCardValue} style={textStyle}>{subModules.length || 0}</div>
                <span style={{ color: '#38bdf8', fontSize: '0.875rem', fontWeight: '500' }}>Click to view table</span>
              </div>

              <div className={styles.summaryMetricCard} style={cardStyle}>
                <div className={styles.metricCardLabel} style={subTextStyle}>SUB SUB BRANCHES</div>
                <div className={styles.metricCardValue} style={textStyle}>{videos.length || 0}</div>
                <span style={{ color: '#38bdf8', fontSize: '0.875rem', fontWeight: '500' }}>Click to view table</span>
              </div>
            </div>

            {/* 2. REAL DIRECTORY DATA TABLE DISPLAY CARD */}
            <div className={styles.card} style={cardStyle}>
              <div className={styles.cardHeadingFlexSpace} style={{ marginBottom: '1.5rem' }}>
                <h3 className={styles.title} style={{ margin: 0, ...textStyle }}>All Managed Nodes: departments</h3>
                <span style={{ backgroundColor: isDark ? '#1e293b' : '#f1f5f9', color: '#0284c7', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
                  {courses.length} items verified
                </span>
              </div>

              <div className={styles.tableScrollerOverflowContainer}>
                <table className={styles.directoryBaseTable} style={{ color: inputTextColor }}>
                  <thead>
                    <tr style={{ borderBottom: isDark ? '2px solid #475569' : '2px solid #cbd5e1' }}>
                      <th style={textStyle}>#</th>
                      <th style={textStyle}>TITLE STRUCTURAL NAME</th>
                      <th style={textStyle}>DATABASE UNIQUE ID</th>
                      <th style={textStyle}>OBJECT MODEL TYPE</th>
                      <th style={textStyle}>STATUS</th>
                      <th style={{ textAlign: 'center', ...textStyle }}>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course, index) => (
                      <tr key={course._id || index} style={{ borderBottom: isDark ? '1px solid #334155' : '1px solid #f1f5f9' }} className={index % 2 === 0 ? '' : (isDark ? styles.tableRowDarkZebra : styles.tableRowZebraBg)}>
                        <td style={subTextStyle}>{index + 1}</td>
                        <td className={styles.boldRowCellText} style={textStyle}>{course.name || 'N/A'}</td>
                        <td className={styles.monospaceIdRowCell} style={{ color: isDark ? '#38bdf8' : '#0284c7' }}>{course._id || 'N/A'}</td>
                        <td>
                          <span style={{ backgroundColor: isDark ? '#334155' : '#e0f2fe', color: isDark ? '#38bdf8' : '#0369a1', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700' }}>
                            DEPARTMENT
                          </span>
                        </td>
                        <td>
                          <span style={{ backgroundColor: course.status === 'inactive' ? '#fee2e2' : '#bbf7d0', color: course.status === 'inactive' ? '#991b1b' : '#15803d', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '700' }}>
                            {course.status ? course.status.toUpperCase() : 'LIVE'}
                          </span>
                        </td>
                        <td>
                          <div className={styles.managementActionsBtnFlex}>
                            {/* 🌟 CONNECTED: Inline Edit Action Trigger Button */}
                            <button 
                              type="button" 
                              onClick={() => handleEditClick(course)} 
                              className={styles.btnActionEditInline}
                            >
                              ✏️ Edit
                            </button>
                            {/* 🌟 CONNECTED: Inline Delete Action Trigger Button */}
                            <button 
                              type="button" 
                              onClick={() => handleDeleteClick(course._id, course.name)} 
                              className={styles.btnActionDeleteInline}
                            >
                              🗑 Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3. 🌟 FULL SCREEN OVERLAY POPUP MODAL: UPDATE COURSE DETAILS */}
            {editingCourse && (
              <div className={styles.modalFixedOverlayContainer}>
                <div className={styles.modalFormContentBox} style={{ ...cardStyle, width: '100%', maxWidth: '600px' }}>
                  <div className={styles.cardHeadingFlexSpace} style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ margin: 0, ...textStyle }}>Update Course Details</h3>
                    <button 
                      type="button" 
                      onClick={() => setEditingCourse(null)} 
                      style={{ background: 'none', border: 'none', color: isDark ? '#94a3b8' : '#64748b', cursor: 'pointer', fontWeight: '600' }}
                    >
                      [ Close Panel ]
                    </button>
                  </div>

                  <form onSubmit={handleUpdateSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div className={styles.formGroup}>
                      <label className={styles.label} style={textStyle}>Course Name</label>
                      <input type="text" className={styles.input} style={{ backgroundColor: inputBg, color: inputTextColor }} value={editName} onChange={(e) => setEditName(e.target.value)} required />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} style={textStyle}>Description</label>
                      <input type="text" className={styles.input} style={{ backgroundColor: inputBg, color: inputTextColor }} value={editDescription} onChange={(e) => setEditDescription(e.target.value)} required />
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div className={styles.formGroup} style={{ flex: 1 }}>
                        <label className={styles.label} style={textStyle}>Duration</label>
                        <input type="text" className={styles.input} style={{ backgroundColor: inputBg, color: inputTextColor }} value={editDuration} onChange={(e) => setEditDuration(e.target.value)} placeholder="e.g. 4 Weeks" required />
                      </div>

                      <div className={styles.formGroup} style={{ flex: 1 }}>
                        <label className={styles.label} style={textStyle}>Instructor</label>
                        <input type="text" className={styles.input} style={{ backgroundColor: inputBg, color: inputTextColor }} value={editInstructor} onChange={(e) => setEditInstructor(e.target.value)} required />
                      </div>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} style={textStyle}>Status</label>
                      <select 
                        className={styles.input} 
                        style={{ backgroundColor: inputBg, color: inputTextColor }}
                        value={editStatus} 
                        onChange={(e) => setEditStatus(e.target.value)}
                      >
                        <option value="active" style={{ backgroundColor: inputBg }}>Active</option>
                        <option value="inactive" style={{ backgroundColor: inputBg }}>Inactive</option>
                      </select>
                    </div>

                    <div className={styles.modalActionButtonsFlexEnd}>
                      <button type="button" onClick={() => setEditingCourse(null)} className={styles.btnModalCancel}>Cancel</button>
                      <button type="submit" className={styles.btnModalSaveConfirm}>Save Changes</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* 4. INTERACTIVE SEARCH HIERARCHICAL MANAGER FILTER CARD */}
            <div className={styles.card} style={cardStyle}>
              <h3 className={styles.title} style={{ margin: '0 0 1.5rem 0', ...textStyle }}>
                ⚙️ Course Content Hierarchy Manager
              </h3>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
                <div className={styles.formGroup}>
                  <label className={styles.label} style={textStyle}>Select Course</label>
                  <select 
                    className={styles.input}
                    style={{ backgroundColor: inputBg, color: inputTextColor, border: isDark ? '1px solid #475569' : '1px solid #cbd5e1' }}
                    value={selectedCourse}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedCourse(id);
                      setSelectedModule('');
                      if(id) fetchModules(id);
                    }}
                  >
                    <option value="" style={{ backgroundColor: inputBg }}>-- Choose Course --</option>
                    {courses.map((c, i) => (
                      <option key={c._id || i} value={c._id} style={{ backgroundColor: inputBg }}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label} style={textStyle}>Select Module</label>
                  <select 
                    className={styles.input}
                    style={{ backgroundColor: inputBg, color: inputTextColor, border: isDark ? '1px solid #475569' : '1px solid #cbd5e1' }}
                    value={selectedModule}
                    disabled={!selectedCourse}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedModule(id);
                      if(id) fetchSubModules(id);
                    }}
                  >
                    <option value="" style={{ backgroundColor: inputBg }}>-- Choose Module --</option>
                    {modules.map((m, i) => (
                      <option key={m._id || i} value={m._id} style={{ backgroundColor: inputBg }}>{m.name || `Order ${m.order}`}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label} style={textStyle}>Select Category</label>
                  <select 
                    className={styles.input}
                    style={{ backgroundColor: inputBg, color: inputTextColor, border: isDark ? '1px solid #475569' : '1px solid #cbd5e1' }}
                    value={selectedCategory}
                    disabled={!selectedModule}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="" style={{ backgroundColor: inputBg }}>-- Choose Category --</option>
                    {subModules.map((sm, i) => (
                      <option key={sm._id || i} value={sm._id} style={{ backgroundColor: inputBg }}>{sm.name || `Sub ${sm.order}`}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

          </div>
        );
      }}
    </AdminCourseDataStore>
  );
}