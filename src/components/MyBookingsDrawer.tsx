import React, { useState } from 'react';
import { ExternalLink, MessageCircle, Trash2, X } from 'lucide-react';
import { BookingRecord } from '../types/travel';
import { formatINR, formatReadableDate } from '../utils/whatsapp';

interface MyBookingsDrawerProps {
  isOpen: boolean;
  bookings: BookingRecord[];
  onClose: () => void;
  onCancelBooking: (bookingId: string) => void;
}

export const MyBookingsDrawer: React.FC<MyBookingsDrawerProps> = ({
  isOpen,
  bookings,
  onClose,
  onCancelBooking,
}) => {
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#071529]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-bookings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="bg-[#0B1F3A] text-white px-5 py-4 flex items-center justify-between">
          <div>
            <h2 id="my-bookings-title" className="font-display text-lg font-bold">
              My Bookings
            </h2>
            <p className="text-xs text-slate-300 tabular-nums">
              {bookings.length} saved on this device
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bookings drawer"
            className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {bookings.length === 0 ? (
            <div className="text-center py-16 px-4">
              <p className="font-display text-base font-semibold text-[#0B1F3A]">
                No bookings yet
              </p>
              <p className="mt-1.5 text-sm text-slate-500">
                Select seats on any departure or request a charter to see your saved tickets here.
              </p>
            </div>
          ) : (
            bookings.map((booking) => (
              <div
                key={booking.id}
                className="border border-slate-200 rounded-xl p-4 bg-[#F6F8FB] space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#D97706] tabular-nums">
                      {booking.id}
                    </p>
                    <h3 className="font-display text-sm font-bold text-[#0B1F3A] mt-0.5">
                      {booking.routeLabel}
                    </h3>
                  </div>
                  <p className="font-mono text-sm font-bold text-[#0B1F3A] tabular-nums">
                    {formatINR(booking.totalFare)}
                  </p>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>
                    {booking.busName} · <span className="font-mono">{booking.registration}</span>
                  </p>
                  <p className="tabular-nums">
                    {formatReadableDate(booking.travelDate)} at {booking.departureTime}
                  </p>
                  <p>
                    {booking.mode === 'seat'
                      ? `Seats: ${booking.seats.join(', ')}`
                      : `Charter: ${booking.tripPurpose}`}
                  </p>
                  <p>
                    {booking.passengerName} · {booking.phone}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                  <a
                    href={booking.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    WhatsApp
                    <ExternalLink className="w-3 h-3 opacity-80" aria-hidden="true" />
                  </a>

                  {confirmCancelId === booking.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onCancelBooking(booking.id);
                          setConfirmCancelId(null);
                        }}
                        className="py-2 px-2.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                      >
                        Release
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(null)}
                        className="py-2 px-2 text-xs font-medium text-slate-600 hover:text-[#0B1F3A] cursor-pointer"
                      >
                        Keep
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmCancelId(booking.id)}
                      className="inline-flex items-center gap-1 py-2 px-3 text-xs font-medium text-slate-600 hover:text-red-700 border border-slate-300 bg-white rounded-lg transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
