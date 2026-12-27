import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  BUSINESS_CONTACT,
  CAR_RENTAL_VEHICLES,
  CITIES,
  CLEAN_BUS_IMAGES,
} from '../data/fleet';
import { buildQuickWhatsAppUrl } from '../utils/whatsapp';
import { SmartImage } from './SmartImage';

interface HeroSlide {
  id: string;
  index: string;
  tabLabel: string;
  kicker: string;
  headline: string;
  subline: string;
  vehicleLabel: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
  actionType: 'routes' | 'cars' | 'bus';
  busId?: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'luxury-coach',
    index: '01',
    tabLabel: 'Luxury AC',
    kicker: '40-Seater AC Coach · MH 01 EH 9867',
    headline: 'Travel across Maharashtra with confidence.',
    subline:
      'Reserve your exact seat online with live availability across luxury AC coaches, corporate shuttles, and 50-seat group buses. Confirm directly on WhatsApp in seconds.',
    vehicleLabel: 'Weddings · Shirdi & Outstation Tours',
    image: CLEAN_BUS_IMAGES.luxury9867,
    imageAlt: 'Shubham Travels 40-Seater AC Luxury Coach MH 01 EH 9867 at twilight',
    ctaLabel: 'Select Your Seats',
    actionType: 'routes',
  },
  {
    id: 'corporate-shuttle',
    index: '02',
    tabLabel: 'Corporate AC',
    kicker: 'Tata Ultra Plus AC · Office Shuttles',
    headline: 'Punctual daily shuttles for modern teams.',
    subline:
      'Dedicated air-conditioned employee pick-up and drop across BKC, Lower Parel, Thane, and Navi Mumbai with trained drivers and monthly billing.',
    vehicleLabel: '40-Seat AC · On-Time Pick & Drop',
    image: CLEAN_BUS_IMAGES.corporateUltra,
    imageAlt: 'Shubham Travels Tata Ultra Plus AC corporate shuttle outside modern office park',
    ctaLabel: 'Book Corporate Coach',
    actionType: 'bus',
    busId: 'corporate-tata-ultra',
  },
  {
    id: 'group-50',
    index: '03',
    tabLabel: '50-Seat Group',
    kicker: 'Eicher Euro 5 · MH 01 EM 9735',
    headline: 'Built to move large crews on schedule.',
    subline:
      'High-capacity 50-seater Eicher and Ashok Leyland coaches engineered for infrastructure sites, factory shifts, college trips, and group tours.',
    vehicleLabel: '50-Seat Non-AC · Group Rates',
    image: CLEAN_BUS_IMAGES.eicher9735,
    imageAlt: 'Shubham Travels Eicher 50-Seater red and yellow group bus on elevated expressway',
    ctaLabel: 'Explore 50-Seat Fleet',
    actionType: 'bus',
    busId: 'eicher-9735',
  },
  {
    id: 'private-suv',
    index: '04',
    tabLabel: 'Cars & SUVs',
    kicker: 'Toyota Innova Crysta & Maruti Ertiga',
    headline: 'Private AC cars ready whenever you are.',
    subline:
      'Chauffeur-driven 7-seater MPVs for Mumbai airport transfers, corporate meetings, family weekends, and wedding guest pickups all over Maharashtra.',
    vehicleLabel: 'Starting ₹15/km · Experienced Drivers',
    image: CAR_RENTAL_VEHICLES[1].image,
    imageAlt: 'Metallic grey Toyota Innova Crysta outside modern Mumbai arrival driveway',
    ctaLabel: 'Book Car or SUV',
    actionType: 'cars',
  },
];

interface HeroSectionProps {
  onExploreRoutes: () => void;
  onExploreCars: () => void;
  onBookBus: (busId: string) => void;
  totalAvailableSeats: number;
  totalBuses: number;
  fromCity: string;
  toCity: string;
  travelDate: string;
  onFromChange: (city: string) => void;
  onToChange: (city: string) => void;
  onDateChange: (date: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreRoutes,
  onExploreCars,
  onBookBus,
  totalAvailableSeats,
  totalBuses,
  fromCity,
  toCity,
  travelDate,
  onFromChange,
  onToChange,
  onDateChange,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const activeSlide = HERO_SLIDES[activeIndex];

  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handlePrimaryCta = () => {
    if (activeSlide.actionType === 'cars') {
      onExploreCars();
    } else if (activeSlide.actionType === 'bus' && activeSlide.busId) {
      onBookBus(activeSlide.busId);
    } else {
      onExploreRoutes();
    }
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onExploreRoutes();
  };

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  return (
    <section
      id="top"
      className="relative bg-[#061224] text-white overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Full-Bleed Crossfading Vehicle Photography */}
      <div className="relative min-h-[600px] lg:min-h-[670px] flex flex-col justify-between">
        <div className="absolute inset-0">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.id}
              aria-hidden={idx !== activeIndex}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                idx === activeIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <SmartImage
                src={slide.image}
                alt={slide.imageAlt}
                width={1280}
                height={720}
                priority={idx === activeIndex}
                className="w-full h-full object-cover object-center sm:object-[68%_center]"
                fallbackTitle="Shubham Travels"
              />
            </div>
          ))}

          {/* Measured directional scrims so typography stays ultra-legible while vehicles pop */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061224]/95 via-[#061224]/70 to-[#061224]/15"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#061224] via-transparent to-[#061224]/35"
          />
        </div>

        {/* Main Hero Content Area */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 lg:pt-20 lg:pb-12 flex-1 flex flex-col justify-between gap-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            {/* Left Copy Block */}
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm font-mono font-medium text-[#FBBF24] mb-4">
                <span>{activeSlide.index} / 0{HERO_SLIDES.length}</span>
                <span aria-hidden="true" className="text-white/35">·</span>
                <span className="font-sans tracking-wide">{activeSlide.kicker}</span>
              </div>

              <h1 className="font-display text-[clamp(2.35rem,5vw,4.15rem)] font-extrabold leading-[1.06] tracking-[-0.03em] text-white">
                {activeSlide.headline}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                {activeSlide.subline}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-[#0B1F3A] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {activeSlide.ctaLabel}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href={buildQuickWhatsAppUrl(activeSlide.kicker)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/25 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
                >
                  <MessageCircle className="w-4 h-4 text-[#4ADE80]" aria-hidden="true" />
                  WhatsApp Desk
                </a>
              </div>

              {/* Clean unboxed contact + live availability meta */}
              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-200">
                <a
                  href={`tel:+${BUSINESS_CONTACT.whatsappNumber}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#FBBF24] transition-colors tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                  {BUSINESS_CONTACT.phoneDisplay}
                </a>
                <span aria-hidden="true" className="text-white/35">·</span>
                <span className="tabular-nums">{totalAvailableSeats} seats open today</span>
                <span aria-hidden="true" className="text-white/35">·</span>
                <span>{totalBuses} Buses &amp; 2 AC SUVs</span>
              </div>
            </div>

            {/* Right Slide Prev/Next Controls & Vehicle Caption */}
            <div className="hidden lg:flex flex-col items-end gap-4 shrink-0">
              <div className="text-right">
                <p className="text-xs text-slate-300">{BUSINESS_CONTACT.ownerName} · 24 × 7 Dispatch</p>
                <p className="text-sm font-semibold text-white mt-0.5">
                  {activeSlide.vehicleLabel}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous featured vehicle"
                  className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next featured vehicle"
                  className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Slide Selector Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
            {HERO_SLIDES.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isActive}
                  className={`group text-left rounded-xl p-2.5 sm:p-3 transition-all cursor-pointer border backdrop-blur-md flex items-center gap-3 ${
                    isActive
                      ? 'bg-[#0B1F3A]/90 border-[#F59E0B] shadow-lg'
                      : 'bg-[#061224]/55 border-white/15 hover:bg-[#0B1F3A]/75 hover:border-white/30'
                  }`}
                >
                  <div className="w-14 h-10 sm:w-16 sm:h-11 rounded-lg overflow-hidden shrink-0 bg-[#0B1F3A]">
                    <img
                      src={slide.image}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`font-mono text-[10px] font-semibold tabular-nums ${
                        isActive ? 'text-[#FBBF24]' : 'text-slate-400'
                      }`}
                    >
                      {slide.index}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-white truncate">
                      {slide.tabLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Anchored Quick Route Finder Bar */}
      <div className="relative z-10 bg-[#0B1F3A] border-t border-white/10">
        <form
          onSubmit={handleQuickSearch}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-3">
              <label
                htmlFor="hero-from"
                className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300 mb-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                Boarding city
              </label>
              <select
                id="hero-from"
                value={fromCity}
                onChange={(e) => onFromChange(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-white/15 bg-white/10 text-sm text-white focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/30"
              >
                <option value="" className="text-[#0B1F3A]">
                  All boarding cities
                </option>
                {CITIES.map((city) => (
                  <option key={city} value={city} className="text-[#0B1F3A]">
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="hero-to"
                className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300 mb-1.5"
              >
                <MapPin className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                Destination
              </label>
              <select
                id="hero-to"
                value={toCity}
                onChange={(e) => onToChange(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-white/15 bg-white/10 text-sm text-white focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/30"
              >
                <option value="" className="text-[#0B1F3A]">
                  All destinations
                </option>
                {CITIES.map((city) => (
                  <option key={city} value={city} className="text-[#0B1F3A]">
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="hero-date"
                className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300 mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                Travel date
              </label>
              <input
                id="hero-date"
                type="date"
                value={travelDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-white/15 bg-white/10 text-sm text-white tabular-nums focus:border-[#F59E0B] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/30"
              />
            </div>

            <div className="lg:col-span-3">
              <button
                type="submit"
                className="w-full h-11 px-5 inline-flex items-center justify-center gap-2 text-sm font-bold text-[#0B1F3A] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Check Live Seats
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
