import React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { BUSINESS_CONTACT } from '../data/fleet';
import { buildQuickWhatsAppUrl } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex">
              <BrandLogo size="lg" theme="dark" />
            </a>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-sm">
              Online bus ticket booking, corporate staff transport, infrastructure workforce
              shuttles, and wedding AC coach charters across Mumbai, Navi Mumbai, Pune, Shirdi,
              and Maharashtra.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold text-white mb-4">Quick links</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#routes" className="hover:text-[#F59E0B] transition-colors">
                  Bus Routes &amp; Live Seats
                </a>
              </li>
              <li>
                <a href="#cars" className="hover:text-[#F59E0B] transition-colors">
                  Car &amp; SUV Rentals
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#F59E0B] transition-colors">
                  Charter Bus Services
                </a>
              </li>
              <li>
                <a href="#fleet" className="hover:text-[#F59E0B] transition-colors">
                  Shubham Bus Fleet
                </a>
              </li>
              <li>
                <a href="#blog" className="hover:text-[#F59E0B] transition-colors">
                  Maharashtra Travel Blog
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#F59E0B] transition-colors">
                  Contact Booking Desk
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="text-sm font-semibold text-white mb-4">Direct booking desk</h2>
            <p className="text-sm text-slate-300 mb-1">
              Contact: <span className="font-semibold text-white">{BUSINESS_CONTACT.ownerName}</span>
            </p>
            <p className="text-xs text-slate-400 mb-4">{BUSINESS_CONTACT.operatingHours}</p>

            <div className="flex flex-wrap gap-3">
              <a
                href={`tel:+${BUSINESS_CONTACT.whatsappNumber}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/15 rounded-lg transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                {BUSINESS_CONTACT.phoneDisplay}
              </a>

              <a
                href={buildQuickWhatsAppUrl('General booking & fare inquiry')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Shubham Travels. All rights reserved.</p>
          <p>{BUSINESS_CONTACT.region}</p>
        </div>
      </div>
    </footer>
  );
};
