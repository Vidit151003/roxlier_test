import { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const token = localStorage.getItem('token');
      const user = JSON.parse(localStorage.getItem('user') || 'null');
      return token && user ? { token, user } : null;
    } catch {
      return null;
    }
  });

  const setSession = useCallback((data) => {
    if (data) {
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setAuth({ token: data.access_token, user: data.user });
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setAuth(null);
    }
  }, []);

  const logout = useCallback(() => setSession(null), [setSession]);

  return (
    <AuthContext.Provider value={{ auth, setSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
