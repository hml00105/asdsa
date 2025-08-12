import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem('token')
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load user from token on mount
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        const res = await fetch('http://localhost:3001/api/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          setUser(null);
          setToken(null);
          localStorage.removeItem('token');
        }
      } catch {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
      }
      setLoading(false);
    };
    fetchUser();
    // eslint-disable-next-line
  }, [token]);

  // Login function
  const login = async (identifier, password) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        setToken(data.token);
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setLoading(false);
        return true;
      } else {
        setLoading(false);
        return false;
      }
    } catch {
      setLoading(false);
      return false;
    }
  };

  // Register function
  const register = async (username, email, password) => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }), // no role
      });
      if (res.ok) {
        // Try auto-login with username, then email if that fails
        let success = await login(username, password);
        if (!success) {
          success = await login(email, password);
        }
        setLoading(false);
        if (!success) {
          setError("Registration succeeded, but auto-login failed. Please log in manually.");
        }
        return success;
      } else {
        setLoading(false);
        const data = await res.json();
        setError(data.error || "Registration failed. Try a different username or email.");
        return false;
      }
    } catch {
      setLoading(false);
      setError("Registration failed due to a network error.");
      return false;
    }
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  // Helper to check if user is admin
  const isAdmin = () => user && user.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, token, error, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}; 