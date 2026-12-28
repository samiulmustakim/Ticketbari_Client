"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bus, Menu, X, Sun, Moon, ChevronDown } from "lucide-react";
import { useAuth } from "./AuthProvider";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("tb_theme") === "dark";
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
  }, []);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("tb_theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };

  const dashboardPath =
    user?.role === "admin"
      ? "/dashboard/admin/profile"
      : user?.role === "vendor"
      ? "/dashboard/vendor/profile"
      : "/dashboard/user/profile";

  const profilePath = dashboardPath;

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMenuOpen(false);
    router.push("/");
  };

  const navLinkClass = (href) =>
    `text-sm font-medium transition ${
      pathname === href
        ? "text-emerald-600 dark:text-emerald-400"
        : "text-slate-700 hover:text-emerald-600 dark:text-slate-200"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <span className="p-2 rounded-lg bg-emerald-600 text-white">
            <Bus className="w-5 h-5" />
          </span>
          <span>TicketBari</span>
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:flex items-center gap-6">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link href="/tickets" className={navLinkClass("/tickets")}>
            All Tickets
          </Link>
          {user && (
            <Link href={dashboardPath} className={navLinkClass("/dashboard")}>
              Dashboard
            </Link>
          )}
        </nav>

        {/* Right Controls */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {!user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Register
              </Link>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen((o) => !o)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-700"
              >
                <img
                  src={user.photoURL || "https://i.ibb.co/4pDNDk1/avatar.png"}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
                <span className="text-sm font-medium">{user.name}</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg py-1">
                  <Link
                    href={profilePath}
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    My Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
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
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden px-4 pb-4 pt-2 space-y-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <Link href="/" onClick={() => setMenuOpen(false)} className="block py-2">
            Home
          </Link>
          <Link
            href="/tickets"
            onClick={() => setMenuOpen(false)}
            className="block py-2"
          >
            All Tickets
          </Link>
          {user ? (
            <>
              <Link
                href={dashboardPath}
                onClick={() => setMenuOpen(false)}
                className="block py-2"
              >
                Dashboard
              </Link>
              <Link
                href={profilePath}
                onClick={() => setMenuOpen(false)}
                className="block py-2"
              >
                My Profile
              </Link>
              <button
                onClick={handleLogout}
                className="block w-full text-left py-2 text-rose-600"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-lg border"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2 rounded-lg bg-emerald-600 text-white"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}