import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "../../lib/api";

const PermissionsContext = createContext({
  user: null,
  loading: true,
  can: () => false,
  refresh: () => {},
});

export function PermissionsProvider({ children }) {
  const [user, setUser] = useState(null);
  const [matrix, setMatrix] = useState({});
  const [loading, setLoading] = useState(true);

  const charger = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await api.get("/auth/me");
      const u = meRes.data;
      setUser(u);

      if (u?.role) {
        const permRes = await api.get(`/admin/permissions/${u.role}`);
        setMatrix(permRes.data || {});
      } else {
        setMatrix({});
      }
    } catch (e) {
      console.error("Erreur de chargement des permissions", e);
      setUser(null);
      setMatrix({});
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    charger();
  }, [charger]);

  function can(moduleKey, actionKey) {
    
    if (!user) return false;
    return !!matrix[moduleKey]?.[actionKey];
  }

  return (
    <PermissionsContext.Provider value={{ user, loading, can, refresh: charger }}>
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  return useContext(PermissionsContext);
}

export function useCan() {
  return usePermissions().can;
}