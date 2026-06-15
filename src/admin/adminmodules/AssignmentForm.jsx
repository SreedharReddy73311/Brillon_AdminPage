import React, { useState } from 'react';
import styles from '../Adminmodulescss/AdminCourses.module.css';

export default function AssignmentForm({ selectedModuleId, selectedSubModuleId, createAssignment, fetchVideosAndAssignments, onLogTrigger, theme }) {
  const [assignTitle, setAssignTitle] = useState('');
  const [assignDesc, setAssignDesc] = useState('');
  const themeClass = theme === 'dark' ? styles.darkTheme : styles.lightTheme;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedModuleId) return alert("Select a parent module first!");
    
    const payload = { 
      moduleId: selectedModuleId,
      title: assignTitle, 
      description: assignDesc, 
      maxMarks: 100 
    };
    
    if (await createAssignment(payload)) {
      setAssignTitle('');
      setAssignDesc('');
      fetchVideosAndAssignments(selectedSubModuleId, selectedModuleId);
      if (onLogTrigger) onLogTrigger(`Posted Assignment: ${assignTitle}`);
    }
  };

  return (
    <div className={`${styles.courseCard} ${themeClass}`}>
      <h4 className={styles.formTitle}>📝 Add Assignment to Module</h4>
      <form onSubmit={handleSubmit}>
        <div className={styles.courseFormGroup}>
          <input 
            type="text" 
            className={styles.courseInput} 
            placeholder="Assignment Title" 
            value={assignTitle} 
            onChange={e => setAssignTitle(e.target.value)} 
            disabled={!selectedModuleId} 
            required 
          />
        </div>
        <div className={styles.courseFormGroup}>
          <input 
            type="text" 
            className={styles.courseInput} 
            placeholder="Task Assignment Instructions" 
            value={assignDesc} 
            onChange={e => setAssignDesc(e.target.value)} 
            disabled={!selectedModuleId} 
            required 
          />
        </div>
        <button type="submit" className={`${styles.courseButton} ${styles.purpleBtn}`} disabled={!selectedModuleId}>Post Assignment</button>
      </form>
    </div>
  );
}