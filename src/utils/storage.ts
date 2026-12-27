import { BookingRecord } from '../types/travel';

const STORAGE_KEY = 'shubham_travels_bookings_v1';

export function loadBookings(): BookingRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBookings(bookings: BookingRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Returns a deterministic set of occupied seats for a given trip & travel date,
 * merging baseline trip reservations with real user bookings saved in localStorage.
 */
export function getBookedSeatsForTrip(
  tripId: string,
  travelDate: string,
  baselineSeats: string[],
  bookings: BookingRecord[]
): string[] {
  const occupied = new Set<string>(baselineSeats);

  // Subtle date variation so switching dates visibly reflects realistic availability
  const dateHash = travelDate
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  if (dateHash % 2 === 1 && occupied.size > 4) {
    // Release one baseline seat on odd date hashes for natural variation
    const first = Array.from(occupied)[occupied.size - 1];
    occupied.delete(first);
  }

  for (const booking of bookings) {
    if (booking.mode === 'seat' && booking.tripId === tripId && booking.travelDate === travelDate) {
      booking.seats.forEach((seat) => occupied.add(seat));
    }
  }

  return Array.from(occupied);
}

export { STORAGE_KEY };
