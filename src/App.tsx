/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { BlogSection } from './components/BlogSection';
import { CarRentalSection } from './components/CarRentalSection';
import { ContactSection } from './components/ContactSection';
import { FleetGallerySection } from './components/FleetGallerySection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { MyBookingsDrawer } from './components/MyBookingsDrawer';
import { RouteSearchSection } from './components/RouteSearchSection';
import { SeatBookingModal } from './components/SeatBookingModal';
import { ServicesPosterSection } from './components/ServicesPosterSection';
import { FLEET_BUSES, getBusById, SCHEDULED_TRIPS } from './data/fleet';
import { BookingMode, BookingRecord, BusCategory, ScheduledTrip } from './types/travel';
import { getBookedSeatsForTrip, loadBookings, saveBookings, STORAGE_KEY } from './utils/storage';
import { buildQuickWhatsAppUrl, getTodayISO } from './utils/whatsapp';

export default function App() {
  const [bookings, setBookings] = useState<BookingRecord[]>(() => loadBookings());
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [travelDate, setTravelDate] = useState(() => getTodayISO());
  const [categoryFilter, setCategoryFilter] = useState<BusCategory | 'all'>('all');

  const [selectedTrip, setSelectedTrip] = useState<ScheduledTrip | null>(null);
  const [modalInitialMode, setModalInitialMode] = useState<BookingMode>('seat');
  const [myBookingsOpen, setMyBookingsOpen] = useState(false);

  // Sync live seat availability across browser tabs immediately
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setBookings(loadBookings());
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const totalAvailableSeats = useMemo(() => {
    return SCHEDULED_TRIPS.reduce((sum, trip) => {
      const bus = getBusById(trip.busId);
      const booked = getBookedSeatsForTrip(
        trip.id,
        travelDate,
        trip.baselineBookedSeats,
        bookings
      );
      return sum + Math.max(0, bus.totalSeats - booked.length);
    }, 0);
  }, [travelDate, bookings]);

  const scrollToRoutes = () => {
    const el = document.getElementById('routes');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenTripModal = (trip: ScheduledTrip, mode: BookingMode = 'seat') => {
    setModalInitialMode(mode);
    setSelectedTrip(trip);
  };

  const handleOpenBusBooking = (busId: string, mode: BookingMode = 'seat') => {
    const matchingTrip = SCHEDULED_TRIPS.find((t) => t.busId === busId) ?? SCHEDULED_TRIPS[0];
    handleOpenTripModal(matchingTrip, mode);
  };

  const handleConfirmBooking = (record: BookingRecord) => {
    setBookings((prev) => {
      const updated = [record, ...prev];
      saveBookings(updated);
      return updated;
    });
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => {
      const updated = prev.filter((b) => b.id !== bookingId);
      saveBookings(updated);
      return updated;
    });
  };

  const handleResetFilters = () => {
    setFromCity('');
    setToCity('');
    setCategoryFilter('all');
    setTravelDate(getTodayISO());
  };

  const scrollToCars = () => {
    const el = document.getElementById('cars');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FB] text-[#0B1F3A]">
      <Header onBookNow={scrollToRoutes} />

      <main className="flex-1">
        <HeroSection
          onExploreRoutes={scrollToRoutes}
          onExploreCars={scrollToCars}
          onBookBus={(busId) => handleOpenBusBooking(busId, 'charter')}
          totalAvailableSeats={totalAvailableSeats}
          totalBuses={FLEET_BUSES.length}
          fromCity={fromCity}
          toCity={toCity}
          travelDate={travelDate}
          onFromChange={setFromCity}
          onToChange={setToCity}
          onDateChange={setTravelDate}
        />

        <RouteSearchSection
          trips={SCHEDULED_TRIPS}
          bookings={bookings}
          fromCity={fromCity}
          toCity={toCity}
          travelDate={travelDate}
          categoryFilter={categoryFilter}
          onFromChange={setFromCity}
          onToChange={setToCity}
          onDateChange={setTravelDate}
          onCategoryChange={setCategoryFilter}
          onResetFilters={handleResetFilters}
          onSelectTrip={(trip) => handleOpenTripModal(trip, 'seat')}
          onOpenMyBookings={() => setMyBookingsOpen(true)}
          savedBookingsCount={bookings.length}
        />

        <CarRentalSection />

        <ServicesPosterSection
          onCharterBus={(busId) => handleOpenBusBooking(busId, 'charter')}
        />

        <FleetGallerySection
          onSelectBus={(busId) => handleOpenBusBooking(busId, 'seat')}
        />

        <BlogSection
          onBookRelatedBus={(busId) => handleOpenBusBooking(busId, 'seat')}
        />

        <ContactSection />
      </main>

      <Footer />

      {/* Compact WhatsApp Quick Action */}
      <a
        href={buildQuickWhatsAppUrl('Quick bus booking help')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Shubham Travels on WhatsApp"
        className="fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1F3A]"
      >
        <MessageCircle className="w-6 h-6" aria-hidden="true" />
      </a>

      <SeatBookingModal
        trip={selectedTrip}
        travelDate={travelDate}
        initialMode={modalInitialMode}
        bookings={bookings}
        onClose={() => setSelectedTrip(null)}
        onConfirmBooking={handleConfirmBooking}
        onDateChange={setTravelDate}
      />

      <MyBookingsDrawer
        isOpen={myBookingsOpen}
        bookings={bookings}
        onClose={() => setMyBookingsOpen(false)}
        onCancelBooking={handleCancelBooking}
      />
    </div>
  );
}
