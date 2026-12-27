import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { FLEET_BUSES, GALLERY_ITEMS } from '../data/fleet';
import { BusCategory, GalleryItem } from '../types/travel';
import { formatINR } from '../utils/whatsapp';
import { SmartImage } from './SmartImage';

interface FleetGallerySectionProps {
  onSelectBus: (busId: string) => void;
}

const FLEET_FILTERS: Array<{ id: BusCategory | 'all'; label: string }> = [
  { id: 'all', label: 'All Buses' },
  { id: 'ac-luxury', label: 'AC Luxury' },
  { id: 'corporate-ac', label: 'Corporate & Staff' },
  { id: 'non-ac-group', label: 'Non-AC Group' },
];

const GALLERY_FILTERS: Array<GalleryItem['category'] | 'All'> = [
  'All',
  'Luxury AC',
  'Corporate',
  'Group & Highway',
];

export const FleetGallerySection: React.FC<FleetGallerySectionProps> = ({
  onSelectBus,
}) => {
  const [fleetFilter, setFleetFilter] = useState<BusCategory | 'all'>('all');
  const [galleryFilter, setGalleryFilter] = useState<GalleryItem['category'] | 'All'>('All');
  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  const visibleBuses =
    fleetFilter === 'all'
      ? FLEET_BUSES
      : FLEET_BUSES.filter((b) => b.category === fleetFilter);

  const visiblePhotos =
    galleryFilter === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((p) => p.category === galleryFilter);

  useEffect(() => {
    if (activePhotoIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePhotoIndex(null);
      if (e.key === 'ArrowRight') {
        setActivePhotoIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setActivePhotoIndex((prev) =>
          prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activePhotoIndex, visiblePhotos.length]);

  const activePhoto = activePhotoIndex !== null ? visiblePhotos[activePhotoIndex] : null;

  return (
    <>
      {/* Dark Studio Fleet Showcase */}
      <section id="fleet" className="py-16 lg:py-24 bus-stage-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Our active fleet
              </h2>
              <p className="mt-2 text-base text-slate-300 max-w-xl">
                Clean, inspected Tata, Eicher, and Ashok Leyland coaches operating daily across
                Mumbai, Navi Mumbai, Thane, and Maharashtra highways.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-white/10 rounded-lg w-fit">
              {FLEET_FILTERS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFleetFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    fleetFilter === tab.id
                      ? 'bg-[#F59E0B] text-[#0B1F3A]'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleBuses.map((bus) => (
              <article
                key={bus.id}
                className="bg-white/[0.06] border border-white/12 rounded-2xl overflow-hidden flex flex-col hover:bg-white/[0.09] transition-colors"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#0B1F3A]">
                  <SmartImage
                    src={bus.heroImage}
                    alt={`Shubham Travels ${bus.name} (${bus.registration}), ${bus.totalSeats}-seater ${bus.isAC ? 'AC' : 'Non-AC'} — ${bus.tagline}`}
                    width={800}
                    height={600}
                    className="w-full h-full object-cover object-center"
                    fallbackTitle={bus.name}
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071529]/90 via-[#071529]/35 to-transparent px-4 pt-10 pb-3 flex items-end justify-between">
                    <span className="font-mono text-xs font-semibold text-[#FBBF24] tabular-nums">
                      {bus.registration}
                    </span>
                    <span className="text-xs font-medium text-white/90 tabular-nums">
                      {bus.totalSeats} seats
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-slate-300">
                    {bus.chassis} · {bus.isAC ? 'Air-Conditioned' : 'Non-AC'}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">
                    {bus.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                    {bus.tagline}
                  </p>

                  <div className="mt-auto pt-5 flex items-center justify-between gap-4 border-t border-white/10">
                    <div>
                      <p className="text-[11px] text-slate-400">Daily charter</p>
                      <p className="font-mono text-base font-bold text-white tabular-nums">
                        {formatINR(bus.charterRatePerDay)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectBus(bus.id)}
                      className="px-4 py-2 text-xs font-semibold text-[#0B1F3A] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Book / Seats
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Clean Coach Photo Gallery */}
      <section id="gallery" className="py-16 lg:py-24 bg-[#F6F8FB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
                Coach gallery
              </h2>
              <p className="mt-2 text-base text-slate-600 max-w-xl">
                Explore every Shubham Travels coach photographed across highway, corporate, and
                twilight expressway settings. Click any photo to enlarge.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/75 rounded-lg w-fit">
              {GALLERY_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setGalleryFilter(cat);
                    setActivePhotoIndex(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    galleryFilter === cat
                      ? 'bg-[#0B1F3A] text-white'
                      : 'text-slate-700 hover:text-[#0B1F3A]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visiblePhotos.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePhotoIndex(idx)}
                className="group text-left bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-[#0B1F3A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F59E0B]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#0B1F3A]">
                  <SmartImage
                    src={item.image}
                    alt={item.caption}
                    width={800}
                    height={500}
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={item.registration}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/85 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                  <span className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-[#0B1F3A]/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Expand className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="font-mono text-[11px] font-semibold text-[#FBBF24] tabular-nums">
                      {item.registration} · {item.category}
                    </p>
                    <p className="text-sm font-semibold text-white truncate">
                      {item.title}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {activePhoto && activePhotoIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-[#071529]/92 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePhotoIndex(null);
          }}
        >
          <button
            type="button"
            onClick={() => setActivePhotoIndex(null)}
            aria-label="Close photo preview"
            className="absolute top-4 right-4 w-11 h-11 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {visiblePhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActivePhotoIndex(
                    (activePhotoIndex - 1 + visiblePhotos.length) % visiblePhotos.length
                  )
                }
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActivePhotoIndex((activePhotoIndex + 1) % visiblePhotos.length)
                }
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-5xl w-full flex flex-col items-center">
            <div className="w-full max-h-[75vh] flex items-center justify-center rounded-2xl overflow-hidden bg-[#0B1F3A] border border-white/15">
              <img
                src={activePhoto.image}
                alt={activePhoto.caption}
                width={1280}
                height={720}
                referrerPolicy="no-referrer"
                className="max-h-[74vh] w-auto max-w-full object-contain"
              />
            </div>
            <div className="mt-4 w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
              <div>
                <p className="font-mono text-xs text-[#FBBF24] tabular-nums">
                  {activePhoto.registration} · {activePhoto.category} · {activePhotoIndex + 1} /{' '}
                  {visiblePhotos.length}
                </p>
                <h3 className="font-display text-lg font-bold">{activePhoto.title}</h3>
                <p className="text-sm text-slate-300">{activePhoto.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const targetBus = activePhoto.busId;
                  setActivePhotoIndex(null);
                  onSelectBus(targetBus);
                }}
                className="px-5 py-2.5 text-sm font-semibold text-[#0B1F3A] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
              >
                Book This Bus
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
