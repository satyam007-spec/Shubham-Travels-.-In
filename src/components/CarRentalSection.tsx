import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  BUSINESS_CONTACT,
  CAR_RENTAL_VEHICLES,
  CarRentalVehicle,
} from '../data/fleet';
import { buildQuickWhatsAppUrl, buildWhatsAppUrl, formatINR, getTodayISO } from '../utils/whatsapp';
import { SmartImage } from './SmartImage';

const CAR_TRIP_TYPES = [
  'Outstation Travel',
  'Airport Transfer',
  'Family Trip',
  'Corporate Travel',
  'Weddings & Events',
];

export const CarRentalSection: React.FC = () => {
  const [selectedCar, setSelectedCar] = useState<CarRentalVehicle | null>(null);
  const [tripType, setTripType] = useState(CAR_TRIP_TYPES[0]);
  const [pickup, setPickup] = useState('Mumbai');
  const [drop, setDrop] = useState('Pune');
  const [travelDate, setTravelDate] = useState(() => getTodayISO());
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [whatsappConfirmUrl, setWhatsappConfirmUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedCar) return;
    setError('');
    setWhatsappConfirmUrl(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedCar(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCar]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCar) return;
    setError('');

    const cleanName = name.trim();
    const digits = phone.replace(/\D/g, '');
    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp mobile number.');
      return;
    }

    const message = [
      `*SHUBHAM TRAVELS — CAR RENTAL BOOKING*`,
      ``,
      `*Vehicle:* ${selectedCar.name} (${selectedCar.category})`,
      `*Trip Type:* ${tripType}`,
      `*Pickup:* ${pickup || 'Mumbai'}`,
      `*Destination:* ${drop || 'All Over Maharashtra'}`,
      `*Travel Date:* ${travelDate}`,
      `*Rate Guide:* ₹${selectedCar.ratePerKm}/km · Base ${formatINR(selectedCar.dailyBaseRate)}/day`,
      ``,
      `*Name:* ${cleanName}`,
      `*Mobile:* ${digits.slice(-10)}`,
      notes.trim() ? `*Notes:* ${notes.trim()}` : '',
      ``,
      `Please confirm availability and final fare. Thank you!`,
    ]
      .filter(Boolean)
      .join('\n');

    setWhatsappConfirmUrl(buildWhatsAppUrl(message));
  };

  return (
    <section id="cars" className="py-16 lg:py-24 bg-[#F6F8FB] border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#D97706] mb-2">
              All Over Maharashtra · Private AC Rentals
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              Private car &amp; SUV rentals
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Need a smaller ride for airport pickups, corporate visits, weddings, or outstation
              family trips? Book a clean, chauffeur-driven Ertiga or Innova Crysta anytime.
            </p>
          </div>

          <a
            href={buildQuickWhatsAppUrl('Car rental — Ertiga / Innova Crysta')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            Quick Car Inquiry
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {CAR_RENTAL_VEHICLES.map((car) => (
            <article
              key={car.id}
              className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl overflow-hidden flex flex-col transition-colors"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B1F3A]">
                <SmartImage
                  src={car.image}
                  alt={car.imageAlt}
                  width={800}
                  height={600}
                  className="w-full h-full object-cover object-center"
                  fallbackTitle={car.name}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071529]/85 via-[#071529]/25 to-transparent px-5 pt-10 pb-3.5 flex items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs text-[#FBBF24]">
                      {car.category} · {car.seats}
                    </p>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                      {car.name}
                    </h3>
                  </div>
                  <p className="text-xs font-medium text-white/90">{car.acLabel}</p>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <p className="text-sm text-slate-600 leading-relaxed">{car.tagline}</p>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 mb-2">Perfect for</p>
                  <p className="text-sm font-medium text-[#0B1F3A]">
                    {car.idealFor.join(' · ')}
                  </p>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-y-2 gap-x-4 text-xs font-medium text-slate-700">
                  {car.features.map((feat) => (
                    <span key={feat} className="inline-flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] shrink-0" aria-hidden="true" />
                      {feat}
                    </span>
                  ))}
                </div>

                <div className="mt-auto pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-baseline gap-4">
                    <div>
                      <p className="text-[11px] text-slate-500">Outstation</p>
                      <p className="font-mono text-lg font-bold text-[#0B1F3A] tabular-nums">
                        ₹{car.ratePerKm}/km
                      </p>
                    </div>
                    <div className="h-7 w-px bg-slate-200" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] text-slate-500">Day base</p>
                      <p className="font-mono text-lg font-bold text-[#0B1F3A] tabular-nums">
                        {formatINR(car.dailyBaseRate)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCar(car)}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Book {car.name.split(' ').slice(-1)[0]}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Car Rental WhatsApp Booking Modal */}
      {selectedCar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071529]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="car-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedCar(null);
          }}
        >
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200">
            <div className="bg-[#0B1F3A] text-white px-6 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#FBBF24]">
                  {selectedCar.category} · {selectedCar.seats}
                </p>
                <h2 id="car-modal-title" className="font-display text-lg font-bold">
                  Book {selectedCar.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCar(null)}
                aria-label="Close car booking dialog"
                className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto p-6">
              {whatsappConfirmUrl ? (
                <div className="text-center py-4 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">
                    Ride inquiry ready
                  </h3>
                  <p className="text-sm text-slate-600 max-w-sm mx-auto">
                    Tap below to send your {selectedCar.name} booking details directly to{' '}
                    {BUSINESS_CONTACT.ownerName} ({BUSINESS_CONTACT.phoneDisplay}) on WhatsApp.
                  </p>
                  <a
                    href={whatsappConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                    Confirm Ride on WhatsApp
                    <ExternalLink className="w-4 h-4 opacity-80" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedCar(null)}
                    className="text-sm font-medium text-slate-600 hover:text-[#0B1F3A] underline underline-offset-4 cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="rounded-xl overflow-hidden aspect-[16/9] bg-[#0B1F3A]">
                    <SmartImage
                      src={selectedCar.image}
                      alt={selectedCar.imageAlt}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="car-trip-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Trip type
                      </label>
                      <select
                        id="car-trip-type"
                        value={tripType}
                        onChange={(e) => setTripType(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] bg-white focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      >
                        {CAR_TRIP_TYPES.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="car-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Travel date
                      </label>
                      <input
                        id="car-date"
                        type="date"
                        value={travelDate}
                        onChange={(e) => setTravelDate(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] tabular-nums focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="car-pickup" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Pickup location
                      </label>
                      <input
                        id="car-pickup"
                        type="text"
                        value={pickup}
                        onChange={(e) => setPickup(e.target.value)}
                        placeholder="e.g. Mumbai Airport / Dadar"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      />
                    </div>
                    <div>
                      <label htmlFor="car-drop" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Destination
                      </label>
                      <input
                        id="car-drop"
                        type="text"
                        value={drop}
                        onChange={(e) => setDrop(e.target.value)}
                        placeholder="e.g. Pune / Lonavala / Shirdi"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="car-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Full name *
                      </label>
                      <input
                        id="car-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      />
                    </div>
                    <div>
                      <label htmlFor="car-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        WhatsApp mobile *
                      </label>
                      <input
                        id="car-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] tabular-nums focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="car-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Return trip / special notes (optional)
                    </label>
                    <input
                      id="car-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Round trip days, pickup time, luggage details..."
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                    />
                  </div>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    Continue to WhatsApp
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
