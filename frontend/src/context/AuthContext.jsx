import React, { createContext, useState, useEffect } from 'react';

// Demo authentication – no real backend endpoint exists.
// Stores a fake user object in localStorage to persist across reloads.

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('cinesync_user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const login = (email, password) => {
    // Simple validation – in real app call backend.
    if (!email || !password) throw new Error('Email and password required');
    const fakeUser = { id: 1, name: email.split('@')[0], email, token: 'demo-token' };
    localStorage.setItem('cinesync_user', JSON.stringify(fakeUser));
    setUser(fakeUser);
  };

  const logout = () => {
    localStorage.removeItem('cinesync_user');
    setUser(null);
  };

  const register = (name, email, password) => {
    // No backend – treat as successful login.
    login(email, password);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

