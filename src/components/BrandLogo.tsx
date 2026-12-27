import React from 'react';
import { BUSINESS_CONTACT } from '../data/fleet';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  theme?: 'dark' | 'light';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showWordmark = true,
  theme = 'dark',
}) => {
  const boxSize =
    size === 'sm' ? 'w-8 h-8 rounded-md p-0.5' : size === 'lg' ? 'w-12 h-12 rounded-xl p-1' : 'w-9 h-9 rounded-lg p-0.5';

  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg sm:text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        className={`${boxSize} bg-white inline-flex items-center justify-center shrink-0 overflow-hidden shadow-sm ring-1 ${
          theme === 'dark' ? 'ring-white/30' : 'ring-slate-200'
        }`}
      >
        <img
          src={BUSINESS_CONTACT.logoPath}
          alt="Shubham Travels logo"
          width={48}
          height={48}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      </span>
      {showWordmark && (
        <span
          className={`font-display ${textSize} font-extrabold tracking-tight ${
            theme === 'dark' ? 'text-white' : 'text-[#0B1F3A]'
          }`}
        >
          Shubham Travels
        </span>
      )}
    </span>
  );
};
