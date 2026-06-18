import React, { useState } from 'react';
import styles from '../Adminmodulescss/AdminCourses.module.css';

export default function ModuleForm({ selectedCourseId, modulesCount, createModule, onLogTrigger, hideDeeperForms, onToggleDeeper, theme, noCardWrapper }) {
  const [newModuleName, setNewModuleName] = useState('');
  const themeClass = theme === 'dark' ? styles.darkTheme : styles.lightTheme;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) return alert("Select a parent course first!");
    
    const payload = { 
      courseId: selectedCourseId,
      name: newModuleName, 
      order: modulesCount + 1 
    }; 
    
    if (await createModule(payload)) {
      setNewModuleName('');
      if (onLogTrigger) onLogTrigger(`Added Module: ${newModuleName}`);
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit}>
      <div className={styles.courseFormGroup}>
        <input 
          type="text" 
          className={styles.courseInput} 
          placeholder="Module Name" 
          value={newModuleName} 
          onChange={e => setNewModuleName(e.target.value)} 
          disabled={!selectedCourseId} 
          required 
        />
      </div>
      
      <div className={styles.verticalFlexButtonsGroup}>
        <button type="submit" className={styles.courseButton} disabled={!selectedCourseId}>
          Add Module
        </button>
        
        {!noCardWrapper && (
          <button 
            type="button"
            onClick={onToggleDeeper}
            disabled={!selectedCourseId}
            className={`${styles.toggleCascadeViewBtn} ${hideDeeperForms ? styles.cascadeFormsHiddenState : styles.cascadeFormsVisibleState}`}
          >
            {hideDeeperForms ? '🔓 Open Sub-Forms View' : '🔒 Stop/Hide Sub-Forms View'}
          </button>
        )}
      </div>
    </form>
  );

  if (noCardWrapper) {
    return formContent;
  }

  return (
    <div className={`${styles.courseCard} ${themeClass}`}>
      <h4 className={styles.formTitle}>+ Add Module to Course</h4>
      {formContent}
    </div>
  );
}