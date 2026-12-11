import React from 'react';

interface ChapterMarkerProps {
  number: string;
  title: string;
  theme?: 'light' | 'dark'; // 'light' means light text for dark background, 'dark' means dark text for light background
  className?: string;
}

export const ChapterMarker: React.FC<ChapterMarkerProps> = ({
  number,
  title,
  theme = 'light',
  className = ''
}) => {
  const isDarkSurface = theme === 'light';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <div className="flex items-center gap-2 font-mono-code text-xs tracking-wider">
        <span className="text-[#FF5A00] font-bold">{number}</span>
        <span className={isDarkSurface ? 'text-[#A5A5A2]' : 'text-[#6F6F6B]'}>/</span>
        <span
          className={`font-semibold uppercase tracking-widest ${
            isDarkSurface ? 'text-[#F5F5F2]' : 'text-[#0A0A0A]'
          }`}
        >
          {title}
        </span>
      </div>
      <div
        className={`h-[1px] w-12 sm:w-16 ${
          isDarkSurface ? 'bg-white/20' : 'bg-[#0A0A0A]/20'
        }`}
      />
    </div>
  );
};
