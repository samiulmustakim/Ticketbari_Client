"use client";

import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/effect-fade";
import { ArrowRight } from "lucide-react";

const HERO_SLIDES = [
  {
    title: "Seamless Intercity Travel Across Every Route",
    subtitle: "Instant confirmations for luxury AC buses, express trains, launches & flights.",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1400&q=80",
    tag: "Bus & Coach",
  },
  {
    title: "Fast, Punctual Rail Journeys Without Queues",
    subtitle: "Transparent pricing, live schedules, and verified operators in one place.",
    image: "https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1400&q=80",
    tag: "Express Train",
  },
  {
    title: "River Launches & Domestic Flights Made Effortless",
    subtitle: "Secure Stripe checkout with instant booking tracking and dedicated support.",
    image: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1400&q=80",
    tag: "Launch & Air",
  },
];

export default function HeroSlider() {
  return (
    <section className="rounded-[2rem] overflow-hidden shadow-2xl border border-slate-200/70 dark:border-slate-800">
      <Swiper
        modules={[Autoplay, Pagination, EffectFade]}
        effect="fade"
        autoplay={{ delay: 4200, disableOnInteraction: false }}
        pagination={{ clickable: true }}
        className="h-[430px] md:h-[520px]"
      >
        {HERO_SLIDES.map((slide) => (
          <SwiperSlide key={slide.title} className="relative">
            <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-transparent flex items-center">
              <div className="max-w-2xl px-6 md:px-14 space-y-5 text-white">
                <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold bg-teal-500/20 border border-teal-400/40 text-teal-200">
                  {slide.tag}
                </span>
                <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
                  {slide.title}
                </h1>
                <p className="text-sm md:text-base text-slate-200 max-w-xl">{slide.subtitle}</p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Link
                    href="/tickets"
                    className="premium-btn px-6 py-3 rounded-2xl text-sm font-bold inline-flex items-center gap-2"
                  >
                    <span>Explore All Tickets</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}