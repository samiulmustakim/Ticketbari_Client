import { ShieldCheck, Zap, Headphones } from "lucide-react";

export default function WhyChooseUs() {
  return (
    <section id="about" className="glass-panel rounded-[2rem] p-8 md:p-12 space-y-8">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Trust &amp; Reliability</p>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Why Choose Us?</h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-2">
          <ShieldCheck className="w-7 h-7 text-teal-600" />
          <h3 className="font-bold text-lg">Admin-Verified Operators</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Every listing goes through verification and fraud monitoring before reaching travelers.
          </p>
        </div>
        <div className="space-y-2">
          <Zap className="w-7 h-7 text-amber-500" />
          <h3 className="font-bold text-lg">Instant Booking &amp; Stripe Pay</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Request seats in seconds and complete checkout securely once your vendor accepts.
          </p>
        </div>
        <div className="space-y-2">
          <Headphones className="w-7 h-7 text-indigo-500" />
          <h3 className="font-bold text-lg">Live Departure Tracking</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Real-time countdowns and transparent transaction receipts inside your dashboard.
          </p>
        </div>
      </div>
    </section>
  );
}