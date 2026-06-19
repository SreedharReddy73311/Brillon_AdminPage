import React, { useState, useEffect, useCallback } from 'react';

// Inlined API Configurations
const BASE_URL = 'https://brillon-tasks-1.onrender.com/api/v1';
const getHeaders = (token = null) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
};

export default function UserCourseStore({ children }) {
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [events, setEvents] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [domains, setDomains] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchAvailableCourses = useCallback(async () => {
    const token = localStorage.getItem('userToken');
    if (!token) return;

    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${BASE_URL}/content/courses`, {
        method: 'GET',
        headers: getHeaders(token)
      });
      const data = await response.json();

      if (response.ok) {
        setCourses(Array.isArray(data) ? data : data.courses || data.data || []);
      } else {
        setError(data.error || 'Failed to fetch catalog.');
      }
    } catch (err) {
      setError('Network error loading courses.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyEnrollments = useCallback(async () => {
    const token = localStorage.getItem('userToken');
    if (!token) return;
    try {
      const response = await fetch(`${BASE_URL}/enrollments/me`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        setEnrollments(Array.isArray(data) ? data : data.enrollments || data.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchEvents = useCallback(async () => {
    const token = localStorage.getItem('userToken');
    if (!token) return;
    try {
      const response = await fetch(`${BASE_URL}/user/events`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        setEvents(Array.isArray(data) ? data : data.events || data.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchMyEvents = useCallback(async () => {
    const token = localStorage.getItem('userToken');
    if (!token) return;
    try {
      const response = await fetch(`${BASE_URL}/user/my-events`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        setMyEvents(Array.isArray(data) ? data : data.myEvents || data.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchCertificates = useCallback(async () => {
    const token = localStorage.getItem('userToken');
    if (!token) return;
    try {
      const response = await fetch(`${BASE_URL}/certificates/me`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        setCertificates(Array.isArray(data) ? data : data.certificates || data.data || []);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  const fetchHierarchy = useCallback(async () => {
    const token = localStorage.getItem('userToken');
    if (!token) return;
    try {
      const headers = getHeaders(token);
      const [rDeps, rCats, rDoms] = await Promise.all([
        fetch(`${BASE_URL}/hierarchy/departments`, { headers }),
        fetch(`${BASE_URL}/hierarchy/categories`, { headers }),
        fetch(`${BASE_URL}/hierarchy/domains`, { headers })
      ]);

      const [depsData, catsData, domsData] = await Promise.all([
        rDeps.json(),
        rCats.json(),
        rDoms.json()
      ]);

      if (rDeps.ok) {
        setDepartments(Array.isArray(depsData) ? depsData : depsData.departments || depsData.data || []);
      }
      if (rCats.ok) {
        setCategories(Array.isArray(catsData) ? catsData : catsData.categories || catsData.data || []);
      }
      if (rDoms.ok) {
        setDomains(Array.isArray(domsData) ? domsData : domsData.domains || domsData.data || []);
      }
      
      // NOTE: The deployed Render backend does not currently implement the GET /hierarchy/tracks route 
      // (it returns 404 Route Not Found). We initialize tracks as a clean empty array directly to 
      // prevent browser console GET 404 errors.
      setTracks([]);

    } catch (err) {
      console.error("Failed to fetch hierarchy:", err);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('userToken');
    if (token) {
      fetchAvailableCourses();
      fetchMyEnrollments();
      fetchEvents();
      fetchMyEvents();
      fetchCertificates();
      fetchHierarchy();
    }
  }, [fetchAvailableCourses, fetchMyEnrollments, fetchEvents, fetchMyEvents, fetchCertificates, fetchHierarchy]);

  const enrollInCourse = async (courseId) => {
    const token = localStorage.getItem('userToken');
    if (!token) return { error: 'Authentication missing.' };

    setActionLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/enrollments`, { 
        method: 'POST', 
        headers: getHeaders(token), 
        body: JSON.stringify({ courseId }) 
      });
      
      const data = await response.json();

      if (response.ok) {
        alert("🎉 Successfully enrolled in this course!");
        fetchMyEnrollments();
        return { success: true };
      } else {
        alert(data.error || "Enrollment rejected."); 
        return { error: data.error }; 
      }
    } catch (err) {
      console.error("Enrollment network error:", err);
      alert("Network error. Please try again.");
      return { error: 'Network failure.' };
    } finally {
      setActionLoading(false);
    }
  };

  const updateEnrollmentProgress = async (enrollmentId, subModuleId) => {
    const token = localStorage.getItem('userToken');
    if (!token) return false;
    setActionLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/enrollments/${enrollmentId}/progress`, {
        method: 'PUT',
        headers: getHeaders(token),
        body: JSON.stringify({ subModuleId })
      });
      const data = await response.json();
      if (response.ok) {
        fetchMyEnrollments();
        return true;
      } else {
        alert(data.error || "Failed to update progress.");
        return false;
      }
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const cancelEnrollment = async (enrollmentId) => {
    const token = localStorage.getItem('userToken');
    if (!token) return false;
    if (!window.confirm("Are you sure you want to cancel this enrollment?")) return false;
    setActionLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/enrollments/${enrollmentId}/cancel`, {
        method: 'PUT',
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        alert("Enrollment canceled successfully.");
        fetchMyEnrollments();
        return true;
      } else {
        alert(data.error || "Failed to cancel enrollment.");
        return false;
      }
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const registerForEvent = async (eventId) => {
    const token = localStorage.getItem('userToken');
    if (!token) return false;
    setActionLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/user/events/register/${eventId}`, {
        method: 'POST',
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        alert("🎉 Successfully registered for event!");
        fetchMyEvents();
        return true;
      } else {
        alert(data.error || "Failed to register for event.");
        return false;
      }
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  const generateCertificate = async (courseId) => {
    const token = localStorage.getItem('userToken');
    if (!token) return false;
    setActionLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/certificates/generate`, {
        method: 'POST',
        headers: getHeaders(token),
        body: JSON.stringify({ courseId })
      });
      const data = await response.json();
      if (response.ok) {
        alert("🎓 Certificate generated successfully! View it in the Certificates tab.");
        fetchCertificates();
        return true;
      } else {
        alert(data.error || "Failed to generate certificate.");
        return false;
      }
    } catch (err) {
      console.error(err);
      return false;
    } finally {
      setActionLoading(false);
    }
  };

  // Helper APIs for syllabus content fetches
  const fetchModules = useCallback(async (courseId) => {
    const token = localStorage.getItem('userToken');
    if (!token) return [];
    try {
      const response = await fetch(`${BASE_URL}/content/modules?courseId=${courseId}`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        return Array.isArray(data) ? data : data.modules || data.data || [];
      }
      return [];
    } catch (e) {
      return [];
    }
  }, []);

  const fetchSubModules = useCallback(async (moduleId) => {
    const token = localStorage.getItem('userToken');
    if (!token) return [];
    try {
      const response = await fetch(`${BASE_URL}/content/sub-modules?moduleId=${moduleId}`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        return Array.isArray(data) ? data : data.subModules || data.data || [];
      }
      return [];
    } catch (e) {
      return [];
    }
  }, []);

  const fetchVideos = useCallback(async (subModuleId) => {
    const token = localStorage.getItem('userToken');
    if (!token) return [];
    try {
      const response = await fetch(`${BASE_URL}/content/videos?subModuleId=${subModuleId}`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        return Array.isArray(data) ? data : data.videos || data.data || [];
      }
      return [];
    } catch (e) {
      return [];
    }
  }, []);

  const fetchAssignments = useCallback(async (moduleId) => {
    const token = localStorage.getItem('userToken');
    if (!token) return [];
    try {
      const response = await fetch(`${BASE_URL}/content/assignments?moduleId=${moduleId}`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        return Array.isArray(data) ? data : data.assignments || data.data || [];
      }
      return [];
    } catch (e) {
      return [];
    }
  }, []);

  return children({
    courses,
    enrollments,
    events,
    myEvents,
    certificates,
    departments,
    categories,
    domains,
    tracks,
    loading,
    actionLoading,
    error,
    enrollInCourse,
    updateEnrollmentProgress,
    cancelEnrollment,
    registerForEvent,
    generateCertificate,
    fetchModules,
    fetchSubModules,
    fetchVideos,
    fetchAssignments,
    refreshCourses: fetchAvailableCourses,
    refreshEnrollments: fetchMyEnrollments,
    refreshHierarchy: fetchHierarchy
  });
}