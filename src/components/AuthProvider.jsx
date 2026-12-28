"use client";

import { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = async () => {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("tb_jwt") : null;
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      const { data } = await api.get("/api/auth/me");
      setUser(data.user);
    } catch {
      localStorage.removeItem("tb_jwt");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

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

  return (
    <AuthContext.Provider
      value={{ user, loading, syncAndLogin, logout, refreshUser: loadUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);