import React, { useState } from 'react';
import styles from '../Adminmodulescss/AdminCourses.module.css';

export default function SubModuleForm({ selectedModuleId, subModulesCount, createSubModule, onLogTrigger, theme, noCardWrapper }) {
  const [categoryName, setCategoryName] = useState('');
  const themeClass = theme === 'dark' ? styles.darkTheme : styles.lightTheme;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedModuleId) return alert("Please select a parent module first!");

    const payload = { 
      moduleId: selectedModuleId, 
      name: `${categoryName.trim().toLowerCase()}:root`, 
      order: subModulesCount + 1 
    };

    if (await createSubModule(payload)) {
      setCategoryName('');
      if (onLogTrigger) onLogTrigger(`✓ Added Category Layer: ${categoryName}`);
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit}>
      <div className={styles.courseFormGroup}>
        <label className={styles.courseLabel}>Category Layer</label>
        <input 
          type="text" 
          className={styles.courseInput} 
          placeholder="e.g. frontend, backend, devops..." 
          value={categoryName} 
          onChange={e => setCategoryName(e.target.value)} 
          disabled={!selectedModuleId} 
          required 
        />
      </div>
      <button type="submit" className={styles.courseButton} disabled={!selectedModuleId}>
        Add Category
      </button>
    </form>
  );

  if (noCardWrapper) {
    return formContent;
  }

  return (
    <div className={`${styles.courseCard} ${themeClass}`}>
      <h4 className={styles.formTitle}>+ Add Sub-Module Category</h4>
      {formContent}
    </div>
  );
}