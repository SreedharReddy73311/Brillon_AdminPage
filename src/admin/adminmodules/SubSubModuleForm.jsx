import React, { useState } from 'react';
import styles from '../Adminmodulescss/AdminCourses.module.css';

export default function SubSubModuleForm({ selectedModuleId, selectedCategory, subModulesCount, createSubModule, onLogTrigger, theme, noCardWrapper }) {
  const [topicName, setTopicName] = useState('');
  const themeClass = theme === 'dark' ? styles.darkTheme : styles.lightTheme;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedModuleId || !selectedCategory) {
      return alert("Please select both a Module and a Category first!");
    }

    const structuredName = `${selectedCategory}:${topicName.trim().toLowerCase()}`;

    const payload = { 
      moduleId: selectedModuleId, 
      name: structuredName, 
      order: subModulesCount + 1 
    };

    if (await createSubModule(payload)) {
      setTopicName('');
      if (onLogTrigger) onLogTrigger(`✓ Added Topic Unit: ${topicName} inside ${selectedCategory}`);
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit}>
      <div className={styles.courseFormGroup}>
        <label className={styles.courseLabel}>Active Category Context</label>
        <input 
          type="text" 
          className={`${styles.courseInput} ${styles.contextModelInputStyle}`} 
          value={selectedCategory ? selectedCategory.toUpperCase() : ''} 
          disabled 
        />
      </div>

      <div className={`${styles.courseFormGroup} ${styles.marginTopSmall}`}>
        <label className={styles.courseLabel}>Topic Layer</label>
        <input 
          type="text" 
          className={styles.courseInput} 
          placeholder="e.g. html, css, react..." 
          value={topicName} 
          onChange={e => setTopicName(e.target.value)} 
          disabled={!selectedCategory}
          required 
        />
      </div>

      <button type="submit" className={`${styles.courseButton} ${styles.marginTopSmall}`} disabled={!selectedCategory}>
        Confirm & Save Entry
      </button>
    </form>
  );

  if (noCardWrapper) {
    return formContent;
  }

  return (
    <div className={`${styles.courseCard} ${themeClass}`}>
      <h4 className={styles.formTitle}>+ Add Sub-SubModule Topic</h4>
      {formContent}
    </div>
  );
}