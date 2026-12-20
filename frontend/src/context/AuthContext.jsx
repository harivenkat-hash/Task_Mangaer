import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearToken, fetchMe, getToken, loginUser, registerUser, setToken, setUnauthorizedHandler,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!getToken());

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!getToken()) return;
    fetchMe()
      .then((res) => setUser(res.data.user))
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, [logout]);

  const handleAuth = (res) => {
    setToken(res.data.token);
    setUser(res.data.user);
  };

  const login = async (email, password) => handleAuth(await loginUser({ email, password }));
  const register = async (name, email, password) =>
    handleAuth(await registerUser({ name, email, password }));

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
