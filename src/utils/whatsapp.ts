import { BUSINESS_CONTACT } from '../data/fleet';
import { BookingMode, BusVehicle, SeatSpec, TripPurpose } from '../types/travel';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function generateBookingRef(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suffix = chars[Math.floor(Math.random() * chars.length)];
  return `SHB-${num}${suffix}`;
}

export function buildSeatRows(layoutType: BusVehicle['layoutType'], ladiesSeats: string[]): SeatSpec[][] {
  const rows: SeatSpec[][] = [];
  const ladiesSet = new Set(ladiesSeats);

  if (layoutType === '2x3-50') {
    // 10 rows of 2 + aisle + 3 = 50 seats
    const letters = ['A', 'B', 'C', 'D', 'E'];
    for (let r = 1; r <= 10; r++) {
      const rowSeats: SeatSpec[] = [];
      letters.forEach((letter, idx) => {
        const id = `${r}${letter}`;
        rowSeats.push({
          id,
          row: r,
          column: idx,
          isWindow: idx === 0 || idx === 4,
          isLadies: ladiesSet.has(id),
        });
      });
      rows.push(rowSeats);
    }
    return rows;
  }

  // 2x2 standard layouts (40 seats = 10 rows of 4; 45 seats = 10 rows of 4 + 5-seat rear bench)
  const rowCount = layoutType === '2x2-45' ? 10 : 10;
  const rowLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

  for (let r = 0; r < rowCount; r++) {
    const label = rowLabels[r];
    const rowSeats: SeatSpec[] = [];
    for (let c = 1; c <= 4; c++) {
      const id = `${label}${c}`;
      rowSeats.push({
        id,
        row: r + 1,
        column: c - 1,
        isWindow: c === 1 || c === 4,
        isLadies: ladiesSet.has(id),
      });
    }
    rows.push(rowSeats);
  }

  if (layoutType === '2x2-45') {
    const rearSeats: SeatSpec[] = [1, 2, 3, 4, 5].map((c, idx) => {
      const id = `K${c}`;
      return {
        id,
        row: 11,
        column: idx,
        isWindow: idx === 0 || idx === 4,
        isLadies: ladiesSet.has(id),
      };
    });
    rows.push(rearSeats);
  }

  return rows;
}

export interface WhatsAppBookingPayload {
  bookingRef: string;
  mode: BookingMode;
  busName: string;
  registration: string;
  routeLabel: string;
  travelDate: string;
  departureTime: string;
  seats: string[];
  boardingPoint: string;
  dropPoint: string;
  passengerName: string;
  phone: string;
  tripPurpose: TripPurpose;
  totalFare: number;
  notes?: string;
}

export function buildWhatsAppMessage(payload: WhatsAppBookingPayload): string {
  const lines = [
    `*SHUBHAM TRAVELS — ${payload.mode === 'charter' ? 'FULL BUS CHARTER INQUIRY' : 'BUS TICKET BOOKING'}*`,
    `Booking Ref: ${payload.bookingRef}`,
    ``,
    `*Bus:* ${payload.busName} (${payload.registration})`,
    `*Route:* ${payload.routeLabel}`,
    `*Travel Date:* ${formatReadableDate(payload.travelDate)}`,
    `*Departure:* ${payload.departureTime}`,
  ];

  if (payload.mode === 'seat') {
    lines.push(`*Selected Seats:* ${payload.seats.join(', ')} (${payload.seats.length} seat${payload.seats.length > 1 ? 's' : ''})`);
    lines.push(`*Boarding Point:* ${payload.boardingPoint}`);
    lines.push(`*Drop Point:* ${payload.dropPoint}`);
  } else {
    lines.push(`*Trip Purpose:* ${payload.tripPurpose}`);
    lines.push(`*Pickup Location:* ${payload.boardingPoint}`);
    lines.push(`*Drop Location:* ${payload.dropPoint}`);
  }

  lines.push(``);
  lines.push(`*Passenger Name:* ${payload.passengerName}`);
  lines.push(`*Mobile:* ${payload.phone}`);
  lines.push(`*Estimated Total:* ${formatINR(payload.totalFare)}`);

  if (payload.notes && payload.notes.trim()) {
    lines.push(`*Notes:* ${payload.notes.trim()}`);
  }

  lines.push(``);
  lines.push(`Please confirm my booking and share payment details. Thank you!`);

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BUSINESS_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildQuickWhatsAppUrl(subject?: string): string {
  const msg = subject
    ? `Hello Shubham Travels (Ramesh Yadav), I would like to inquire about: ${subject}.`
    : `Hello Shubham Travels (Ramesh Yadav), I want to book bus tickets / inquire about charter availability.`;
  return buildWhatsAppUrl(msg);
}
