"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  UserCircle2,
  Ticket,
  Receipt,
  PlusCircle,
  ClipboardList,
  BarChart3,
  ShieldCheck,
  Users,
  Megaphone,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const ROLE_LINKS = {
  user: [
    { label: "User Profile", href: "/dashboard/user/profile", icon: UserCircle2 },
    { label: "My Booked Tickets", href: "/dashboard/user/bookings", icon: Ticket },
    { label: "Transaction History", href: "/dashboard/user/transactions", icon: Receipt },
  ],
  vendor: [
    { label: "Vendor Profile", href: "/dashboard/vendor/profile", icon: UserCircle2 },
    { label: "Add Ticket", href: "/dashboard/vendor/add-ticket", icon: PlusCircle },
    { label: "My Added Tickets", href: "/dashboard/vendor/my-tickets", icon: Ticket },
    { label: "Requested Bookings", href: "/dashboard/vendor/bookings", icon: ClipboardList },
    { label: "Revenue Overview", href: "/dashboard/vendor/revenue", icon: BarChart3 },
  ],
  admin: [
    { label: "Admin Profile", href: "/dashboard/admin/profile", icon: UserCircle2 },
    { label: "Manage Tickets", href: "/dashboard/admin/manage-tickets", icon: ShieldCheck },
    { label: "Manage Users", href: "/dashboard/admin/manage-users", icon: Users },
    { label: "Advertise Tickets", href: "/dashboard/admin/advertise-tickets", icon: Megaphone },
  ],
};

function SpotlightSidebar({ children, className }) {
  const ref = useRef(null);

  const handleMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
    <aside
      ref={ref}
      onMouseMove={handleMouseMove}
      className={cn("aurora-card p-4", className)}
    >
      <div className="relative z-10">{children}</div>
    </aside>
  );
}

export default function DashboardShell({ requiredRole, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);

  const normalizedRole = String(user?.role || "user").toLowerCase();
  const normalizedRequired = requiredRole
    ? String(requiredRole).toLowerCase()
    : null;

  useEffect(() => {
    if (loading) return;

    if (!user) {
      if (pathname !== "/login") {
        router.replace("/login");
      }
      return;
    }

    if (normalizedRequired && normalizedRole !== normalizedRequired) {
      const target = `/dashboard/${normalizedRole}/profile`;
      if (pathname !== target) {
        router.replace(target);
      }
    }
  }, [user, loading, normalizedRole, normalizedRequired, pathname, router]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-28">
        <div className="relative h-12 w-12">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-fuchsia-500 via-violet-500 to-teal-400 opacity-35 blur-md animate-pulse" />
          <div className="h-12 w-12 rounded-full border-4 border-fuchsia-500/80 border-t-transparent animate-spin" />
        </div>
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-400">
          Synchronizing Workspace
        </span>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (normalizedRequired && normalizedRole !== normalizedRequired) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-10 w-10 rounded-full border-4 border-fuchsia-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const links = ROLE_LINKS[normalizedRole] || ROLE_LINKS.user;

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="aurora-card flex items-center justify-between px-4 py-3 lg:hidden"
        >
          <div className="relative z-10 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-600 dark:text-fuchsia-400" />
            <span className="text-sm font-bold capitalize text-gradient-aurora">
              {normalizedRole} Dashboard
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="relative z-10 rounded-xl border border-slate-900/15 bg-white/80 p-2 text-slate-800 transition hover:border-violet-500/50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-fuchsia-400/60"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </motion.div>

        <SpotlightSidebar
          className={cn(
            "lg:col-span-3 lg:sticky lg:top-24",
            open ? "block" : "hidden lg:block"
          )}
        >
          <div className="mb-4 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-600/10 via-fuchsia-600/5 to-teal-500/10 p-3.5 dark:border-white/10 dark:from-violet-600/20 dark:via-fuchsia-600/10 dark:to-teal-500/10">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-violet-700 dark:text-fuchsia-300">
                {normalizedRole} Panel
              </p>
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981] dark:bg-emerald-400 dark:shadow-[0_0_10px_#34d399]" />
            </div>
            <p className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white">
              {user.name}
            </p>
          </div>

          <nav className="space-y-1.5">
            {links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "text-white"
                      : "text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="dashboard-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-indigo-600 shadow-[0_10px_28px_-8px_rgba(168,85,247,0.75)]"
                    />
                  )}
                  {!active && (
                    <span className="absolute inset-0 rounded-2xl bg-slate-900/0 transition-colors duration-200 group-hover:bg-slate-900/[0.04] dark:bg-white/0 dark:group-hover:bg-white/[0.06]" />
                  )}
                  <Icon
                    className={cn(
                      "relative z-10 h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                      active
                        ? "text-amber-200"
                        : "text-violet-600/85 dark:text-fuchsia-300/80"
                    )}
                  />
                  <span className="relative z-10 truncate">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </SpotlightSidebar>

        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6 lg:col-span-9"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}