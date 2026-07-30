import { createContext, useContext, useState, useCallback } from 'react';
import { loginUser, registerUser } from '../api/client';

const AuthContext = createContext(null);

const STORAGE_TOKEN_KEY = 'dealership_token';
const STORAGE_USER_KEY = 'dealership_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });
  const [authError, setAuthError] = useState(null);

  const persistSession = (token, userData) => {
    localStorage.setItem(STORAGE_TOKEN_KEY, token);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userData));
    setUser(userData);
  };

  const login = useCallback(async (email, password) => {
    setAuthError(null);
    try {
      const { data } = await loginUser({ email, password });
      persistSession(data.token, data.user);
      return true;
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Login failed. Check your credentials.');
      return false;
    }
  }, []);

  const register = useCallback(async (name, email, password) => {
    setAuthError(null);
    try {
      const { data } = await registerUser({ name, email, password });
      persistSession(data.token, data.user);
      return true;
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Registration failed.');
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setUser(null);
  }, []);

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, register, logout, authError }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
