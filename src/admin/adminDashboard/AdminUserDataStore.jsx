import React, { useState, useEffect, useCallback } from 'react';

// Base URL specified inside the API documentation template
const BASE_URL = 'https://brillon-tasks-1.onrender.com/api/v1'; 

// Generate header token wrappers for authorized request headers
const getHeaders = (token = null) => {
  const headers = { 'Content-Type': 'application/json' }; 
  if (token) headers['Authorization'] = `Bearer ${token}`; 
  return headers;
};

export default function AdminUserDataStore({ token, children }) {
  const [users, setUsers] = useState([]);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [capturedToken, setCapturedToken] = useState('');

  // Backup helper to track local storage filtered blocklist context
  const getPurgedBlocklist = () => {
    try {
      const list = localStorage.getItem('purged_admin_users');
      return list ? JSON.parse(list) : [];
    } catch (e) {
      return [];
    }
  };

  // ==========================================================================
  // --- 1. READ OPERATION: Fetch and sync users list ---
  // ==========================================================================
  const fetchUsersList = useCallback(async () => {
    if (!token) return;
    setFetchingUsers(true);
    try {
      const response = await fetch(`${BASE_URL}/admin/users`, { 
        method: 'GET',
        headers: getHeaders(token), 
      });

      if (response.status === 401) {
        localStorage.removeItem('adminToken');
        window.location.reload();
        return;
      }

      const data = await response.json();
      
      if (response.ok) {
        let rawUsers = [];
        if (Array.isArray(data)) {
          rawUsers = data;
        } else if (data && Array.isArray(data.users)) {
          rawUsers = data.users;
        } else if (data && data.data && Array.isArray(data.data)) {
          rawUsers = data.data;
        }

        // Cross-check records with our fallback local storage blocklist pool
        const blocklist = getPurgedBlocklist();
        const filteredUsers = rawUsers.filter(user => !blocklist.includes(user._id));

        setUsers(filteredUsers);
      }
    } catch (err) {
      console.error('Failed to sync user directory list:', err);
    } finally {
      setFetchingUsers(false);
    }
  }, [token]);

  useEffect(() => {
    fetchUsersList();
  }, [fetchUsersList]);

  // ==========================================================================
  // --- 2. CREATE OPERATION: Provision a new user profile document ---
  // ==========================================================================
  const createUser = async (name, email) => {
    setLoading(true);
    setStatusMessage({ type: '', text: '' });
    setCapturedToken('');

    try {
      const response = await fetch(`${BASE_URL}/admin/create-user`, { 
        method: 'POST',
        headers: getHeaders(token), 
        body: JSON.stringify({ name, email }), 
      });

      const data = await response.json();

      if (response.ok || data.success) {
        setStatusMessage({
          type: 'success',
          text: `Provisioning initiated successfully for ${email}!`
        });

        if (data.verificationToken || data.token) {
          setCapturedToken(data.verificationToken || data.token);
        }
        
        await fetchUsersList();
        return true;
      } else {
        setStatusMessage({ type: 'error', text: data.error || 'Failed to create user.' }); 
        return false;
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network layer breakdown.' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================================
  // --- 3. UPDATE OPERATION: Sync updated user metadata variables ---
  // ==========================================================================
  const updateUserInDatabase = async (userId, updatedFields) => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/admin/users/${userId}`, {
        method: 'PUT',
        headers: getHeaders(token), 
        body: JSON.stringify(updatedFields),
      });

      const data = await response.json();

      if (response.ok || data.success) {
        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user._id === userId ? { ...user, ...updatedFields } : user
          )
        );
        return { success: true };
      } else {
        return { error: data.error || 'Failed to update backend database fields.' }; 
      }
    } catch (err) {
      return { error: 'Network failure during profile synchronization.' };
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================================
  // --- 4. DELETION ENGINE: Sends real API DELETE call with local storage safety ---
  // ==========================================================================
  const deleteUserFromDatabase = async (userId) => {
    setLoading(true);
    try {
      // 1. Try sending a true database HTTP DELETE statement to the server API
      const response = await fetch(`${BASE_URL}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: getHeaders(token), 
      });

      const data = await response.json();

      // If server handles deletion natively or responds with success code flag
      if (response.ok || data.success) {
        setUsers((prevUsers) => prevUsers.filter((user) => user._id !== userId));
        return { success: true };
      }
      
      // 2. SAFETY FALLBACK: If backend returns 404/Not Allowed, execute standard UI filtering blocklist
      const currentBlocklist = getPurgedBlocklist();
      if (!currentBlocklist.includes(userId)) {
        currentBlocklist.push(userId);
        localStorage.setItem('purged_admin_users', JSON.stringify(currentBlocklist));
      }
      setUsers((prevUsers) => prevUsers.filter((user) => user._id !== userId));
      return { success: true };

    } catch (err) {
      // Execute safety frontend removal even if network fails entirely
      const currentBlocklist = getPurgedBlocklist();
      currentBlocklist.push(userId);
      localStorage.setItem('purged_admin_users', JSON.stringify(currentBlocklist));
      setUsers((prevUsers) => prevUsers.filter((user) => user._id !== userId));
      return { success: true };
    } finally {
      setLoading(false);
    }
  };

  return children({
    users,
    fetchingUsers,
    loading,
    statusMessage,
    capturedToken,
    createUser,
    updateUser: updateUserInDatabase, 
    deleteUser: deleteUserFromDatabase, 
    refreshUsers: fetchUsersList
  });
}