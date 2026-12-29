"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  MapPin,
  Search,
  ChevronLeft,
  ChevronRight,
  Bus,
  Train,
  Ship,
  Plane,
  Radio,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const SLIDES = [
  {
    id: "bus",
    badge: "Bus & Coach · 01/03",
    title: "Seamless Intercity Travel Across Every Route",
    subtitle:
      "Instant confirmations for luxury AC buses, express trains, launches & flights.",
    emphasisIndices: [1, 2],
    image:
      "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1600&q=80",
    defaultFrom: "Dhaka",
    defaultTo: "Cox's Bazar",
    mode: "Bus",
    icon: Bus,
  },
  {
    id: "train",
    badge: "Express Rail · 02/03",
    title: "Fast Rail Corridors Built For Zero Delay",
    subtitle:
      "Compare cabin classes, live departure windows, and verified operator seats in seconds.",
    emphasisIndices: [0, 1],
    image:
      "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1600&q=80",
    defaultFrom: "Dhaka",
    defaultTo: "Sylhet",
    mode: "Train",
    icon: Train,
  },
  {
    id: "air",
    badge: "Sky & River · 03/03",
    title: "Book Flights And Launches With One Tap",
    subtitle:
      "Transparent USD pricing, secure Stripe checkout, and instant e-ticket delivery.",
    emphasisIndices: [1, 3],
    image:
      "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80",
    defaultFrom: "Dhaka",
    defaultTo: "Chattogram",
    mode: "Plane",
    icon: Plane,
  },
];

const ACCENT_PALETTES = [
  "bg-gradient-to-r from-fuchsia-400 via-pink-400 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(232,121,249,0.55)]",
  "bg-gradient-to-r from-teal-300 via-cyan-300 to-violet-400 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(45,212,191,0.55)]",
  "bg-gradient-to-r from-amber-300 via-rose-400 to-fuchsia-400 bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(251,191,36,0.5)]",
];

function HeroWordReveal({
  text = "",
  slideKey = 0,
  emphasisIndices = [],
  className = "",
  wordDelay = 0.085,
  baseDelay = 0.08,
  cycleColors = true,
  replayOnClick = false,
  as: Tag = "h1",
}) {
  const [replayCount, setReplayCount] = useState(0);
  const words = useMemo(
    () => String(text).trim().split(/\s+/).filter(Boolean),
    [text]
  );

  return (
    <Tag
      onClick={replayOnClick ? () => setReplayCount((c) => c + 1) : undefined}
      className={cn(
        "flex flex-wrap gap-x-[0.28em] gap-y-1",
        replayOnClick && "cursor-pointer select-none",
        className
      )}
    >
      {words.map((word, idx) => {
        const isEmphasis = emphasisIndices.includes(idx);
        const palette =
          ACCENT_PALETTES[(idx + slideKey + replayCount) % ACCENT_PALETTES.length];

        return (
          <motion.span
            key={`${slideKey}-${replayCount}-${idx}-${word}`}
            initial={{
              opacity: 0,
              y: 28,
              rotateX: -38,
              filter: "blur(8px)",
            }}
            animate={{
              opacity: 1,
              y: 0,
              rotateX: 0,
              filter: "blur(0px)",
            }}
            transition={{
              duration: 0.56,
              delay: baseDelay + idx * wordDelay,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={{ y: -3, scale: 1.04 }}
            style={
              cycleColors && !isEmphasis
                ? { animationDelay: `${idx * 0.45}s` }
                : undefined
            }
            className={cn(
              "inline-block will-change-transform",
              isEmphasis ? palette : cycleColors && "hero-word-cycle"
            )}
          >
            {word}
          </motion.span>
        );
      })}
    </Tag>
  );
}

export default function HeroSlider() {
  const router = useRouter();
  const [activeSlide, setActiveSlide] = useState(0);
  const [fromCity, setFromCity] = useState("");
  const [toCity, setToCity] = useState("");
  const [paused, setPaused] = useState(false);

  const current = SLIDES[activeSlide];
  const SlideIcon = current.icon;

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused]);

  const goTo = (index) => {
    const normalized = (index + SLIDES.length) % SLIDES.length;
    setActiveSlide(normalized);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const fromVal = (fromCity || current.defaultFrom).trim();
    const toVal = (toCity || current.defaultTo).trim();
    if (fromVal) params.set("from", fromVal);
    if (toVal) params.set("to", toVal);
    params.set("type", current.mode);
    router.push(`/tickets?${params.toString()}`);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="aurora-nav-shell relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#09051a] shadow-[0_30px_90px_-28px_rgba(0,0,0,0.85)]"
      >
        {/* Background Media */}
        <div className="relative min-h-[540px] w-full sm:min-h-[590px]">
          <AnimatePresence mode="wait">
            <motion.img
              key={current.id}
              src={current.image}
              alt={current.title}
              referrerPolicy="no-referrer"
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 0.55, scale: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>

          {/* Aurora Overlays */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05030d] via-[#09051a]/65 to-[#05030d]/45" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_25%,rgba(217,70,239,0.25),transparent_48%),radial-gradient(circle_at_85%_30%,rgba(45,212,191,0.2),transparent_45%)]" />

          {/* Foreground Content */}
          <div className="relative z-10 flex min-h-[540px] flex-col justify-between gap-8 p-6 sm:min-h-[590px] sm:p-10 lg:p-12">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-4 py-1.5 text-xs font-extrabold text-fuchsia-200 backdrop-blur-md">
                <Radio className="h-3.5 w-3.5 text-teal-300" />
                <SlideIcon className="h-3.5 w-3.5 text-amber-300" />
                <span>{current.badge}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goTo(activeSlide - 1)}
                  aria-label="Previous slide"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition hover:border-fuchsia-400/60 hover:bg-white/10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(activeSlide + 1)}
                  aria-label="Next slide"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition hover:border-fuchsia-400/60 hover:bg-white/10"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Center Kinetic Typography + Search */}
            <div className="grid items-end gap-8 lg:grid-cols-12">
              <div key={activeSlide} className="space-y-4 lg:col-span-7">
                <HeroWordReveal
                  as="h1"
                  slideKey={activeSlide}
                  text={current.title}
                  emphasisIndices={current.emphasisIndices}
                  replayOnClick
                  className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl"
                />

                <HeroWordReveal
                  as="p"
                  slideKey={activeSlide}
                  text={current.subtitle}
                  baseDelay={0.36}
                  wordDelay={0.035}
                  cycleColors={false}
                  className="max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-base"
                />

                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-fuchsia-300/80">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  Click headline to replay kinetic burst
                </p>
              </div>

              {/* Search Card */}
              <form
                onSubmit={handleSearch}
                className="glass-panel space-y-3 rounded-3xl border border-white/15 bg-[#0c0720]/80 p-4 backdrop-blur-2xl sm:p-5 lg:col-span-5"
              >
                <div className="relative">
                  <MapPin className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-fuchsia-400" />
                  <input
                    type="text"
                    value={fromCity}
                    onChange={(e) => setFromCity(e.target.value)}
                    placeholder={`Departure city (e.g. ${current.defaultFrom})`}
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/75 py-3 pr-3.5 pl-10 text-sm text-white placeholder:text-slate-400 focus:border-fuchsia-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/25"
                  />
                </div>

                <div className="relative">
                  <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-teal-300" />
                  <input
                    type="text"
                    value={toCity}
                    onChange={(e) => setToCity(e.target.value)}
                    placeholder={`Destination (e.g. ${current.defaultTo})`}
                    className="w-full rounded-2xl border border-white/15 bg-slate-950/75 py-3 pr-3.5 pl-10 text-sm text-white placeholder:text-slate-400 focus:border-fuchsia-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/25"
                  />
                </div>

                <button
                  type="submit"
                  className="premium-btn flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold"
                >
                  <span>Search {current.mode} Tickets</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            {/* Slide Indicators + Transport Quick Switch */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {SLIDES.map((s, idx) => {
                  const active = idx === activeSlide;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      aria-label={`Go to ${s.id} slide`}
                      className={cn(
                        "h-2.5 rounded-full transition-all duration-300",
                        active
                          ? "w-10 bg-gradient-to-r from-fuchsia-500 via-violet-500 to-teal-400"
                          : "w-2.5 bg-white/30 hover:bg-white/55"
                      )}
                    />
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {SLIDES.map((s, idx) => {
                  const Icon = s.icon;
                  const active = idx === activeSlide;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goTo(idx)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition",
                        active
                          ? "border border-fuchsia-400/50 bg-fuchsia-500/20 text-white"
                          : "border border-white/10 bg-white/[0.04] text-slate-300 hover:text-white"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5 text-teal-300" />
                      {s.mode}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}