import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Leemos del localStorage para no perder sesión al recargar
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')) || null);
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [access, setAccess] = useState(() => JSON.parse(localStorage.getItem('access')) || []);

  const login = (userData, tokenData, accessData) => {
    setUser(userData);
    setToken(tokenData);
    setAccess(accessData);
    
    localStorage.setItem('token', tokenData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('access', JSON.stringify(accessData));
  };

  const logout = () => {
    setUser(null);
    setToken('');
    setAccess([]);
    localStorage.clear();
  };

  return (
    <AuthContext.Provider value={{ user, token, access, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);