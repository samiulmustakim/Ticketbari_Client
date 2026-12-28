import Link from "next/link";
import { Bus, CreditCard } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-200 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Column 1 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-bold text-xl text-white">
            <span className="p-2 rounded-lg bg-emerald-600 text-white">
              <Bus className="w-5 h-5" />
            </span>
            <span>TicketBari</span>
          </div>
          <p className="text-sm text-slate-400">
            Book bus, train, launch &amp; flight tickets easily
          </p>
        </div>

        {/* Column 2 */}
        <div>
          <h3 className="font-semibold text-white mb-3">Quick Links</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/tickets" className="hover:text-white">All Tickets</Link></li>
            <li><Link href="/#contact" className="hover:text-white">Contact Us</Link></li>
            <li><Link href="/#about" className="hover:text-white">About</Link></li>
          </ul>
        </div>

        {/* Column 3 */}
        <div id="contact">
          <h3 className="font-semibold text-white mb-3">Contact Info</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>Email: support@ticketbari.com</li>
            <li>Phone: +880 1700-000000</li>
            <li className="flex items-center gap-3 pt-1">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-white"
              >
                Facebook Page
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="inline-flex items-center justify-center w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
              >
                𝕏
              </a>
            </li>
          </ul>
        </div>

        {/* Column 4 */}
        <div>
          <h3 className="font-semibold text-white mb-3">Payment Methods</h3>
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800 text-sm text-emerald-400 font-medium">
            <CreditCard className="w-4 h-4" />
            <span>Stripe</span>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-400">
        © 2025 TicketBari. All rights reserved.
      </div>
    </footer>
  );
}