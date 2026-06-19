import React, { useState, useCallback } from 'react';

// Base URL specified inside the API documentation template
const BASE_URL = 'https://brillon-tasks-1.onrender.com/api/v1'; 

// Generate header token wrappers for authorized request headers
const getHeaders = (token) => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`
});

export default function AdminCourseDataStore({ token, children }) {
  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [subModules, setSubModules] = useState([]);
  const [videos, setVideos] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);

  // ==========================================================================
  // --- READ OPERATIONS (GET REQUESTS) ---
  // ==========================================================================

  // Fetches Courses linked to a trackId parent parameter
  const fetchCourses = useCallback(async (trackId = "") => {
    setLoading(true);
    try {
      const queryUrl = trackId 
        ? `${BASE_URL}/content/courses?trackId=${trackId}` 
        : `${BASE_URL}/content/courses`;

      const response = await fetch(queryUrl, {
        headers: getHeaders(token)
      });

      if (response.status === 404) {
        setCourses([]);
        return;
      }

      const data = await response.json();
      if (response.ok) {
        setCourses(Array.isArray(data) ? data : data.courses || data.data || []);
      }
    } catch (err) {
      console.error('Fetch Courses Network Failure:', err);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // 🌟 RECTIFIED FETCH: Normalizes module responses checking multiple object structures
  const fetchModules = useCallback(async (courseId) => {
    try {
      const response = await fetch(`${BASE_URL}/content/modules?courseId=${courseId}`, { 
        headers: getHeaders(token) 
      });
      
      if (response.status === 404) { 
        setModules([]); 
        return; 
      }
      
      const data = await response.json();
      
      if (response.ok) {
        let parsedModules = [];
        
        // Defensive checking system to find the real array
        if (Array.isArray(data)) {
          parsedModules = data;
        } else if (data && Array.isArray(data.modules)) {
          parsedModules = data.modules;
        } else if (data && Array.isArray(data.data)) {
          parsedModules = data.data;
        } else if (data && data.courses && Array.isArray(data.courses.modules)) {
          parsedModules = data.courses.modules;
        }
        
        console.log("State engine modules synchronized successfully:", parsedModules);
        setModules(parsedModules);
      }
    } catch (err) {
      console.error('Fetch Modules Network Failure:', err);
      setModules([]);
    }
  }, [token]);

  // Fetches Sub-Modules mapped under a parent moduleId
  const fetchSubModules = useCallback(async (moduleId) => {
    try {
      const response = await fetch(`${BASE_URL}/content/sub-modules?moduleId=${moduleId}`, { 
        headers: getHeaders(token) 
      });
      
      if (response.status === 404) { 
        setSubModules([]); 
        return; 
      }
      
      const data = await response.json();
      if (response.ok) {
        let parsedSubModules = [];
        if (Array.isArray(data)) {
          parsedSubModules = data;
        } else if (data && Array.isArray(data.subModules)) {
          parsedSubModules = data.subModules;
        } else if (data && Array.isArray(data.data)) {
          parsedSubModules = data.data;
        }
        setSubModules(parsedSubModules);
      }
    } catch (err) {
      console.error('Fetch Sub-Modules Failure:', err);
      setSubModules([]);
    }
  }, [token]);

  // Fetches Videos (Sub-Module) and Assignments (Module) simultaneously 
  const fetchVideosAndAssignments = useCallback(async (subModuleId, moduleId) => {
    try {
      // 1. Fetch attached videos
      const resVideos = await fetch(`${BASE_URL}/content/videos?subModuleId=${subModuleId}`, { 
        headers: getHeaders(token) 
      });
      const dataVideos = resVideos.status === 404 ? [] : await resVideos.json(); 
      const finalVideos = Array.isArray(dataVideos) ? dataVideos : dataVideos.videos || dataVideos.data || [];
      setVideos(finalVideos);

      // 2. Fetch attached assignments
      const resAssigns = await fetch(`${BASE_URL}/content/assignments?moduleId=${moduleId}`, { 
        headers: getHeaders(token) 
      });
      const dataAssigns = resAssigns.status === 404 ? [] : await resAssigns.json(); 
      const finalAssignments = Array.isArray(dataAssigns) ? dataAssigns : dataAssigns.assignments || dataAssigns.data || [];
      setAssignments(finalAssignments);

    } catch (err) {
      console.error('Fetch Assets Failure Summary:', err);
    }
  }, [token]);

  // ==========================================================================
  // --- CREATE OPERATIONS (POST REQUESTS) ---
  // ==========================================================================

  const createCourse = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/content/courses`, { 
        method: 'POST',
        headers: getHeaders(token), 
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        fetchCourses(payload.trackId);
        return true;
      } else {
        console.error("Course schema mismatch:", data);
        alert(`✕ Server Validation Error: ${data.error || 'Invalid format parameters.'}`);
        return false;
      }
    } catch (e) { return false; }
  };

  const createModule = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/content/modules`, { 
        method: 'POST',
        headers: getHeaders(token), 
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        fetchModules(payload.courseId);
        return true;
      } else {
        console.error("Module schema mismatch:", data);
        alert(`✕ Server Validation Error: ${data.error || 'Invalid format parameters.'}`); 
        return false;
      }
    } catch (e) { return false; }
  };

  const createSubModule = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/content/sub-modules`, {
        method: 'POST',
        headers: getHeaders(token), 
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        fetchSubModules(payload.moduleId);
        return true;
      } else {
        console.error("Sub-Module schema mismatch:", data);
        alert(`✕ Server Validation Error: ${data.error || 'Invalid format parameters.'}`); 
        return false;
      }
    } catch (e) { return false; }
  };

  const createVideo = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/content/videos`, {
        method: 'POST',
        headers: getHeaders(token), 
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        return true;
      } else {
        console.error("Video asset schema mismatch:", data);
        alert(`✕ Server Validation Error: ${data.error || 'Invalid video path configs.'}`); 
        return false;
      }
    } catch (e) { return false; }
  };

  const createAssignment = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/content/assignments`, { 
        method: 'POST',
        headers: getHeaders(token), 
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        return true;
      } else {
        console.error("Assignment schema mismatch:", data);
        alert(`✕ Server Validation Error: ${data.error || 'Invalid assignment fields.'}`); 
        return false;
      }
    } catch (e) { return false; }
  };

  const createDepartment = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/hierarchy/departments`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) return data;
      alert(`✕ Server Validation Error: ${data.error || 'Invalid department format.'}`);
      return false;
    } catch (e) { return false; }
  };

  const createCategory = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/hierarchy/categories`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) return data;
      alert(`✕ Server Validation Error: ${data.error || 'Invalid category format.'}`);
      return false;
    } catch (e) { return false; }
  };

  const createDomain = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/hierarchy/domains`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) return data;
      alert(`✕ Server Validation Error: ${data.error || 'Invalid domain format.'}`);
      return false;
    } catch (e) { return false; }
  };

  const createTrack = async (payload) => {
    try {
      const res = await fetch(`${BASE_URL}/hierarchy/tracks`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) return data;
      alert(`✕ Server Validation Error: ${data.error || 'Invalid track format.'}`);
      return false;
    } catch (e) { return false; }
  };

  return children({
    courses,
    modules,
    subModules,
    videos,
    assignments,
    loading,
    fetchCourses,
    fetchModules,
    fetchSubModules,
    fetchVideosAndAssignments,
    createCourse,
    createModule,
    createSubModule,
    createVideo,
    createAssignment,
    createDepartment,
    createCategory,
    createDomain,
    createTrack
  });
}
