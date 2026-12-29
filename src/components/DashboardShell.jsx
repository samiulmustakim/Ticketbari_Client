"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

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
      <div className="flex justify-center py-24">
        <div className="w-10 h-10 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (normalizedRequired && normalizedRole !== normalizedRequired) {
    return (
      <div className="flex justify-center py-24">
        <div className="w-10 h-10 rounded-full border-4 border-teal-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  const links = ROLE_LINKS[normalizedRole] || ROLE_LINKS.user;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Mobile Drawer Toggle */}
      <div className="lg:hidden flex items-center justify-between glass-panel rounded-2xl px-4 py-3">
        <span className="text-sm font-bold capitalize">
          {normalizedRole} Dashboard
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="p-2 rounded-xl border border-slate-300 dark:border-slate-700"
        >
          {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`lg:col-span-3 glass-panel rounded-3xl p-4 space-y-2 ${
          open ? "block" : "hidden lg:block"
        }`}
      >
        <div className="px-3 py-2 mb-2 border-b border-slate-200/70 dark:border-slate-800">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
            {normalizedRole} Panel
          </p>
          <p className="text-sm font-bold truncate mt-0.5">{user.name}</p>
        </div>

        {links.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition ${
                active
                  ? "bg-teal-600 text-white shadow-md shadow-teal-600/25"
                  : "text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 space-y-6">{children}</div>
    </div>
  );
}