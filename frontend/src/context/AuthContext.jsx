import { createContext, useContext, useState, useEffect } from "react";
import api from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem("edrsp_token");
      const storedUser = localStorage.getItem("user");
      if (token && storedUser) {
        setUser(JSON.parse(storedUser));
        try {
          const res = await api.get("/me");
          setUser(res.data);
          localStorage.setItem("user", JSON.stringify(res.data));
          await fetchPermissions();
        } catch {
          localStorage.removeItem("edrsp_token");
          localStorage.removeItem("user");
          setUser(null);
        }
      }
      setLoading(false);
    };
    init();
  }, []);

  const fetchPermissions = async () => {
    try {
      const res = await api.get("/permissions/mine");
      setPermissions(res.data || {});
    } catch {
      setPermissions({});
    }
  };

  const login = async (email, password) => {
    const res = await api.post("/login", { email, password });
    const { user: loggedUser, token } = res.data;
    localStorage.setItem("edrsp_token", token);
    localStorage.setItem("user", JSON.stringify(loggedUser));
    setUser(loggedUser);
    await fetchPermissions();
    return loggedUser;
  };

  const register = async (form) => {
    const res = await api.post("/register", form);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post("/logout");
    } catch {
      
    }
    localStorage.removeItem("edrsp_token");
    localStorage.removeItem("user");
    setUser(null);
    setPermissions({});
  };

  const hasRole = (roles = []) => {
    if (!user?.role) return false;
    return roles.includes(user.role);
  };

  const hasPermission = (module, action) => {
    if (!user) return false;
    if (["super_admin", "admin"].includes(user.role)) return true;
    return !!permissions?.[module]?.[action];
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, hasRole, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}