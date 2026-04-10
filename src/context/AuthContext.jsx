import { createContext, useContext, useState, useEffect } from "react";
import { fetchUsers } from "../data/usersDB";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedSession = localStorage.getItem("user_session");
    if (savedSession) setUser(JSON.parse(savedSession));
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const users = await fetchUsers();
    const found = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    
    if (found) {
      const sessionData = { id: found.id, name: found.name, email: found.email, badge: found.badge };
      setUser(sessionData);
      localStorage.setItem("user_session", JSON.stringify(sessionData));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user_session");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);