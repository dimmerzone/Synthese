import React, { useState, useRef, useCallback } from 'react';
import { Sliders } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
  glowColor?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeLabel = 'On-Set / Raw Plate',
  afterLabel = 'Final CG + AI Master',
  className = '',
  glowColor = '#FF5722'
}) => {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback(
    (clientX: number) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
      setSliderPos(percentage);
    },
    []
  );

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging && e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleMove(e.clientX);
    }
  };

  return (
    <div
      ref={containerRef}
      id="case-before-after-slider"
      className={`relative w-full h-[320px] sm:h-[420px] rounded-2xl overflow-hidden select-none cursor-ew-resize border border-white/10 ${className}`}
      onMouseDown={(e) => {
        setIsDragging(true);
        handleMove(e.clientX);
      }}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
      onMouseMove={handleMouseMove}
      onTouchStart={(e) => {
        setIsDragging(true);
        if (e.touches[0]) handleMove(e.touches[0].clientX);
      }}
      onTouchEnd={() => setIsDragging(false)}
      onTouchMove={handleTouchMove}
    >
      {/* Base "After" Image (Right / Underneath) */}
      <img
        src={afterImage}
        alt="After Master Render"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full text-xs font-mono-code bg-black/75 backdrop-blur-md border border-white/20 text-white flex items-center gap-1.5 shadow-lg">
        <span className="w-2 h-2 rounded-full" style={{ background: glowColor }} />
        {afterLabel}
      </div>

      {/* Clipped "Before" Image (Left) */}
      <div
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${sliderPos}%` }}
      >
        <img
          src={beforeImage}
          alt="Before Raw Plate"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center max-w-none"
          style={{ width: containerRef.current?.offsetWidth || '100%' }}
        />
        <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-mono-code bg-zinc-900/85 backdrop-blur-md border border-white/20 text-zinc-300 flex items-center gap-1.5 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-zinc-500" />
          {beforeLabel}
        </div>
      </div>

      {/* Divider Handle Line */}
      <div
        className="absolute inset-y-0 w-0.5 z-20 pointer-events-none transition-shadow"
        style={{
          left: `${sliderPos}%`,
          background: '#ffffff',
          boxShadow: `0 0 15px 2px ${glowColor}`
        }}
      >
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-zinc-950 border-2 border-white text-white flex items-center justify-center shadow-2xl transition-transform hover:scale-110 active:scale-95"
          style={{ borderColor: glowColor }}
        >
          <Sliders className="w-4 h-4 text-white" />
        </div>
      </div>

      {/* Subtle Hint Footer */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 px-3 py-0.5 rounded-full text-[11px] font-mono-code bg-black/60 backdrop-blur-sm text-zinc-400 border border-white/10 pointer-events-none">
        ⇄ Drag to compare CG VFX vs Raw plate
      </div>
    </div>
  );
};
