import { createContext, useContext, useMemo, useState } from 'react';
import { apiRequest } from '../api';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('medislot-session')) || { user: null, token: null, role: null }; }
    catch { return { user: null, token: null, role: null }; }
  });

  async function login(email, password) {
    const data = await apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    const next = { user: data.user, token: data.token, role: data.user.role };
    setSession(next);
    localStorage.setItem('medislot-session', JSON.stringify(next));
    return data;
  }
  function logout() {
    const empty = { user: null, token: null, role: null };
    setSession(empty);
    localStorage.removeItem('medislot-session');
  }
  const value = useMemo(() => ({ ...session, login, logout }), [session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
