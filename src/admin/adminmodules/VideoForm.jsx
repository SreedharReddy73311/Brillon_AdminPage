import React, { useState } from 'react';
import styles from '../Adminmodulescss/AdminCourses.module.css';

export default function VideoForm({ selectedSubModuleId, selectedModuleId, createVideo, fetchVideosAndAssignments, onLogTrigger, theme }) {
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const themeClass = theme === 'dark' ? styles.darkTheme : styles.lightTheme;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSubModuleId) return alert("Select a sub-module!");
    
    const payload = { 
      subModuleId: selectedSubModuleId,
      title: videoTitle, 
      videoUrl: videoUrl, 
      duration: "10:00" 
    };
    
    if (await createVideo(payload)) {
      setVideoTitle('');
      setVideoUrl('');
      fetchVideosAndAssignments(selectedSubModuleId, selectedModuleId);
      if (onLogTrigger) onLogTrigger(`Linked Video Resource: ${videoTitle}`);
    }
  };

  return (
    <div className={`${styles.courseCard} ${themeClass}`}>
      <h4 className={styles.formTitle}>📹 Link Video to Sub-Module</h4>
      <form onSubmit={handleSubmit}>
        <div className={styles.courseFormGroup}>
          <input 
            type="text" 
            className={styles.courseInput} 
            placeholder="Video Title" 
            value={videoTitle} 
            onChange={e => setVideoTitle(e.target.value)} 
            disabled={!selectedSubModuleId} 
            required 
          />
        </div>
        <div className={styles.courseFormGroup}>
          <input 
            type="url" 
            className={styles.courseInput} 
            placeholder="https://video-url.com" 
            value={videoUrl} 
            onChange={e => setVideoUrl(e.target.value)} 
            disabled={!selectedSubModuleId} 
            required 
          />
        </div>
        <button type="submit" className={`${styles.courseButton} ${styles.blueBtn}`} disabled={!selectedSubModuleId}>Upload Video Link</button>
      </form>
    </div>
  );
}