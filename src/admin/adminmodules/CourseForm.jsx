import React, { useState } from 'react';
import styles from '../Adminmodulescss/AdminCourses.module.css';

export default function CourseForm({ createCourse, onLogTrigger, theme, noCardWrapper }) {
  const [newCourseName, setNewCourseName] = useState('');
  const themeClass = theme === 'dark' ? styles.darkTheme : styles.lightTheme;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { 
      trackId: "60d5ecb8b39d1c2d34a5e611", 
      name: newCourseName, 
      description: "Comprehensive administrative training module.", 
      duration: "12 Weeks", 
      instructor: "LMS Admin Staff", 
      status: "published" 
    };
    
    const success = await createCourse(payload);
    if (success) {
      setNewCourseName('');
      if (onLogTrigger) onLogTrigger(`✓ Successfully created Course: ${newCourseName}`);
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit}>
      <div className={styles.courseFormGroup}>
        <input 
          type="text" 
          className={styles.courseInput} 
          placeholder="Course Title Name" 
          value={newCourseName} 
          onChange={e => setNewCourseName(e.target.value)}
          required 
        />
      </div>
      <button type="submit" className={styles.courseButton}>Create Course</button>
    </form>
  );

  if (noCardWrapper) {
    return formContent;
  }

  return (
    <div className={`${styles.courseCard} ${themeClass}`}>
      <h4 className={styles.formTitle}>+ Add New Course</h4>
      {formContent}
    </div>
  );
}