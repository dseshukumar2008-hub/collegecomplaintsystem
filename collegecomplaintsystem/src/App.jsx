import React, { useState, useEffect } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { io } from 'socket.io-client';
import { Home, Login, Register, AdminLogin } from './Home';
import StudentDashboard, { AddComplaint } from './StudentDashboard';
import AdminDashboard from './AdminDashboard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getComplaintsCacheKey = (u) => (u && u.id && u.role ? `complaints_${u.role}_${u.id}` : null);

// --- MAIN APP COMPONENT ---
export default function App() {
  const initialToken = sessionStorage.getItem('token') || null;
  let initialUser = null;
  try {
    const rawUser = sessionStorage.getItem('user');
    initialUser = initialToken && rawUser ? JSON.parse(rawUser) : null;
  } catch {
    initialUser = null;
  }

  let initialComplaints = [];
  try {
    const cacheKey = getComplaintsCacheKey(initialUser);
    const rawComplaints = cacheKey ? sessionStorage.getItem(cacheKey) : null;
    initialComplaints = rawComplaints ? JSON.parse(rawComplaints) : [];
  } catch {
    initialComplaints = [];
  }

  const [user, setUser] = useState(initialUser); //user stores logged in user information.
  const [token, setToken] = useState(initialToken); //stores JWT token for authenticated API requests.
  const [view, setView] = useState(initialToken && initialUser ? 'dashboard' : 'home'); //This controls which page should be displayed.
  const [authLoading, setAuthLoading] = useState(false);
  const [complaints, setComplaints] = useState(initialComplaints); //This stores all complaints fetched from MongoDB.

  const fetchComplaints = async (authToken, targetUser = user) => {
    if (!authToken) return;
    try {
      const response = await fetch(`${API_URL}/api/complaints`, {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });
      const data = await response.json();
      if (response.ok && data.success) {
        const fresh = data.data || [];
        setComplaints(fresh);
        const cacheKey = getComplaintsCacheKey(targetUser);
        if (cacheKey) {
          sessionStorage.setItem(cacheKey, JSON.stringify(fresh));
        }
      } else {
        toast.error(data.message || 'Failed to load complaints');
      }
    } catch (err) {
      toast.error('Unable to reach server while loading complaints');
    }
  };

  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = sessionStorage.getItem('token');
      if (!savedToken) {
        setAuthLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${savedToken}`
          }
        });

        const data = await response.json();

        if (response.ok && data.success) {
          setUser(data.user);
          sessionStorage.setItem('user', JSON.stringify(data.user));
          setToken(savedToken);
          await fetchComplaints(savedToken, data.user);
          setView('dashboard');
        } else if (response.status === 401 || response.status === 403 || response.status === 404) {
          const cacheKey = getComplaintsCacheKey(initialUser);
          if (cacheKey) sessionStorage.removeItem(cacheKey);
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('user');
          setUser(null);
          setToken(null);
          setComplaints([]);
          setView('home');
        }
      } catch (err) {
        console.error('Session verification error:', err);
      } finally {
        setAuthLoading(false);
      }
    };

    restoreSession();
  }, []);

  useEffect(() => {
    const activeToken = token || sessionStorage.getItem('token');
    if (!user || !activeToken) return;

    const socket = io(API_URL, {
      auth: { token: activeToken }
    });

    socket.on('connect', () => {
      fetchComplaints(activeToken, user);
    });

    socket.on('complaint:updated', (updatedComplaint) => {
      setComplaints((prev) => {
        const updated = prev.map((c) => (c._id === updatedComplaint._id ? updatedComplaint : c));
        const cacheKey = getComplaintsCacheKey(user);
        if (cacheKey) sessionStorage.setItem(cacheKey, JSON.stringify(updated));
        return updated;
      });
    });

    socket.on('complaint:created', (newComplaint) => {
      if (user.role !== 'admin') return;
      setComplaints((prev) => {
        if (prev.some((c) => c._id === newComplaint._id)) return prev;
        const updated = [newComplaint, ...prev];
        const cacheKey = getComplaintsCacheKey(user);
        if (cacheKey) sessionStorage.setItem(cacheKey, JSON.stringify(updated));
        return updated;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [user?.id, user?.role, token]);

  const handleLogin = (userData, authToken) => {
    if (authToken) {
      sessionStorage.setItem('token', authToken);
    }
    if (userData) {
      sessionStorage.setItem('user', JSON.stringify({
        id: userData.id,
        name: userData.name,
        email: userData.email,
        role: userData.role
      }));
    }
    setUser(userData);
    setToken(authToken || null);
    fetchComplaints(authToken, userData);
    setView('dashboard');
  };

  const handleLogout = () => {
    const cacheKey = getComplaintsCacheKey(user);
    if (cacheKey) sessionStorage.removeItem(cacheKey);
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    setUser(null);  //removes current user
    setToken(null); //clears JWT token
    setComplaints([]);
    setView('home'); //redirects user to home page 
  };

  const addComplaint = async (complaint) => {
    try {
      const activeToken = token || sessionStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/complaints`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${activeToken}`
        },
        body: JSON.stringify({
          title: complaint.title,
          category: complaint.category,
          description: complaint.description
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setComplaints((prev) => {
          const updated = [data.data, ...prev];
          const cacheKey = getComplaintsCacheKey(user);
          if (cacheKey) sessionStorage.setItem(cacheKey, JSON.stringify(updated));
          return updated;
        });
      } else {
        toast.error(data.message || 'Failed to submit complaint');
      }
    } catch (err) {
      toast.error('Unable to reach server while submitting complaint');
    }
  };

  const updateComplaintStatus = async (id, newStatus, resolutionMessage) => {
    const previousComplaints = complaints;

    // Optimistic UI update
    setComplaints((prev) => {
      const updated = prev.map((c) =>
        c._id === id
          ? {
              ...c,
              status: newStatus,
              ...(resolutionMessage !== undefined ? { resolutionMessage } : {}),
              updatedAt: new Date().toISOString()
            }
          : c
      );
      const cacheKey = getComplaintsCacheKey(user);
      if (cacheKey) sessionStorage.setItem(cacheKey, JSON.stringify(updated));
      return updated;
    });

    try {
      const activeToken = token || sessionStorage.getItem('token');
      const payload = { status: newStatus };
      if (resolutionMessage !== undefined) {
        payload.resolutionMessage = resolutionMessage;
      }
      const response = await fetch(`${API_URL}/api/complaints/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${activeToken}`
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setComplaints((prev) => {
          const updated = prev.map(c => (c._id === id ? data.data : c));
          const cacheKey = getComplaintsCacheKey(user);
          if (cacheKey) sessionStorage.setItem(cacheKey, JSON.stringify(updated));
          return updated;
        });
      } else {
        setComplaints(previousComplaints);
        const cacheKey = getComplaintsCacheKey(user);
        if (cacheKey) sessionStorage.setItem(cacheKey, JSON.stringify(previousComplaints));
        toast.error(data.message || 'Failed to update complaint status');
      }
    } catch (err) {
      setComplaints(previousComplaints);
      const cacheKey = getComplaintsCacheKey(user);
      if (cacheKey) sessionStorage.setItem(cacheKey, JSON.stringify(previousComplaints));
      toast.error('Unable to reach server while updating status');
    }
  };

  //This function decides which page should be displayed.
  const renderView = () => {
    switch (view) {
      case 'home':
        return <Home setView={setView} />;
      case 'login':
        return <Login handleLogin={handleLogin} setView={setView} />; //Displays Login page and passes functions as props.
      case 'register':
        return <Register setView={setView} />;
      case 'admin-login':
        return <AdminLogin handleLogin={handleLogin} setView={setView} />;
      case 'dashboard':
        return user?.role === 'admin' //Displays dashboard depending on user role.
          ? <AdminDashboard complaints={complaints} updateStatus={updateComplaintStatus} logout={handleLogout} />
          : <StudentDashboard user={user} complaints={complaints} addComplaint={addComplaint} logout={handleLogout} setView={setView} />;
      case 'add-complaint':
        return <AddComplaint addComplaint={addComplaint} setView={setView} />;
      default:
        return <Home setView={setView} />;
    }
  };
  
  //Displays the selected page inside main container.
  return (
    <div className="app-container">
      <Toaster position="top-right" />
      {authLoading ? <LoadingSpinner /> : renderView()}
    </div>
  );
}

function LoadingSpinner() {
  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f8fafc'
      }}
    >
      <div className="animate-spin"></div>
      <p style={{ marginTop: '20px', color: '#64748b', fontSize: '14px', fontWeight: '500' }}>Loading...</p>
    </div>
  );
}
