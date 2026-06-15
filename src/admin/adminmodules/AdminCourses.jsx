import React, { useState, useEffect } from 'react';
import AdminCourseDataStore from '../adminDashboard/AdminCourseDataStore';

import CourseForm from './CourseForm';
import ModuleForm from './ModuleForm';
import SubModuleForm from './SubModuleForm';      
import SubSubModuleForm from './SubSubModuleForm';  
import VideoForm from './VideoForm';
import AssignmentForm from './AssignmentForm';

import styles from '../Adminmodulescss/AdminCourses.module.css';

export default function AdminCourses({ token, onLogTrigger, theme }) {
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState('');
  const [hideDeeperForms, setHideDeeperForms] = useState(false);

  const [counts, setCounts] = useState({ departments: 0, categories: 0, domains: 0, tracks: 0 });
  const [activeMetricView, setActiveMetricView] = useState('departments'); 
  const [treeListData, setTreeListData] = useState([]);
  const [loadingMetrics, setLoadingMetrics] = useState(false);

  const [editingItem, setEditingItem] = useState(null);
  const [editNameValue, setEditNameValue] = useState('');

  const themeClass = theme === 'dark' ? styles.darkTheme : styles.lightTheme;

  const fetchDashboardMetricsAndTree = async () => {
    setLoadingMetrics(true);
    try {
      const fetchOptions = { headers: { 'Authorization': `Bearer ${token}` } };

      const rDeps = await fetch('https://brillon-tasks-1.onrender.com/api/v1/hierarchy/departments', fetchOptions);
      const depsData = await rDeps.json();
      const deps = Array.isArray(depsData) ? depsData : depsData.departments || depsData.data || [];

      const rCats = await fetch('https://brillon-tasks-1.onrender.com/api/v1/hierarchy/categories', fetchOptions);
      const catsData = await rCats.json();
      const cats = Array.isArray(catsData) ? catsData : catsData.categories || catsData.data || [];

      const rDoms = await fetch('https://brillon-tasks-1.onrender.com/api/v1/hierarchy/domains', fetchOptions);
      const domsData = await rDoms.json();
      const doms = Array.isArray(domsData) ? domsData : domsData.domains || domsData.data || [];

      const rTracks = await fetch('https://brillon-tasks-1.onrender.com/api/v1/hierarchy/tracks', fetchOptions);
      const tracksData = await rTracks.json();
      const tracks = Array.isArray(tracksData) ? tracksData : tracksData.tracks || tracksData.data || [];

      setCounts({
        departments: deps.length,
        categories: cats.length,
        domains: doms.length,
        tracks: tracks.length
      });

      if (activeMetricView === 'departments') setTreeListData(deps);
      if (activeMetricView === 'categories') setTreeListData(cats);
      if (activeMetricView === 'domains') setTreeListData(doms);
      if (activeMetricView === 'tracks') setTreeListData(tracks);

    } catch (err) {
      console.error("Failed compiling dashboard statistics cards summary:", err);
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    fetchDashboardMetricsAndTree();
  }, [activeMetricView]);

  const handleUpdateItemSubmit = async (e) => {
    e.preventDefault();
    if (!editingItem) return;

    try {
      const response = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/hierarchy/${activeMetricView}/${editingItem._id || editingItem.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: editNameValue })
      });

      if (response.ok) {
        alert('✏️ Structural unit updated successfully inside database collections!');
        setEditingItem(null);
        fetchDashboardMetricsAndTree();
      } else {
        alert('✕ Update rejected: check endpoint validation constraints.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItemClick = async (itemId, itemName) => {
    if (window.confirm(`Are you sure you want to permanently erase "${itemName}" from ${activeMetricView}?`)) {
      try {
        const response = await fetch(`https://brillon-tasks-1.onrender.com/api/v1/hierarchy/${activeMetricView}/${itemId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          alert('🗑️ Element completely dropped from active collection views.');
          fetchDashboardMetricsAndTree();
        } else {
          alert('✕ Deletion Error: Server rejected operation request.');
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <AdminCourseDataStore token={token}>
      {({
        courses, modules, subModules, videos, assignments,
        fetchCourses, fetchModules, fetchSubModules, fetchVideosAndAssignments,
        createCourse, createModule, createSubModule, createVideo, createAssignment
      }) => {

        useEffect(() => {
          fetchCourses("60d5ecb8b39d1c2d34a5e611"); 
        }, [fetchCourses]);

        const handleCourseSelect = (id) => {
          setSelectedCourseId(id);
          setSelectedModuleId('');
          setSelectedCategory('');
          setSelectedTopicId('');
          if (id) fetchModules(id); 
        };

        const handleModuleSelect = (id) => {
          setSelectedModuleId(id);
          setSelectedCategory('');
          setSelectedTopicId('');
          if (id) fetchSubModules(id); 
        };

        const categoriesList = Array.isArray(subModules)
          ? [...new Set(subModules.map(sm => sm.name?.split(':')[0]?.trim()).filter(Boolean))]
          : [];

        const filteredTopics = Array.isArray(subModules)
          ? subModules.filter(sm => sm.name?.startsWith(`${selectedCategory}:`) && !sm.name.endsWith(':root'))
          : [];

        const handleCategorySelect = (cat) => {
          setSelectedCategory(cat);
          setSelectedTopicId('');
        };

        const handleTopicSelect = (id) => {
          setSelectedTopicId(id);
          if (id && selectedModuleId) {
            fetchVideosAndAssignments(id, selectedModuleId); 
          }
        };

        return (
          <div className={`${styles.workspaceWrapper} ${themeClass}`}>
            
            <div className={styles.metricsGrid}>
              <div 
                onClick={() => setActiveMetricView('departments')}
                className={`${styles.metricCard} ${activeMetricView === 'departments' ? styles.metricCardActive : ''}`}
              >
                <div className={styles.metricLabel}>IT / Non-IT Streams</div>
                <div className={styles.metricValue}>{counts.departments}</div>
                <span className={styles.metricActionHint}>Click to view table</span>
              </div>

              <div 
                onClick={() => setActiveMetricView('categories')}
                className={`${styles.metricCard} ${activeMetricView === 'categories' ? styles.metricCardActive : ''}`}
              >
                <div className={styles.metricLabel}>Sub Courses</div>
                <div className={styles.metricValue}>{counts.categories}</div>
                <span className={styles.metricActionHint}>Click to view table</span>
              </div>

              <div 
                onClick={() => setActiveMetricView('domains')}
                className={`${styles.metricCard} ${activeMetricView === 'domains' ? styles.metricCardActive : ''}`}
              >
                <div className={styles.metricLabel}>Ssub Courses</div>
                <div className={styles.metricValue}>{counts.domains}</div>
                <span className={styles.metricActionHint}>Click to view table</span>
              </div>

              <div 
                onClick={() => setActiveMetricView('tracks')}
                className={`${styles.metricCard} ${activeMetricView === 'tracks' ? styles.metricCardActive : ''}`}
              >
                <div className={styles.metricLabel}>Sub Sub Branches</div>
                <div className={styles.metricValue}>{counts.tracks}</div>
                <span className={styles.metricActionHint}>Click to view table</span>
              </div>
            </div>

            <div className={`${styles.courseCard} ${styles.tableCardContainer}`}>
              <div className={styles.tableHeaderArea}>
                <h3 className={styles.tableMainTitle}>
                  All Managed Nodes: {activeMetricView}
                </h3>
                <span className={styles.tableBadgeCount}>
                  {treeListData.length} items verified
                </span>
              </div>
              
              {loadingMetrics ? (
                <p className={styles.loadingMessageText}>Querying schema registries...</p>
              ) : treeListData.length === 0 ? (
                <p className={styles.loadingMessageText}>No data matching collection records found inside this node group.</p>
              ) : (
                <div className={styles.tableScrollerWrapper}>
                  <table className={styles.hierarchyDataTable}>
                    <thead>
                      <tr className={styles.tableHeadBorder}>
                        <th>#</th>
                        <th>Title Structural Name</th>
                        <th>Database Unique ID</th>
                        <th>Object Model Type</th>
                        <th>Status</th>
                        <th className={styles.textAlignCenter}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {treeListData.map((item, index) => (
                        <tr key={item._id || index} className={`${styles.tableRowBorder} ${index % 2 === 0 ? '' : styles.tableRowDarkZebra}`}>
                          <td className={styles.indexColumnCell}>{index + 1}</td>
                          <td className={styles.boldTitleColumnCell}>{item.name}</td>
                          <td className={styles.monospaceIdColumnCell}>{item._id || 'N/A'}</td>
                          <td><span className={styles.pillBadgeType}>{activeMetricView.slice(0, -1)}</span></td>
                          <td><span className={styles.pillBadgeStatus}>LIVE</span></td>
                          <td>
                            <div className={styles.tableActionBtnFlex}>
                              <button onClick={() => { setEditingItem(item); setEditNameValue(item.name || ''); }} className={styles.tableBtnEdit}>Edit</button>
                              <button onClick={() => handleDeleteItemClick(item._id || item.id, item.name)} className={styles.tableBtnDelete}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {editingItem && (
              <div className={styles.modalOverlay}>
                <div className={styles.modalCard}>
                  <h3 className={styles.modalTitle}>Update Context Layer Title</h3>
                  <form onSubmit={handleUpdateItemSubmit}>
                    <div className={`${styles.courseFormGroup} ${styles.marginBottomMedium}`}>
                      <label className={styles.courseLabel}>Target Record Identification String</label>
                      <input type="text" className={`${styles.courseInput} ${styles.disabledInputOverride}`} value={editingItem._id || editingItem.id} disabled />
                    </div>
                    <div className={`${styles.courseFormGroup} ${styles.marginBottomLarge}`}>
                      <label className={styles.courseLabel}>Modify Asset Name</label>
                      <input type="text" className={styles.courseInput} value={editNameValue} onChange={(e) => setEditNameValue(e.target.value)} required />
                    </div>
                    <div className={styles.modalActionsBox}>
                      <button type="button" className={styles.modalBtnCancel} onClick={() => setEditingItem(null)}>Cancel</button>
                      <button type="submit" className={styles.modalBtnConfirm}>Save Updates</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className={styles.courseCard}>
              <h3 className={styles.courseTitle}>⚙️ Course Content Hierarchy Manager</h3>
              <div className={styles.selectorGrid}>
                <div className={styles.courseFormGroup}>
                  <label className={styles.courseLabel}>Select Course</label>
                  <select className={styles.courseInput} value={selectedCourseId} onChange={(e) => handleCourseSelect(e.target.value)}>
                    <option value="">-- Choose Course --</option>
                    {Array.isArray(courses) && courses.map(c => (
                      <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.courseFormGroup}>
                  <label className={styles.courseLabel}>Select Module</label>
                  <select className={styles.courseInput} value={selectedModuleId} disabled={!selectedCourseId} onChange={(e) => handleModuleSelect(e.target.value)}>
                    <option value="">-- Choose Module --</option>
                    {Array.isArray(modules) && modules.map(m => (
                      <option key={m._id || m.id} value={m._id || m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.courseFormGroup}>
                  <label className={styles.courseLabel}>Select Category</label>
                  <select className={styles.courseInput} value={selectedCategory} disabled={!selectedModuleId} onChange={(e) => handleCategorySelect(e.target.value)}>
                    <option value="">-- Choose Category --</option>
                    {categoriesList.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat.toUpperCase()}</option>
                    ))}
                  </select>
                </div>

                <div className={styles.courseFormGroup}>
                  <label className={styles.courseLabel}>Select Sub-SubModule</label>
                  <select className={styles.courseInput} value={selectedTopicId} disabled={!selectedCategory} onChange={(e) => handleTopicSelect(e.target.value)}>
                    <option value="">-- Choose Topic --</option>
                    {filteredTopics.map(sm => {
                      const displayTitle = sm.name?.split(':')[1]?.trim() || sm.name;
                      return <option key={sm._id || sm.id} value={sm._id || sm.id}>{displayTitle}</option>;
                    })}
                  </select>
                </div>
              </div>
            </div>

            <div className={styles.formsGrid}>
              <CourseForm createCourse={createCourse} theme={theme} onLogTrigger={onLogTrigger} />
              
              {selectedCourseId && (
                <ModuleForm 
                  selectedCourseId={selectedCourseId} 
                  modulesCount={modules.length} 
                  createModule={createModule} 
                  hideDeeperForms={hideDeeperForms}
                  onToggleDeeper={() => setHideDeeperForms(!hideDeeperForms)}
                  theme={theme}
                  onLogTrigger={onLogTrigger}
                />
              )}

              {!hideDeeperForms && (
                <>
                  {selectedModuleId && (
                    <SubModuleForm 
                      selectedModuleId={selectedModuleId} 
                      subModulesCount={subModules.length} 
                      createSubModule={createSubModule} 
                      theme={theme}
                      onLogTrigger={onLogTrigger}
                    />
                  )}

                  {selectedModuleId && selectedCategory && (
                    <SubSubModuleForm 
                      selectedModuleId={selectedModuleId}
                      selectedCategory={selectedCategory}
                      subModulesCount={subModules.length}
                      createSubModule={createSubModule}
                      theme={theme}
                      onLogTrigger={onLogTrigger}
                    />
                  )}

                  {selectedTopicId && (
                    <>
                      <VideoForm selectedSubModuleId={selectedTopicId} selectedModuleId={selectedModuleId} createVideo={createVideo} fetchVideosAndAssignments={fetchVideosAndAssignments} theme={theme} onLogTrigger={onLogTrigger} />
                      <AssignmentForm selectedModuleId={selectedModuleId} selectedSubModuleId={selectedTopicId} createAssignment={createAssignment} fetchVideosAndAssignments={fetchVideosAndAssignments} theme={theme} onLogTrigger={onLogTrigger} />
                    </>
                  )}
                </>
              )}
            </div>

            {!hideDeeperForms && selectedTopicId && (
              <div className={`${styles.courseCard} ${styles.assetsBorder}`}>
                <h3 className={styles.courseTitle}>🎬 Active Content Units for Topic Node</h3>
                <div className={styles.assetsFlex}>
                  <div>
                    <strong className={styles.blockStrongHeading}>Attached Videos ({videos.length}):</strong>
                    {videos.length === 0 ? <p className={styles.emptyNotice}>No video links found.</p> : (
                      <ul className={styles.assetUnorderedList}>{videos.map((v, i) => <li key={i}>📹 {v.title} – <a href={v.videoUrl} className={styles.themedAnchorLink} target="_blank" rel="noreferrer">{v.videoUrl}</a></li>)}</ul>
                    )}
                  </div>
                  <div>
                    <strong className={styles.blockStrongHeading}>Module Assessment Protocols ({assignments.length}):</strong>
                    {assignments.length === 0 ? <p className={styles.emptyNotice}>No assignments issued.</p> : (
                      <ul className={styles.assetUnorderedList}>{assignments.map((a, i) => <li key={i}>📝 <strong>{a.title}</strong>: {a.description} ({a.maxMarks} Marks)</li>)}</ul>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        );
      }}
    </AdminCourseDataStore>
  );
}