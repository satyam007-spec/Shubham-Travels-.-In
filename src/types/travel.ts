export type BusCategory = 'ac-luxury' | 'corporate-ac' | 'non-ac-group';

export type BookingMode = 'seat' | 'charter';

export type TripPurpose = 'Personal Travel' | 'Corporate Staff' | 'Wedding & Events' | 'Worker / Group Transport';

export interface SeatSpec {
  id: string;
  row: number;
  column: number; // 0,1 = left side; 2,3 = right side; 4 = back bench center (5-seat row)
  isLadies?: boolean;
  isWindow?: boolean;
}

export interface BusVehicle {
  id: string;
  name: string;
  registration: string;
  chassis: string;
  category: BusCategory;
  categoryLabel: string;
  isAC: boolean;
  totalSeats: 40 | 45 | 50;
  layoutType: '2x2-40' | '2x2-45' | '2x3-50';
  tagline: string;
  description: string;
  heroImage: string;
  posterImage?: string;
  imageFocus?: string;
  imageFit?: 'cover' | 'contain';
  stageBgClass: string;
  amenities: string[];
  charterRatePerDay: number;
}

export interface ScheduledTrip {
  id: string;
  busId: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  farePerSeat: number;
  boardingPoints: string[];
  dropPoints: string[];
  baselineBookedSeats: string[];
  ladiesSeats: string[];
  serviceNote: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  registration: string;
  category: 'Luxury AC' | 'Corporate' | 'Group & Highway';
  image: string;
  fit: 'cover' | 'contain';
  focus: string;
  busId: string;
}

export interface BookingRecord {
  id: string;
  tripId: string;
  busId: string;
  busName: string;
  registration: string;
  mode: BookingMode;
  routeLabel: string;
  travelDate: string;
  departureTime: string;
  seats: string[];
  boardingPoint: string;
  dropPoint: string;
  passengerName: string;
  phone: string;
  email: string;
  tripPurpose: TripPurpose;
  notes: string;
  totalFare: number;
  createdAt: string;
  whatsappUrl: string;
}
