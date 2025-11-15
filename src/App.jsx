import { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Sidebar from './components/Sidebar';
import Chat from './components/Chat';
import Profile from './components/Profile';
import { api } from './utils/api';
import './App.css';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadUsers();
      const interval = setInterval(loadUsers, 10000);
      return () => clearInterval(interval);
    }
  }, [currentUser]);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const user = await api.auth.me();
        setCurrentUser(user);
      } catch (err) {
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  };

  const loadUsers = async () => {
    try {
      const data = await api.users.getAll();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setSelectedUser(null);
    setUsers([]);
  };

  const handleUpdateProfile = (updatedUser) => {
    setCurrentUser(updatedUser);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!currentUser) {
    return <Auth onLogin={setCurrentUser} />;
  }

  return (
    <div className="app">
      <Sidebar
        users={users}
        currentUser={currentUser}
        selectedUser={selectedUser}
        onSelectUser={setSelectedUser}
        onLogout={handleLogout}
        onOpenProfile={() => setShowProfile(true)}
      />
      <Chat
        currentUser={currentUser}
        selectedUser={selectedUser}
        onBack={() => setSelectedUser(null)}
      />
      {showProfile && (
        <Profile
          user={currentUser}
          onClose={() => setShowProfile(false)}
          onUpdate={handleUpdateProfile}
        />
      )}
    </div>
  );
}