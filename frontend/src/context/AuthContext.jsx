import React from "react";
import { apiUrl } from "@/config";

const TOKEN_KEY = "helados_gyg_token";

export const AuthContext = React.createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = React.useState(null);
  const [token, setToken] = React.useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = React.useState(true);

  const logout = React.useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshMe = React.useCallback(async (t) => {
    const tok = t ?? localStorage.getItem(TOKEN_KEY);
    if (!tok) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(apiUrl("/auth/me"), {
        headers: { Authorization: `Bearer ${tok}` },
      });
      if (!res.ok) {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
        setLoading(false);
        return;
      }
      const data = await res.json();
      setUser(data);
      setToken(tok);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = React.useCallback(async (email, password) => {
    const res = await fetch(apiUrl("/auth/login"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      let msg = "Error al iniciar sesión";
      try {
        const err = await res.json();
        if (typeof err.detail === "string") msg = err.detail;
        else if (Array.isArray(err.detail)) msg = err.detail.map((d) => d.msg || d.type || "").filter(Boolean).join(", ");
      } catch {
        /* ignore */
      }
      throw new Error(msg);
    }
    const data = await res.json();
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setToken(data.access_token);
    await refreshMe(data.access_token);
  }, [refreshMe]);

  const authFetch = React.useCallback(
    async (path, opts = {}) => {
      const t = localStorage.getItem(TOKEN_KEY);
      const headers = { ...(opts.headers || {}), Authorization: `Bearer ${t}` };
      return fetch(apiUrl(path), { ...opts, headers });
    },
    []
  );

  const hasPerm = React.useCallback(
    (module, action) => {
      if (!user) return false;
      if (user.is_admin || user.is_super_admin) return true;
      const block = (user.permissions && user.permissions[module]) || {};
      return Boolean(block[action]);
    },
    [user]
  );

  const value = React.useMemo(
    () => ({
      user,
      token,
      loading,
      login,
      logout,
      authFetch,
      hasPerm,
      refreshMe,
    }),
    [user, token, loading, login, logout, authFetch, hasPerm, refreshMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth fuera de AuthProvider");
  return ctx;
}
