import React from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  MapPin,
  Search,
  TicketCheck,
  Users,
} from 'lucide-react';
import { CITIES, getBusById } from '../data/fleet';
import { BookingRecord, BusCategory, ScheduledTrip } from '../types/travel';
import { getBookedSeatsForTrip } from '../utils/storage';
import { formatINR, formatReadableDate } from '../utils/whatsapp';
import { SmartImage } from './SmartImage';

interface RouteSearchSectionProps {
  trips: ScheduledTrip[];
  bookings: BookingRecord[];
  fromCity: string;
  toCity: string;
  travelDate: string;
  categoryFilter: BusCategory | 'all';
  onFromChange: (city: string) => void;
  onToChange: (city: string) => void;
  onDateChange: (date: string) => void;
  onCategoryChange: (cat: BusCategory | 'all') => void;
  onResetFilters: () => void;
  onSelectTrip: (trip: ScheduledTrip) => void;
  onOpenMyBookings: () => void;
  savedBookingsCount: number;
}

const CATEGORY_TABS: Array<{ id: BusCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Coaches' },
  { id: 'ac-luxury', label: 'AC Luxury' },
  { id: 'corporate-ac', label: 'Corporate AC' },
  { id: 'non-ac-group', label: 'Non-AC Group' },
];

export const RouteSearchSection: React.FC<RouteSearchSectionProps> = ({
  trips,
  bookings,
  fromCity,
  toCity,
  travelDate,
  categoryFilter,
  onFromChange,
  onToChange,
  onDateChange,
  onCategoryChange,
  onResetFilters,
  onSelectTrip,
  onOpenMyBookings,
  savedBookingsCount,
}) => {
  const filteredTrips = trips.filter((trip) => {
    const bus = getBusById(trip.busId);
    if (fromCity && trip.from !== fromCity) return false;
    if (toCity && trip.to !== toCity) return false;
    if (categoryFilter !== 'all' && bus.category !== categoryFilter) return false;
    return true;
  });

  return (
    <section id="routes" className="py-16 lg:py-20 bg-[#F6F8FB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & My Bookings Entry */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
              Live departures &amp; seat availability
            </h2>
            <p className="mt-2 text-base text-slate-600 max-w-2xl">
              Choose your route and date to see real-time open seats. Book individual tickets or
              switch inside the seat drawer for a full bus charter quote.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenMyBookings}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-lg transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            <TicketCheck className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
            My Bookings
            {savedBookingsCount > 0 && (
              <span className="font-mono text-xs font-bold text-[#0B1F3A] tabular-nums">
                ({savedBookingsCount})
              </span>
            )}
          </button>
        </div>

        {/* Search Panel */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
            <div className="lg:col-span-3">
              <label
                htmlFor="route-from"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-2"
              >
                <MapPin className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                From city
              </label>
              <select
                id="route-from"
                value={fromCity}
                onChange={(e) => onFromChange(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
              >
                <option value="">All boarding cities</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="route-to"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-2"
              >
                <MapPin className="w-3.5 h-3.5 text-[#0B1F3A]" aria-hidden="true" />
                To city
              </label>
              <select
                id="route-to"
                value={toCity}
                onChange={(e) => onToChange(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
              >
                <option value="">All destinations</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="route-date"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-2"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
                Travel date
              </label>
              <input
                id="route-date"
                type="date"
                value={travelDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#0B1F3A] tabular-nums focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
              />
            </div>

            <div className="lg:col-span-3 flex items-center gap-2">
              <button
                type="button"
                onClick={onResetFilters}
                className="w-full h-11 px-4 text-sm font-semibold text-[#0B1F3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Show all routes
              </button>
            </div>
          </div>

          {/* Interactive Filter Tabs */}
          <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
              {CATEGORY_TABS.map((tab) => {
                const active = categoryFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onCategoryChange(tab.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#0B1F3A] text-white shadow-sm'
                        : 'text-slate-600 hover:text-[#0B1F3A]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-slate-600 tabular-nums">
              Showing {filteredTrips.length} departure{filteredTrips.length === 1 ? '' : 's'} for{' '}
              <span className="font-semibold text-[#0B1F3A]">
                {formatReadableDate(travelDate)}
              </span>
            </p>
          </div>
        </div>

        {/* Departures List */}
        <div className="mt-8 space-y-4">
          {filteredTrips.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <Search className="w-8 h-8 text-slate-400 mx-auto mb-3" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                No direct buses match those filters
              </h3>
              <p className="mt-1 text-sm text-slate-600 max-w-md mx-auto">
                Reset the filters to view all active routes, or contact Ramesh Yadav on WhatsApp for
                a custom route charter.
              </p>
              <button
                type="button"
                onClick={onResetFilters}
                className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#132C4E] rounded-lg transition-colors cursor-pointer"
              >
                Reset Route Filters
              </button>
            </div>
          ) : (
            filteredTrips.map((trip) => {
              const bus = getBusById(trip.busId);
              const bookedSeats = getBookedSeatsForTrip(
                trip.id,
                travelDate,
                trip.baselineBookedSeats,
                bookings
              );
              const remaining = Math.max(0, bus.totalSeats - bookedSeats.length);
              const occupancyPct = Math.round((bookedSeats.length / bus.totalSeats) * 100);
              const lowSeats = remaining <= 12 && remaining > 0;
              const soldOut = remaining === 0;

              return (
                <article
                  key={trip.id}
                  className="bg-white border border-slate-200 hover:border-slate-300 rounded-2xl overflow-hidden transition-colors"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                    {/* Bus Thumbnail with Studio Frame */}
                    <div
                      className={`lg:col-span-3 relative min-h-[190px] lg:min-h-full overflow-hidden ${bus.stageBgClass}`}
                    >
                      <SmartImage
                        src={bus.heroImage}
                        alt={`Shubham Travels ${bus.name} (${bus.registration}), ${bus.totalSeats}-seater ${bus.isAC ? 'AC' : 'Non-AC'} coach serving ${trip.from} to ${trip.to}`}
                        width={640}
                        height={480}
                        className={`w-full h-full ${
                          bus.imageFit === 'contain' ? 'object-contain p-2' : 'object-cover'
                        } ${bus.imageFocus ?? 'object-center'}`}
                        fallbackTitle={bus.name}
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1F3A]/85 via-[#0B1F3A]/35 to-transparent px-3.5 pt-8 pb-2.5">
                        <p className="font-mono text-[11px] font-medium text-[#FBBF24] tabular-nums">
                          {bus.registration}
                        </p>
                      </div>
                    </div>

                    {/* Trip Details */}
                    <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <div>
                        {/* Quiet unboxed metadata */}
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
                          <span className="text-[#0B1F3A] font-semibold">{bus.categoryLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{bus.isAC ? 'Air-Conditioned' : 'Non-AC Ventilated'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{bus.totalSeats} seats</span>
                        </div>

                        <h3 className="mt-1.5 font-display text-xl font-bold text-[#0B1F3A]">
                          {bus.name}
                        </h3>

                        <p className="mt-1 text-sm text-slate-600">{trip.serviceNote}</p>

                        {/* Departure & Arrival Timeline */}
                        <div className="mt-5 flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-6">
                          <div className="min-w-[110px]">
                            <p className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums leading-none">
                              {trip.departureTime}
                            </p>
                            <p className="mt-1 text-xs text-slate-600 truncate max-w-[160px]">
                              {trip.from}
                            </p>
                          </div>

                          <div className="flex-1 min-w-[90px] max-w-[160px]">
                            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 tabular-nums mb-1.5">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{trip.duration}</span>
                            </div>
                            <div className="h-px bg-slate-300 relative">
                              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#0B1F3A]" />
                              <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#D97706]" />
                            </div>
                          </div>

                          <div className="min-w-[110px]">
                            <p className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums leading-none">
                              {trip.arrivalTime}
                            </p>
                            <p className="mt-1 text-xs text-slate-600 truncate max-w-[160px]">
                              {trip.to}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Real-time Availability Bar */}
                      <div className="pt-3 border-t border-slate-100">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                            <Users className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                            <span className="tabular-nums">
                              {soldOut
                                ? 'Sold out for this date'
                                : `${remaining} of ${bus.totalSeats} seats available`}
                            </span>
                            {lowSeats && (
                              <span className="text-[#B45309] font-semibold">· Filling fast</span>
                            )}
                          </span>
                          <span className="font-mono text-slate-500 tabular-nums">
                            {occupancyPct}% booked
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-transform origin-left ${
                              soldOut
                                ? 'bg-slate-400'
                                : lowSeats
                                ? 'bg-[#D97706]'
                                : 'bg-[#0B1F3A]'
                            }`}
                            style={{ width: `${occupancyPct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Fare & Booking Action */}
                    <div className="lg:col-span-3 p-5 sm:p-6 bg-slate-50/70 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-row lg:flex-col items-center lg:items-end justify-between gap-4">
                      <div className="text-left lg:text-right">
                        <p className="text-xs text-slate-500">Per seat fare</p>
                        <p className="font-mono text-2xl sm:text-3xl font-bold text-[#0B1F3A] tabular-nums">
                          {formatINR(trip.farePerSeat)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 tabular-nums">
                          Charter from {formatINR(bus.charterRatePerDay)}/day
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectTrip(trip)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1F3A] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer w-auto lg:w-full"
                      >
                        {soldOut ? 'Request Charter' : 'Select Seats'}
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
