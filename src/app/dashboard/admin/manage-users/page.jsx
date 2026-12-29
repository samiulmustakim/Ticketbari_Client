"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  Search,
  ShieldCheck,
  UserX,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import DashboardShell from "@/components/DashboardShell";
import { cn } from "@/lib/utils";

function getStoredToken() {
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("ticketbari_token") ||
    ""
  );
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function ManageUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const tableRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = tableRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const fetchUsers = async () => {
    setLoading(true);
    setError("");

    try {
      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/api/admin/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || `Failed to load users (${res.status})`);
      }

      const list = Array.isArray(data)
        ? data
        : data.users || data.data || [];
      setUsers(list);
    } catch (err) {
      setError(err?.message || "Could not load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (userId, nextRole) => {
    setBusyId(userId);
    setError("");
    setMessage("");

    try {
      const token = getStoredToken();
      const res = await fetch(`${API_BASE}/api/admin/users/${userId}/role`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: nextRole }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Role update failed.");
      }

      setUsers((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, role: nextRole } : u))
      );
      setMessage("User role updated.");
    } catch (err) {
      setError(err?.message || "Could not update role.");
    } finally {
      setBusyId("");
    }
  };

  const handleStatusToggle = async (user) => {
    const nextStatus = user.status === "blocked" ? "active" : "blocked";
    setBusyId(user._id);
    setError("");
    setMessage("");

    try {
      const token = getStoredToken();
      const res = await fetch(
        `${API_BASE}/api/admin/users/${user._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Status update failed.");
      }

      setUsers((prev) =>
        prev.map((u) =>
          u._id === user._id ? { ...u, status: nextStatus } : u
        )
      );
      setMessage(
        nextStatus === "blocked" ? "User blocked." : "User reactivated."
      );
    } catch (err) {
      setError(err?.message || "Could not update status.");
    } finally {
      setBusyId("");
    }
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const roleMatch = roleFilter === "all" || u.role === roleFilter;
      const textMatch =
        !q ||
        String(u.name || "").toLowerCase().includes(q) ||
        String(u.email || "").toLowerCase().includes(q) ||
        String(u.role || "").toLowerCase().includes(q);
      return roleMatch && textMatch;
    });
  }, [users, search, roleFilter]);

  return (
    <DashboardShell requiredRole="admin">
      <MotionConfig reducedMotion="user">
        <div className="space-y-6 rounded-3xl bg-white/85 p-4 text-slate-900 sm:p-6 dark:bg-[#09051a]/75 dark:text-slate-100">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-violet-600 dark:text-fuchsia-300">
                Access Control
              </p>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white md:text-3xl">
                Manage <span className="text-gradient-aurora">Users</span>
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                View accounts, update roles, and block or unblock users.
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={fetchUsers}
              disabled={loading}
              className="aurora-card inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-800 transition disabled:opacity-50 dark:text-slate-200"
            >
              <RefreshCw
                className={cn(
                  "relative z-10 h-3.5 w-3.5 text-violet-600 dark:text-fuchsia-300",
                  loading && "animate-spin"
                )}
              />
              <span className="relative z-10">Refresh</span>
            </motion.button>
          </motion.div>

          <div className="aurora-card flex flex-wrap items-center gap-3 p-4">
            <div className="relative z-10 min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-violet-500 dark:text-fuchsia-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, or role..."
                className="w-full rounded-2xl border border-slate-900/15 bg-white/90 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 dark:border-white/15 dark:bg-slate-950/75 dark:text-white dark:focus:border-fuchsia-400"
              />
            </div>

            <div className="relative z-10 flex items-center gap-1.5">
              {["all", "user", "vendor", "admin"].map((role) => {
                const active = roleFilter === role;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setRoleFilter(role)}
                    className={cn(
                      "relative rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition-colors",
                      active
                        ? "text-white"
                        : "bg-slate-900/[0.05] text-slate-700 hover:text-slate-950 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:text-white"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-users-filter-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600"
                      />
                    )}
                    <span className="relative z-10">{role}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-600 dark:text-rose-300"
              >
                {error}
              </motion.div>
            )}

            {message && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300"
              >
                {message}
              </motion.div>
            )}
          </AnimatePresence>

          <div
            ref={tableRef}
            onMouseMove={handleMouseMove}
            className="aurora-card overflow-x-auto bg-white/95 dark:bg-[#100a24]/85"
          >
            <table className="relative z-10 w-full text-left text-sm">
              <thead className="border-b border-slate-900/10 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:border-white/10 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-5 py-4">Role</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center text-slate-500 dark:text-slate-400"
                    >
                      Loading users...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center text-slate-500 dark:text-slate-400"
                    >
                      No users found.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user, idx) => {
                    const isBlocked = user.status === "blocked";
                    const isBusy = busyId === user._id;

                    return (
                      <motion.tr
                        key={user._id}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.35,
                          delay: Math.min(idx * 0.04, 0.25),
                        }}
                        className="transition-colors hover:bg-violet-500/[0.05] dark:hover:bg-fuchsia-500/[0.06]"
                      >
                        <td className="px-5 py-4">
                          <p className="font-bold text-slate-900 dark:text-white">
                            {user.name || "Unnamed User"}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {user.email}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <select
                            value={user.role || "user"}
                            disabled={isBusy}
                            onChange={(e) =>
                              handleRoleChange(user._id, e.target.value)
                            }
                            className="rounded-xl border border-slate-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-violet-500 focus:outline-none disabled:opacity-50 dark:border-white/15 dark:bg-slate-950/80 dark:text-white dark:focus:border-fuchsia-400"
                          >
                            <option value="user">user</option>
                            <option value="vendor">vendor</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold",
                              isBlocked
                                ? "border-rose-500/35 bg-rose-500/15 text-rose-600 dark:text-rose-300"
                                : "border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            )}
                          >
                            {isBlocked ? (
                              <UserX className="h-3.5 w-3.5" />
                            ) : (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            {isBlocked ? "blocked" : "active"}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            disabled={isBusy}
                            onClick={() => handleStatusToggle(user)}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition disabled:opacity-50",
                              isBlocked
                                ? "bg-emerald-500/20 text-emerald-700 hover:bg-emerald-500/30 dark:text-emerald-300"
                                : "bg-rose-500/20 text-rose-700 hover:bg-rose-500/30 dark:text-rose-300"
                            )}
                          >
                            <ShieldCheck className="h-3.5 w-3.5" />
                            {isBusy
                              ? "Saving..."
                              : isBlocked
                              ? "Unblock"
                              : "Block"}
                          </motion.button>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </MotionConfig>
    </DashboardShell>
  );
}