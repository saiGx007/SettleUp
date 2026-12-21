import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    api.get('/auth/me')
      .then((r) => setUser(r.data))
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, []);

  const value = {
    user,
    ready,
    login: async (email, password) => {
      const r = await api.post('/auth/login', { email, password });
      setUser(r.data);
    },
    register: async (name, email, password) => {
      await api.post('/auth/register', { name, email, password });
      const r = await api.post('/auth/login', { email, password });
      setUser(r.data);
    },
    logout: async () => {
      await api.post('/auth/logout');
      setUser(null);
    },
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
