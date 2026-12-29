"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BusFront,
  TrainFront,
  Menu,
  X,
  Sun,
  Moon,
  ChevronDown,
  LogOut,
  UserCircle2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const DEFAULT_AVATAR = "https://i.ibb.co/4pDNDk1/avatar.png";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, getDashboardPath } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("tb_theme");
    const isDark = savedTheme === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("tb_theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    router.push("/");
  };

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "All Tickets", href: "/tickets" },
    ...(user ? [{ label: "Dashboard", href: getDashboardPath() }] : []),
  ];

  const profileRoute =
    user?.role === "admin"
      ? "/dashboard/admin/profile"
      : user?.role === "vendor"
      ? "/dashboard/vendor/profile"
      : "/dashboard/user/profile";

  const avatarSrc = user?.photoURL || user?.avatar || user?.image || DEFAULT_AVATAR;

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-200/70 dark:border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white flex items-center justify-center shadow-md shadow-teal-600/25 group-hover:scale-105 transition-transform">
            <BusFront className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-1">
            <span className="text-xl font-extrabold tracking-tight">TicketBari</span>
            <TrainFront className="w-4 h-4 text-amber-500" />
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.split("/").slice(0, 3).join("/"));
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? "bg-teal-600 text-white shadow-sm"
                    : "text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/70"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="hidden md:flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark or light mode"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>

          {!user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700 hover:border-teal-500 transition"
              >
                Login
              </Link>
              <Link href="/register" className="premium-btn px-4 py-2 rounded-xl text-sm font-semibold">
                Register
              </Link>
            </div>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 hover:border-teal-500 transition"
              >
                <img
                  src={avatarSrc}
                  alt={user.name || "User"}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                  className="w-8 h-8 rounded-full object-cover border border-teal-500/40"
                />
                <span className="text-sm font-semibold max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl glass-panel shadow-xl p-1.5 z-50">
                  <Link
                    href={profileRoute}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <UserCircle2 className="w-4 h-4 text-teal-600" />
                    My Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex md:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden px-4 pb-4 pt-2 space-y-2 border-t border-slate-200/70 dark:border-slate-800/80">
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-200/60 dark:hover:bg-slate-800"
            >
              {item.label}
            </Link>
          ))}

          {!user ? (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 rounded-xl text-sm font-semibold border border-slate-300 dark:border-slate-700"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="text-center py-2.5 rounded-xl text-sm font-semibold premium-btn"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-3 px-2">
                <img
                  src={avatarSrc}
                  alt={user.name || "User"}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_AVATAR;
                  }}
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{user.role}</p>
                </div>
              </div>
              <Link
                href={profileRoute}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2 rounded-xl text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                My Profile
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}