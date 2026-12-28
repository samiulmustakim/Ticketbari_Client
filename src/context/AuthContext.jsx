"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";
import api from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("tb_jwt") : null;
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get("/api/auth/me");
      setUser(data.user);
    } catch {
      localStorage.removeItem("tb_jwt");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const syncAndLogin = async ({ name, email, photoURL }) => {
    const { data } = await api.post("/api/auth/sync", { name, email, photoURL });
    localStorage.setItem("tb_jwt", data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("tb_jwt");
    setUser(null);
  };

  const getDashboardPath = () => {
    if (!user) return "/login";
    if (user.role === "admin") return "/dashboard/admin/profile";
    if (user.role === "vendor") return "/dashboard/vendor/profile";
    return "/dashboard/user/profile";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        syncAndLogin,
        logout,
        refreshUser: loadUser,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);