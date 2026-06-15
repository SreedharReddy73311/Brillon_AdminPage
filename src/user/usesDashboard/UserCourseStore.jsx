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
        setCourses(Array.isArray(data) ? data : data.courses || []);
      } else {
        setError(data.error || 'Failed to fetch catalog.');
      }
    } catch (err) {
      setError('Network error loading courses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAvailableCourses();
  }, [fetchAvailableCourses]);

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

  return children({
    courses,
    loading,
    actionLoading,
    error,
    enrollInCourse,
    refreshCourses: fetchAvailableCourses
  });
}