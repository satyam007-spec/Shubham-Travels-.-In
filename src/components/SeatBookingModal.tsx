import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Disc,
  ExternalLink,
  MessageCircle,
  X,
} from 'lucide-react';
import { BUSINESS_CONTACT, getBusById } from '../data/fleet';
import {
  BookingMode,
  BookingRecord,
  ScheduledTrip,
  TripPurpose,
} from '../types/travel';
import { getBookedSeatsForTrip } from '../utils/storage';
import {
  buildSeatRows,
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  formatINR,
  formatReadableDate,
  generateBookingRef,
} from '../utils/whatsapp';
import { SmartImage } from './SmartImage';

interface SeatBookingModalProps {
  trip: ScheduledTrip | null;
  travelDate: string;
  initialMode?: BookingMode;
  bookings: BookingRecord[];
  onClose: () => void;
  onConfirmBooking: (booking: BookingRecord) => void;
  onDateChange: (date: string) => void;
}

const MAX_SEATS_PER_BOOKING = 8;

const TRIP_PURPOSES: TripPurpose[] = [
  'Personal Travel',
  'Corporate Staff',
  'Wedding & Events',
  'Worker / Group Transport',
];

export const SeatBookingModal: React.FC<SeatBookingModalProps> = ({
  trip,
  travelDate,
  initialMode = 'seat',
  bookings,
  onClose,
  onConfirmBooking,
  onDateChange,
}) => {
  const [mode, setMode] = useState<BookingMode>(initialMode);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [boardingPoint, setBoardingPoint] = useState('');
  const [dropPoint, setDropPoint] = useState('');
  const [passengerName, setPassengerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [tripPurpose, setTripPurpose] = useState<TripPurpose>('Personal Travel');
  const [charterDays, setCharterDays] = useState(1);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [copied, setCopied] = useState(false);

  const bus = trip ? getBusById(trip.busId) : null;

  useEffect(() => {
    if (!trip) return;
    setMode(initialMode);
    setSelectedSeats([]);
    setBoardingPoint(trip.boardingPoints[0] ?? trip.from);
    setDropPoint(trip.dropPoints[0] ?? trip.to);
    setErrorMsg('');
    setConfirmedBooking(null);
    setCopied(false);
    setCharterDays(1);
  }, [trip, initialMode]);

  // Clear selected seats if date changes and a selected seat is now booked
  const bookedSeats = useMemo(() => {
    if (!trip) return [];
    return getBookedSeatsForTrip(trip.id, travelDate, trip.baselineBookedSeats, bookings);
  }, [trip, travelDate, bookings]);

  const bookedSet = useMemo(() => new Set(bookedSeats), [bookedSeats]);

  useEffect(() => {
    setSelectedSeats((prev) => prev.filter((id) => !bookedSet.has(id)));
  }, [bookedSet]);

  // Close on Escape key
  useEffect(() => {
    if (!trip) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [trip, onClose]);

  const seatRows = useMemo(() => {
    if (!trip || !bus) return [];
    return buildSeatRows(bus.layoutType, trip.ladiesSeats);
  }, [trip, bus]);

  if (!trip || !bus) return null;

  const availableCount = Math.max(0, bus.totalSeats - bookedSeats.length);
  const isFiveSeatRowLayout = bus.layoutType === '2x3-50';
  const totalFare =
    mode === 'seat'
      ? selectedSeats.length * trip.farePerSeat
      : charterDays * bus.charterRatePerDay;

  const toggleSeat = (seatId: string) => {
    if (bookedSet.has(seatId)) return;
    setErrorMsg('');
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((id) => id !== seatId);
      }
      if (prev.length >= MAX_SEATS_PER_BOOKING) {
        setErrorMsg(
          `You can book up to ${MAX_SEATS_PER_BOOKING} seats at once. Switch to Full Bus Charter for larger groups.`
        );
        return prev;
      }
      return [...prev, seatId].sort();
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = passengerName.trim();
    const digitsOnly = phone.replace(/\D/g, '');

    if (mode === 'seat' && selectedSeats.length === 0) {
      setErrorMsg('Please select at least one available seat from the coach map.');
      return;
    }

    if (cleanName.length < 2) {
      setErrorMsg('Please enter the passenger or contact person’s full name.');
      return;
    }

    if (digitsOnly.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number for WhatsApp confirmation.');
      return;
    }

    const bookingRef = generateBookingRef();
    const routeLabel = `${trip.from} → ${trip.to}`;
    const message = buildWhatsAppMessage({
      bookingRef,
      mode,
      busName: bus.name,
      registration: bus.registration,
      routeLabel,
      travelDate,
      departureTime: trip.departureTime,
      seats: selectedSeats,
      boardingPoint: boardingPoint || trip.from,
      dropPoint: dropPoint || trip.to,
      passengerName: cleanName,
      phone: digitsOnly.slice(-10),
      tripPurpose: mode === 'charter' && tripPurpose === 'Personal Travel' ? 'Wedding & Events' : tripPurpose,
      totalFare,
      notes: mode === 'charter' ? `${charterDays} day charter. ${notes}` : notes,
    });

    const whatsappUrl = buildWhatsAppUrl(message);

    const record: BookingRecord = {
      id: bookingRef,
      tripId: trip.id,
      busId: bus.id,
      busName: bus.name,
      registration: bus.registration,
      mode,
      routeLabel,
      travelDate,
      departureTime: trip.departureTime,
      seats: mode === 'seat' ? selectedSeats : [],
      boardingPoint: boardingPoint || trip.from,
      dropPoint: dropPoint || trip.to,
      passengerName: cleanName,
      phone: digitsOnly.slice(-10),
      email: email.trim(),
      tripPurpose,
      notes: mode === 'charter' ? `${charterDays} day charter. ${notes.trim()}`.trim() : notes.trim(),
      totalFare,
      createdAt: new Date().toISOString(),
      whatsappUrl,
    };

    onConfirmBooking(record);
    setConfirmedBooking(record);
  };

  const handleCopyMessage = async () => {
    if (!confirmedBooking) return;
    const message = buildWhatsAppMessage({
      bookingRef: confirmedBooking.id,
      mode: confirmedBooking.mode,
      busName: confirmedBooking.busName,
      registration: confirmedBooking.registration,
      routeLabel: confirmedBooking.routeLabel,
      travelDate: confirmedBooking.travelDate,
      departureTime: confirmedBooking.departureTime,
      seats: confirmedBooking.seats,
      boardingPoint: confirmedBooking.boardingPoint,
      dropPoint: confirmedBooking.dropPoint,
      passengerName: confirmedBooking.passengerName,
      phone: confirmedBooking.phone,
      tripPurpose: confirmedBooking.tripPurpose,
      totalFare: confirmedBooking.totalFare,
      notes: confirmedBooking.notes,
    });
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#071529]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border border-slate-200">
        {/* Modal Header */}
        <div className="bg-[#0B1F3A] text-white px-5 sm:px-7 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-xs text-[#FBBF24] font-mono tabular-nums truncate">
              {bus.registration} · {bus.totalSeats} seats · {bus.isAC ? 'AC' : 'Non-AC'}
            </p>
            <h2
              id="booking-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-white truncate"
            >
              {confirmedBooking ? 'Booking Saved — Confirm on WhatsApp' : `${bus.name}`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto flex-1">
          {confirmedBooking ? (
            <div className="p-6 sm:p-10 max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                </div>
                <p className="font-mono text-sm font-semibold text-slate-600 tabular-nums">
                  Reference ID: <span className="text-[#0B1F3A]">{confirmedBooking.id}</span>
                </p>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                  Your request is ready to send on WhatsApp
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {confirmedBooking.mode === 'seat'
                    ? `Seat${confirmedBooking.seats.length > 1 ? 's' : ''} ${confirmedBooking.seats.join(', ')} marked booked in live availability. Tap below to send your ticket details directly to ${BUSINESS_CONTACT.ownerName} (${BUSINESS_CONTACT.phoneDisplay}).`
                    : `Your full bus charter request has been saved. Tap below to confirm rates and schedule with ${BUSINESS_CONTACT.ownerName} on WhatsApp.`}
                </p>
              </div>

              {/* Ticket Receipt Summary */}
              <div className="bg-[#F6F8FB] border border-slate-200 rounded-xl p-5 sm:p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Route</p>
                    <p className="font-semibold text-[#0B1F3A] mt-0.5">
                      {confirmedBooking.routeLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Date &amp; Departure</p>
                    <p className="font-semibold text-[#0B1F3A] mt-0.5 tabular-nums">
                      {formatReadableDate(confirmedBooking.travelDate)} · {confirmedBooking.departureTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Coach</p>
                    <p className="font-semibold text-[#0B1F3A] mt-0.5">
                      {confirmedBooking.busName} ({confirmedBooking.registration})
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">
                      {confirmedBooking.mode === 'seat' ? 'Selected Seats' : 'Trip Purpose'}
                    </p>
                    <p className="font-mono font-semibold text-[#0B1F3A] mt-0.5">
                      {confirmedBooking.mode === 'seat'
                        ? confirmedBooking.seats.join(', ')
                        : confirmedBooking.tripPurpose}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Boarding / Drop</p>
                    <p className="font-medium text-slate-800 mt-0.5">
                      {confirmedBooking.boardingPoint} → {confirmedBooking.dropPoint}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Passenger</p>
                    <p className="font-medium text-slate-800 mt-0.5">
                      {confirmedBooking.passengerName} · {confirmedBooking.phone}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-600">Estimated Total Payable</span>
                  <span className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                    {formatINR(confirmedBooking.totalFare)}
                  </span>
                </div>
              </div>

              {/* Primary WhatsApp Redirect Button */}
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <a
                  href={confirmedBooking.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-4 text-base font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors shadow-md"
                >
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                  Open WhatsApp to Confirm
                  <ExternalLink className="w-4 h-4 opacity-80" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center justify-center gap-2 px-5 py-4 text-sm font-semibold text-[#0B1F3A] bg-white border border-slate-300 hover:border-[#0B1F3A] rounded-xl transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      Copy Message
                    </>
                  )}
                </button>
              </div>

              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-sm font-medium text-slate-600 hover:text-[#0B1F3A] underline underline-offset-4 cursor-pointer"
                >
                  Back to live departures
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Side: Coach Seat Map OR Charter Overview */}
              <div className="lg:col-span-6 p-5 sm:p-6 bg-[#F6F8FB] border-b lg:border-b-0 lg:border-r border-slate-200">
                {/* Booking Mode Switcher */}
                <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('seat');
                      setErrorMsg('');
                    }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      mode === 'seat'
                        ? 'bg-[#0B1F3A] text-white shadow-sm'
                        : 'text-slate-700 hover:text-[#0B1F3A]'
                    }`}
                  >
                    Seat Ticket ({formatINR(trip.farePerSeat)}/seat)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('charter');
                      setErrorMsg('');
                    }}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      mode === 'charter'
                        ? 'bg-[#0B1F3A] text-white shadow-sm'
                        : 'text-slate-700 hover:text-[#0B1F3A]'
                    }`}
                  >
                    Full Bus Charter
                  </button>
                </div>

                {/* Date Switcher */}
                <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500">Departure</p>
                    <p className="text-sm font-semibold text-[#0B1F3A] tabular-nums">
                      {trip.departureTime} · {trip.from.split(' (')[0]} → {trip.to}
                    </p>
                  </div>
                  <input
                    type="date"
                    aria-label="Select travel date"
                    value={travelDate}
                    onChange={(e) => onDateChange(e.target.value)}
                    className="h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-[#0B1F3A] tabular-nums"
                  />
                </div>

                {mode === 'seat' ? (
                  <div>
                    {/* Accessible Legend (Color + Symbol) */}
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-slate-600 mb-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded border border-slate-400 bg-white inline-block" />
                        Open ({availableCount})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded border border-rose-400 bg-rose-50 text-rose-700 font-bold text-[10px] flex items-center justify-center">
                          L
                        </span>
                        Ladies
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded bg-[#F59E0B] border border-[#B45309] text-[#0B1F3A] flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                        Selected ({selectedSeats.length})
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded border border-slate-300 seat-booked-pattern inline-flex items-center justify-center text-[10px] text-slate-500 font-bold">
                          ×
                        </span>
                        Booked ({bookedSeats.length})
                      </span>
                    </div>

                    {/* Coach Chassis Outline */}
                    <div className="bg-white border-2 border-slate-300 rounded-2xl p-4 shadow-sm max-w-[360px] mx-auto">
                      {/* Front Cabin Row */}
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-dashed border-slate-300 text-xs text-slate-500">
                        <span className="font-mono text-[11px] font-medium text-slate-600 px-2 py-1 bg-slate-100 rounded">
                          Door
                        </span>
                        <span className="text-[11px] tracking-wide font-medium text-slate-500">
                          Front · {bus.layoutType === '2x3-50' ? '2×3 Layout' : '2×2 Layout'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#0B1F3A]">
                          <Disc className="w-5 h-5 text-slate-600" aria-hidden="true" />
                          Driver
                        </span>
                      </div>

                      {/* Seat Rows */}
                      <div className="space-y-2.5">
                        {seatRows.map((rowSeats, rIdx) => {
                          const isRearFiveBench = rowSeats.length === 5 && !isFiveSeatRowLayout;
                          return (
                            <div
                              key={`row-${rIdx}`}
                              className={`flex items-center ${
                                isRearFiveBench ? 'justify-between gap-1.5' : 'justify-between gap-2'
                              }`}
                            >
                              {isRearFiveBench ? (
                                rowSeats.map((seat) => (
                                  <SeatButton
                                    key={seat.id}
                                    id={seat.id}
                                    isBooked={bookedSet.has(seat.id)}
                                    isSelected={selectedSeats.includes(seat.id)}
                                    isLadies={Boolean(seat.isLadies)}
                                    onClick={() => toggleSeat(seat.id)}
                                    compact
                                  />
                                ))
                              ) : (
                                <>
                                  {/* Left Bank (2 seats) */}
                                  <div className="flex items-center gap-1.5">
                                    {rowSeats.slice(0, 2).map((seat) => (
                                      <SeatButton
                                        key={seat.id}
                                        id={seat.id}
                                        isBooked={bookedSet.has(seat.id)}
                                        isSelected={selectedSeats.includes(seat.id)}
                                        isLadies={Boolean(seat.isLadies)}
                                        onClick={() => toggleSeat(seat.id)}
                                        compact={isFiveSeatRowLayout}
                                      />
                                    ))}
                                  </div>

                                  {/* Aisle */}
                                  <div className="w-5 sm:w-7 text-center text-[10px] text-slate-300 select-none">
                                    {rIdx + 1}
                                  </div>

                                  {/* Right Bank (2 or 3 seats) */}
                                  <div className="flex items-center gap-1.5">
                                    {rowSeats.slice(2).map((seat) => (
                                      <SeatButton
                                        key={seat.id}
                                        id={seat.id}
                                        isBooked={bookedSet.has(seat.id)}
                                        isSelected={selectedSeats.includes(seat.id)}
                                        isLadies={Boolean(seat.isLadies)}
                                        onClick={() => toggleSeat(seat.id)}
                                        compact={isFiveSeatRowLayout}
                                      />
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <p className="mt-3 pt-2.5 border-t border-dashed border-slate-200 text-center text-[11px] text-slate-500">
                        Rear of coach · Tap any open seat to select (max {MAX_SEATS_PER_BOOKING})
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div
                      className={`rounded-xl overflow-hidden border border-slate-200 h-56 relative ${bus.stageBgClass}`}
                    >
                      <SmartImage
                        src={bus.heroImage}
                        alt={bus.name}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                        Reserve the entire {bus.totalSeats}-seater coach
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        {bus.description}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs font-medium text-slate-600">
                      {bus.amenities.map((amenity, idx) => (
                        <React.Fragment key={amenity}>
                          {idx > 0 && <span aria-hidden="true">·</span>}
                          <span>{amenity}</span>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Side: Passenger Details & Fare Summary Form */}
              <form onSubmit={handleSubmit} className="lg:col-span-6 p-5 sm:p-6 flex flex-col gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1F3A]">
                    {mode === 'seat' ? 'Passenger & pickup details' : 'Charter inquiry details'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Details are pre-filled directly into WhatsApp ({BUSINESS_CONTACT.phoneDisplay})
                  </p>
                </div>

                {mode === 'seat' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="boarding-pt" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Boarding point
                      </label>
                      <select
                        id="boarding-pt"
                        value={boardingPoint}
                        onChange={(e) => setBoardingPoint(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] bg-white focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      >
                        {trip.boardingPoints.map((pt) => (
                          <option key={pt} value={pt}>
                            {pt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="drop-pt" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Drop point
                      </label>
                      <select
                        id="drop-pt"
                        value={dropPoint}
                        onChange={(e) => setDropPoint(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] bg-white focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      >
                        {trip.dropPoints.map((pt) => (
                          <option key={pt} value={pt}>
                            {pt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="trip-purpose" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Trip purpose
                      </label>
                      <select
                        id="trip-purpose"
                        value={tripPurpose}
                        onChange={(e) => setTripPurpose(e.target.value as TripPurpose)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] bg-white focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      >
                        {TRIP_PURPOSES.map((purpose) => (
                          <option key={purpose} value={purpose}>
                            {purpose}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="charter-days" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Number of days
                      </label>
                      <input
                        id="charter-days"
                        type="number"
                        min={1}
                        max={30}
                        value={charterDays}
                        onChange={(e) => setCharterDays(Math.max(1, Number(e.target.value) || 1))}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] tabular-nums focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      />
                    </div>

                    <div>
                      <label htmlFor="charter-pickup" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Pickup location
                      </label>
                      <input
                        id="charter-pickup"
                        type="text"
                        value={boardingPoint}
                        onChange={(e) => setBoardingPoint(e.target.value)}
                        placeholder="e.g. Andheri East / Vashi"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      />
                    </div>

                    <div>
                      <label htmlFor="charter-drop" className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Destination
                      </label>
                      <input
                        id="charter-drop"
                        type="text"
                        value={dropPoint}
                        onChange={(e) => setDropPoint(e.target.value)}
                        placeholder="e.g. Lonavala / Shirdi / Pune"
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="pax-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full name *
                    </label>
                    <input
                      id="pax-name"
                      type="text"
                      required
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      placeholder="Enter passenger name"
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                    />
                  </div>

                  <div>
                    <label htmlFor="pax-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      WhatsApp mobile number *
                    </label>
                    <input
                      id="pax-phone"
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
                  <label htmlFor="pax-notes" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Special request (optional)
                  </label>
                  <input
                    id="pax-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Luggage count, corporate GST invoice, return trip date..."
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                  />
                </div>

                {/* Live Fare Breakdown */}
                <div className="mt-auto pt-4 border-t border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">
                      {mode === 'seat'
                        ? selectedSeats.length > 0
                          ? `Selected seats (${selectedSeats.join(', ')})`
                          : 'Selected seats'
                        : `Charter duration (${charterDays} day${charterDays > 1 ? 's' : ''})`}
                    </span>
                    <span className="font-mono font-semibold text-[#0B1F3A] tabular-nums">
                      {mode === 'seat'
                        ? `${selectedSeats.length} × ${formatINR(trip.farePerSeat)}`
                        : `${formatINR(bus.charterRatePerDay)}/day`}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-[#0B1F3A]">Estimated total</span>
                    <span className="font-mono text-2xl font-bold text-[#0B1F3A] tabular-nums">
                      {formatINR(totalFare)}
                    </span>
                  </div>

                  {errorMsg && (
                    <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors cursor-pointer shadow-sm"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    {mode === 'seat'
                      ? selectedSeats.length > 0
                        ? `Book ${selectedSeats.length} Seat${selectedSeats.length > 1 ? 's' : ''} & Continue to WhatsApp`
                        : 'Select Seats to Continue'
                      : 'Request Charter on WhatsApp'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface SeatButtonProps {
  id: string;
  isBooked: boolean;
  isSelected: boolean;
  isLadies: boolean;
  compact?: boolean;
  onClick: () => void;
}

const SeatButton: React.FC<SeatButtonProps> = ({
  id,
  isBooked,
  isSelected,
  isLadies,
  compact = false,
  onClick,
}) => {
  const sizeClass = compact ? 'w-10 h-10 text-[11px]' : 'w-11 h-11 text-xs';

  let stateClass =
    'bg-white border-slate-400 text-[#0B1F3A] hover:border-[#0B1F3A] hover:bg-amber-50/60 cursor-pointer';
  let statusText = 'Available';

  if (isBooked) {
    stateClass = 'seat-booked-pattern border-slate-300 text-slate-400 cursor-not-allowed';
    statusText = 'Booked';
  } else if (isSelected) {
    stateClass =
      'bg-[#F59E0B] border-[#B45309] text-[#0B1F3A] shadow-sm font-bold cursor-pointer ring-2 ring-[#F59E0B]/40';
    statusText = 'Selected';
  } else if (isLadies) {
    stateClass =
      'bg-rose-50 border-rose-400 text-rose-800 hover:bg-rose-100 cursor-pointer';
    statusText = 'Ladies reserved';
  }

  return (
    <button
      type="button"
      disabled={isBooked}
      onClick={onClick}
      aria-label={`Seat ${id} — ${statusText}`}
      aria-pressed={isSelected}
      className={`${sizeClass} rounded-lg border font-mono font-semibold tabular-nums flex flex-col items-center justify-center leading-none transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A] ${stateClass}`}
    >
      <span>{isBooked ? '×' : id}</span>
      {!isBooked && isSelected && <Check className="w-2.5 h-2.5 mt-0.5 stroke-[3]" aria-hidden="true" />}
      {!isBooked && !isSelected && isLadies && (
        <span className="text-[8px] font-sans font-bold mt-0.5 text-rose-700">L</span>
      )}
    </button>
  );
};
