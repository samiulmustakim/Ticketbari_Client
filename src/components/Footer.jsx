import Link from "next/link";
import { BusFront, Mail, Phone, ShieldCheck, CreditCard } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Column 1 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center">
              <BusFront className="w-5 h-5" />
            </div>
            <span className="text-xl font-extrabold tracking-tight">TicketBari</span>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Book bus, train, launch &amp; flight tickets easily
          </p>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
            Quick Links
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li><Link href="/" className="hover:text-teal-600 transition">Home</Link></li>
            <li><Link href="/tickets" className="hover:text-teal-600 transition">All Tickets</Link></li>
            <li><Link href="/#contact" className="hover:text-teal-600 transition">Contact Us</Link></li>
            <li><Link href="/#about" className="hover:text-teal-600 transition">About</Link></li>
          </ul>
        </div>

        {/* Column 3: Contact Info */}
        <div id="contact">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
            Contact Info
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-teal-600" />
              <span>support@ticketbari.com</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-teal-600" />
              <span>+880 1700-000000</span>
            </li>
            <li className="flex items-center gap-3 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-teal-600 transition font-medium"
              >
                Facebook Page
              </a>
              <span className="text-slate-300 dark:text-slate-700">|</span>
              {/* New X logo (not old Twitter bird) */}
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="TicketBari on X"
                className="inline-flex items-center gap-1.5 hover:text-teal-600 transition"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span>X</span>
              </a>
            </li>
          </ul>
        </div>

        {/* Column 4: Payment Methods */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
            Payment Methods
          </h3>
          <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
            <CreditCard className="w-5 h-5 text-indigo-500" />
            <span className="text-sm font-bold tracking-wide">Stripe</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200/70 dark:border-slate-800/70 py-5 px-4 text-center text-xs text-slate-500">
        © 2025 TicketBari. All rights reserved.
      </div>
    </footer>
  );
}