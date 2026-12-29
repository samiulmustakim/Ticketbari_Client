"use client";

import { createContext, useContext, useEffect, useState, useCallback } from "react";

const AuthContext = createContext(null);
const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");
const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

function normalizeUser(raw) {
  if (!raw) return null;
  const photoURL = raw.photoURL || raw.avatar || raw.image || DEFAULT_AVATAR;
  return {
    ...raw,
    photoURL,
    avatar: photoURL,
    role: raw.role || "user",
  };
}

export function resolveDashboardPath(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/user/profile";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const persistAuth = useCallback((nextUser, nextToken) => {
    const normalized = normalizeUser(nextUser);
    setUser(normalized);

    if (typeof window !== "undefined") {
      if (normalized) {
        localStorage.setItem("ticketbari_user", JSON.stringify(normalized));
      } else {
        localStorage.removeItem("ticketbari_user");
      }

      if (nextToken) {
        setToken(nextToken);
        localStorage.setItem("ticketbari_token", nextToken);
      } else if (nextToken === null) {
        setToken(null);
        localStorage.removeItem("ticketbari_token");
      }
    }
  }, []);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("ticketbari_user");
      const savedToken = localStorage.getItem("ticketbari_token");
      if (savedUser) {
        setUser(normalizeUser(JSON.parse(savedUser)));
      }
      if (savedToken) {
        setToken(savedToken);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken =
      token || (typeof window !== "undefined" ? localStorage.getItem("ticketbari_token") : null);

    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        credentials: "include",
        headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : {},
      });
      if (!res.ok) return null;
      const data = await res.json();
      const fetchedUser = data?.user || data?.data || data;
      if (fetchedUser?.email) {
        persistAuth(fetchedUser, activeToken);
        return normalizeUser(fetchedUser);
      }
    } catch {
      // লোকাল স্টেট ঠিক রাখুন
    }
    return null;
  }, [persistAuth, token]);

  const logout = useCallback(async () => {
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ইগনোর
    }
    persistAuth(null, null);
  }, [persistAuth]);

  const getDashboardPath = useCallback(
    (roleOverride) => resolveDashboardPath(roleOverride || user?.role),
    [user?.role]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        apiBase: API_BASE,
        defaultAvatar: DEFAULT_AVATAR,
        setUser: (u) => persistAuth(u, token),
        persistAuth,
        refreshProfile,
        logout,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}