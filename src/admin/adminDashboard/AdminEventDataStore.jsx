import React, { useState, useCallback } from 'react';

const BASE_URL = 'https://brillon-tasks-1.onrender.com/api/v1';

const getHeaders = (token) => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${token}`
});

export default function AdminEventDataStore({ token, children }) {
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. GET ALL EVENTS[cite: 7]
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/user/events`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        setEvents(Array.isArray(data) ? data : data.events || data.data || []);
      }
    } catch (err) {
      console.error('Fetch Events Failure:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // 2. GET ALL EVENT REGISTRATIONS[cite: 7]
  const fetchRegistrations = useCallback(async () => {
    try {
      const response = await fetch(`${BASE_URL}/admin/registrations`, {
        headers: getHeaders(token)
      });
      const data = await response.json();
      if (response.ok) {
        setRegistrations(Array.isArray(data) ? data : data.registrations || data.data || []);
      }
    } catch (err) {
      console.error('Fetch Registrations Failure:', err);
    }
  }, [token]);

  // 3. CREATE EVENT[cite: 7]
  const createEvent = async (payload) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/admin/events`, {
        method: 'POST',
        headers: getHeaders(token), 
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        await fetchEvents();
        return true;
      } else {
        alert(`✕ Event Error: ${data.error || 'Invalid parameters.'}`);
        return false;
      }
    } catch (e) { 
      return false; 
    } finally {
      setLoading(false);
    }
  };

  // 4. UPDATE EVENT[cite: 7]
  const updateEvent = async (id, payload) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/admin/events/${id}`, {
        method: 'PUT',
        headers: getHeaders(token), 
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        await fetchEvents();
        return true;
      } else {
        alert(`✕ Update Error: ${data.error || 'Failed to update.'}`);
        return false;
      }
    } catch (e) { 
      return false; 
    } finally {
      setLoading(false);
    }
  };

  // 5. DELETE EVENT[cite: 7]
  const deleteEvent = async (id) => {
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/admin/events/${id}`, {
        method: 'DELETE',
        headers: getHeaders(token)
      });
      if (res.ok) {
        await fetchEvents();
        return true;
      }
    } catch (e) { 
      return false; 
    } finally {
      setLoading(false);
    }
  };

  return children({
    events,
    registrations,
    loading,
    fetchEvents,
    fetchRegistrations,
    createEvent,
    updateEvent, // 🌟 FIXED: Passed explicitly here so the view layer can access it!
    deleteEvent
  });
}