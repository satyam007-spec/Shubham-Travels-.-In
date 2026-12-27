import React, { useState } from 'react';
import { Bus } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
  width?: number;
  height?: number;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'Shubham Travels',
  priority = false,
  width,
  height,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1F3A] to-[#1E3A5F] text-white/80 p-6 text-center">
        <Bus className="w-10 h-10 mb-2 text-[#F59E0B]" aria-hidden="true" />
        <p className="text-sm font-medium text-white">{fallbackTitle}</p>
        <p className="text-xs text-white/60 mt-1">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
    />
  );
};
