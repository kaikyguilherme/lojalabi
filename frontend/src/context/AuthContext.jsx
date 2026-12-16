import { createContext, useContext, useState, useCallback } from 'react';
import api, { TOKEN_KEY } from '../api';

const AuthContext = createContext(null);

function decode(token) {
  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(b64));
  } catch {
    return null;
  }
}

function readStoredToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  const payload = token && decode(token);
  if (payload && payload.exp * 1000 > Date.now()) return token;
  localStorage.removeItem(TOKEN_KEY);
  return null;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken);
  const username = token ? decode(token)?.username : null;

  const login = useCallback(async (user, password) => {
    const { data } = await api.post('/auth/login', { username: user, password });
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!token, username, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);