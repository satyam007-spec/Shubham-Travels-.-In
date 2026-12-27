import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { SERVICE_SHOWCASES } from '../data/fleet';
import { buildQuickWhatsAppUrl } from '../utils/whatsapp';
import { SmartImage } from './SmartImage';

interface ServicesPosterSectionProps {
  onCharterBus: (busId: string) => void;
}

export const ServicesPosterSection: React.FC<ServicesPosterSectionProps> = ({
  onCharterBus,
}) => {
  return (
    <section id="services" className="py-16 lg:py-24 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
            Dedicated transport solutions for every requirement
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Beyond daily seat bookings, Shubham Travels provides full-coach contracts for
            infrastructure projects, corporate offices, weddings, and family pilgrimages.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {SERVICE_SHOWCASES.map((service) => (
            <article
              key={service.id}
              className="flex flex-col bg-[#F6F8FB] border border-slate-200 rounded-2xl overflow-hidden hover:border-slate-300 transition-colors"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B1F3A]">
                <SmartImage
                  src={service.image}
                  alt={`Shubham Travels ${service.title} using ${service.subtitle}`}
                  width={800}
                  height={600}
                  className="w-full h-full object-cover object-center"
                  fallbackTitle={service.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071529]/75 via-transparent to-transparent" />
                <p className="absolute bottom-3 left-4 font-mono text-xs font-medium text-[#FBBF24]">
                  {service.index}. {service.subtitle}
                </p>
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {service.description}
                </p>

                <ul className="mt-4 pt-4 border-t border-slate-200 space-y-1.5 text-xs font-medium text-slate-700">
                  {service.highlights.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] shrink-0" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onCharterBus(service.busId)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#132C4E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Request Charter
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={buildQuickWhatsAppUrl(service.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp about ${service.title}`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-300 bg-white text-[#16A34A] hover:border-[#16A34A] transition-colors shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
