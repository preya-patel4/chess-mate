import React, { createContext, useContext, useEffect, useState } from 'react';
import { getUserProfile, loginUser, registerUser } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('smart_chess_token'));
  const [loading, setLoading] = useState(true);
  // Show the instructions popup automatically right after logging in
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await getUserProfile();
        setUser(data.user);
      } catch (err) {
        localStorage.removeItem('smart_chess_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadUser();
  }, [token]);

  async function login(email, password) {
    const data = await loginUser({ email, password });
    localStorage.setItem('smart_chess_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setShowInstructions(true);
    return data;
  }

  async function register(username, email, password) {
    const data = await registerUser({ username, email, password });
    localStorage.setItem('smart_chess_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setShowInstructions(true);
    return data;
  }

  function logout() {
    localStorage.removeItem('smart_chess_token');
    setToken(null);
    setUser(null);
    setShowInstructions(false);
  }

  function updateUser(updatedFields) {
    setUser((prev) => {
      if (!prev) return updatedFields;
      return { ...prev, ...updatedFields };
    });
  }

  async function refreshUser() {
    if (!token) return;
    try {
      const data = await getUserProfile();
      setUser(data.user);
    } catch (err) {
      // Ignore refresh error
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        showInstructions,
        setShowInstructions,
        login,
        register,
        logout,
        updateUser,
        refreshUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
