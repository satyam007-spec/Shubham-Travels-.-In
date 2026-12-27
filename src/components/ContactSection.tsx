import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { BUSINESS_CONTACT } from '../data/fleet';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

const INQUIRY_TYPES = [
  'Seat Ticket Booking',
  'Corporate Staff Contract',
  'Wedding / Family Charter',
  'Infrastructure Worker Transport',
  'Custom Outstation Tour',
];

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [inquiryType, setInquiryType] = useState(INQUIRY_TYPES[0]);
  const [travelDate, setTravelDate] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const digits = phone.replace(/\D/g, '');

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (digits.length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    const lines = [
      `*SHUBHAM TRAVELS — WEBSITE INQUIRY*`,
      ``,
      `*Inquiry Type:* ${inquiryType}`,
      `*Name:* ${cleanName}`,
      `*Mobile:* ${digits.slice(-10)}`,
    ];

    if (travelDate) {
      lines.push(`*Preferred Date:* ${travelDate}`);
    }

    if (message.trim()) {
      lines.push(`*Details:* ${message.trim()}`);
    }

    const url = buildWhatsAppUrl(lines.join('\n'));
    setSubmittedUrl(url);
  };

  return (
    <section id="contact" className="py-16 lg:py-24 bg-[#F6F8FB] border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Direct Business Details */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="mb-5">
                <BrandLogo size="lg" theme="light" />
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1F3A]">
                Get in touch with our booking desk
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Speak directly with {BUSINESS_CONTACT.ownerName} for instant seat confirmations,
                custom route planning, monthly corporate staff contracts, and wedding bus rates.
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-slate-200">
              <div className="flex items-start gap-3.5 pt-2">
                <span className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Phone &amp; WhatsApp</p>
                  <a
                    href={`tel:+${BUSINESS_CONTACT.whatsappNumber}`}
                    className="font-mono text-lg font-bold text-[#0B1F3A] hover:text-[#D97706] transition-colors tabular-nums"
                  >
                    {BUSINESS_CONTACT.phoneDisplay}
                  </a>
                  <p className="text-xs text-slate-500">Owner: {BUSINESS_CONTACT.ownerName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Email</p>
                  <a
                    href={`mailto:${BUSINESS_CONTACT.serviceEmail}`}
                    className="text-sm font-semibold text-[#0B1F3A] hover:text-[#D97706] transition-colors"
                  >
                    {BUSINESS_CONTACT.serviceEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Service hub</p>
                  <p className="text-sm font-medium text-[#0B1F3A]">
                    {BUSINESS_CONTACT.officeAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-lg bg-[#0B1F3A] text-[#F59E0B] flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-slate-500">Operating hours</p>
                  <p className="text-sm font-medium text-[#0B1F3A]">
                    {BUSINESS_CONTACT.operatingHours}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Inquiry Form with WhatsApp Redirect */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            {submittedUrl ? (
              <div className="py-8 text-center max-w-md mx-auto">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#0B1F3A]">
                  Message ready to send
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Tap below to open WhatsApp with your inquiry pre-filled directly to{' '}
                  {BUSINESS_CONTACT.ownerName} ({BUSINESS_CONTACT.phoneDisplay}).
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  <a
                    href={submittedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors"
                  >
                    <MessageCircle className="w-5 h-5" aria-hidden="true" />
                    Send Inquiry on WhatsApp
                    <ExternalLink className="w-4 h-4 opacity-80" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedUrl(null);
                      setName('');
                      setPhone('');
                      setTravelDate('');
                      setMessage('');
                    }}
                    className="text-sm font-medium text-slate-600 hover:text-[#0B1F3A] underline underline-offset-4 cursor-pointer"
                  >
                    Send another inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                    Send a message or request a quote
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Fill in your trip details and send them straight to our WhatsApp desk.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full name *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] bg-white focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                    />
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Mobile / WhatsApp number *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] bg-white tabular-nums focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-type" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Inquiry type
                    </label>
                    <select
                      id="contact-type"
                      value={inquiryType}
                      onChange={(e) => setInquiryType(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] bg-white focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                    >
                      {INQUIRY_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="contact-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Preferred travel date (optional)
                    </label>
                    <input
                      id="contact-date"
                      type="date"
                      value={travelDate}
                      onChange={(e) => setTravelDate(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] bg-white tabular-nums focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Route &amp; passenger details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Pickup area, destination, number of passengers or buses required..."
                    className="w-full px-3.5 py-3 rounded-lg border border-slate-300 text-sm text-[#0B1F3A] bg-white focus:border-[#0B1F3A] focus:outline-none focus:ring-2 focus:ring-[#F59E0B]/40 resize-y"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-xl transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  Continue to WhatsApp
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
