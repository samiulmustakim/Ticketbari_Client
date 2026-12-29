"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";

const AuthContext = createContext(null);
const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");
const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

function normalizeRole(role) {
  const value = String(role || "user").toLowerCase().trim();
  if (value === "admin" || value === "vendor" || value === "user") {
    return value;
  }
  return "user";
}

function normalizeUser(raw) {
  if (!raw) return null;
  const photoURL = raw.photoURL || raw.avatar || raw.image || DEFAULT_AVATAR;
  const role = normalizeRole(raw.role);
  return {
    ...raw,
    photoURL,
    avatar: photoURL,
    role,
  };
}

export function resolveDashboardPath(role) {
  const normalized = normalizeRole(role);
  if (normalized === "admin") return "/dashboard/admin";
  if (normalized === "vendor") return "/dashboard/vendor";
  return "/dashboard/user/profile";
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authSyncing, setAuthSyncing] = useState(false);

  const persistAuth = useCallback((nextUser, nextToken) => {
    const normalized = normalizeUser(nextUser);
    setUser(normalized);

    if (typeof window !== "undefined") {
      if (normalized) {
        localStorage.setItem("ticketbari_user", JSON.stringify(normalized));
      } else {
        localStorage.removeItem("ticketbari_user");
      }

      if (typeof nextToken === "string" && nextToken.length > 0) {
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
      token ||
      (typeof window !== "undefined"
        ? localStorage.getItem("ticketbari_token")
        : null);

    setAuthSyncing(true);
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
      return null;
    } finally {
      setAuthSyncing(false);
    }
    return null;
  }, [persistAuth, token]);

  const logout = useCallback(async () => {
    setAuthSyncing(true);
    try {
      await fetch(`${API_BASE}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
    } finally {
      persistAuth(null, null);
      setAuthSyncing(false);
    }
  }, [persistAuth]);

  const getDashboardPath = useCallback(
    (roleOverride) => resolveDashboardPath(roleOverride || user?.role),
    [user?.role]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      authSyncing,
      isAuthenticated: Boolean(user),
      role: user?.role || "user",
      apiBase: API_BASE,
      defaultAvatar: DEFAULT_AVATAR,
      setUser: (u) => persistAuth(u, token),
      persistAuth,
      refreshProfile,
      logout,
      getDashboardPath,
    }),
    [
      user,
      token,
      loading,
      authSyncing,
      persistAuth,
      refreshProfile,
      logout,
      getDashboardPath,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}