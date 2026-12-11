import React from 'react';
import { sanitizeHref } from '../utils/urlSafety';

interface SyntheseLogoProps {
  variant?: 'monogram' | 'full' | 'badge' | 'wordmark' | 'hero3d';
  size?: number | string;
  className?: string;
  glowColor?: string;
  interactive?: boolean;
  studioName?: string;
  descriptor?: string;
  logoMode?: 'synthese_mark' | 'custom_image';
  customLogoUrl?: string;
}

export const SyntheseLogo: React.FC<SyntheseLogoProps> = ({
  variant = 'full',
  size,
  className = '',
  glowColor = '#FF5722',
  interactive = false,
  studioName = 'synthèse',
  descriptor = 'CG · AI · VIDEO PRODUCTION',
  logoMode = 'synthese_mark',
  customLogoUrl = ''
}) => {
  const [rotation, setRotation] = React.useState({ x: 0, y: 0 });

  const safeCustomLogo = customLogoUrl ? sanitizeHref(customLogoUrl, '') : '';
  const useCustomImg = logoMode === 'custom_image' && Boolean(safeCustomLogo);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 24;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -24;
    setRotation({ x: y, y: x });
  };

  const handleMouseLeave = () => {
    if (!interactive) return;
    setRotation({ x: 0, y: 0 });
  };

  const renderMarkSvg = (width = 100, height = 140, fill = 'currentColor', glow = false) => (
    <svg
      viewBox="0 0 200 280"
      width={width}
      height={height}
      className={`transition-all duration-300 ${glow ? 'drop-shadow-[0_0_18px_rgba(255,255,255,0.45)]' : ''}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <polygon
        points="58,20 102,20 138,58 94,58"
        fill={fill === 'gradient' ? '#FFFFFF' : fill}
      />
      <path
        d="M 100 160
           L 42 160
           C 54 126, 84 98, 120 98
           C 148 98, 172 114, 182 136
           C 182 86, 146 56, 100 56
           C 50 56, 18 94, 18 142
           C 18 152, 22 160, 100 160 Z"
        fill={fill === 'gradient' ? '#FFFFFF' : fill}
      />
      <path
        d="M 100 160
           L 158 160
           C 146 194, 116 222, 80 222
           C 52 222, 28 206, 18 184
           C 18 234, 54 264, 100 264
           C 150 264, 182 226, 182 178
           C 182 168, 178 160, 100 160 Z"
        fill={fill === 'gradient' ? '#FFFFFF' : fill}
      />
    </svg>
  );

  if (variant === 'badge') {
    return (
      <div
        className={`relative inline-flex items-center justify-center rounded-2xl bg-zinc-950 border border-white/15 p-2.5 shadow-2xl overflow-hidden group ${className}`}
        style={{ width: size || 56, height: size || 56 }}
      >
        <div
          className="absolute inset-0 opacity-40 group-hover:opacity-75 transition-opacity blur-md"
          style={{ background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)` }}
        />
        <div className="relative z-10 w-full h-full flex items-center justify-center text-white">
          {useCustomImg ? (
            <img src={safeCustomLogo} alt={studioName} className="w-full h-full object-contain" />
          ) : (
            renderMarkSvg(34, 40, '#FFFFFF', true)
          )}
        </div>
      </div>
    );
  }

  if (variant === 'monogram') {
    return (
      <div
        className={`inline-flex items-center justify-center text-white select-none ${className}`}
        style={{ width: size || 44, height: size || 52 }}
      >
        {useCustomImg ? (
          <img src={safeCustomLogo} alt={studioName} className="w-full h-full object-contain" />
        ) : (
          renderMarkSvg(typeof size === 'number' ? size : 44, typeof size === 'number' ? size * 1.18 : 52, '#FFFFFF')
        )}
      </div>
    );
  }

  if (variant === 'wordmark') {
    return (
      <div className={`inline-flex flex-col items-center select-none ${className}`}>
        <span className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white font-sans">
          {studioName}
        </span>
        <div className="flex flex-col items-center text-[10px] sm:text-xs font-mono-code font-bold tracking-[0.25em] text-zinc-400 uppercase mt-2 leading-tight">
          <span>{descriptor}</span>
        </div>
      </div>
    );
  }

  if (variant === 'hero3d') {
    return (
      <div
        id="hero-synthese-emblem"
        className={`relative flex items-center justify-center select-none transition-transform duration-300 ease-out cursor-pointer ${className}`}
        style={{
          width: size || 320,
          height: size || 320,
          transform: `perspective(900px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="absolute inset-0 rounded-full blur-[90px] opacity-70 pointer-events-none transition-all duration-700 animate-pulse"
          style={{
            background: `radial-gradient(circle, ${glowColor} 0%, rgba(255,122,0,0.4) 40%, rgba(0,0,0,0) 75%)`,
            transform: 'scale(1.35)'
          }}
        />
        <div className="absolute w-[240px] h-[240px] rounded-full bg-zinc-950/80 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.9)] backdrop-blur-2xl flex items-center justify-center">
          <div
            className="absolute inset-2 rounded-full border border-orange-500/30 animate-spin"
            style={{ animationDuration: '30s' }}
          />
          <div className="relative z-20 flex flex-col items-center justify-center drop-shadow-[0_20px_35px_rgba(0,0,0,0.95)]">
            {useCustomImg ? (
              <img src={safeCustomLogo} alt={studioName} className="w-32 h-32 object-contain" />
            ) : (
              renderMarkSvg(130, 150, 'gradient', true)
            )}
          </div>
        </div>
        <div className="absolute top-16 right-16 w-2.5 h-2.5 rounded-full bg-white blur-[0.5px] animate-ping opacity-75" />
      </div>
    );
  }

  // Variant: Full Horizontal Lockup
  const descriptorLines = descriptor.includes('PRODUCTION') && descriptor.startsWith('CG')
    ? ['CG · AI · VIDEO', 'PRODUCTION']
    : [descriptor];

  return (
    <div className={`inline-flex items-center gap-3.5 select-none ${className}`}>
      <div className="flex-shrink-0 flex items-center justify-center">
        {useCustomImg ? (
          <img
            src={safeCustomLogo}
            alt={studioName}
            className="w-9 h-10 object-contain rounded-lg"
          />
        ) : (
          renderMarkSvg(34, 42, '#FFFFFF', true)
        )}
      </div>

      <div className="flex flex-col justify-center">
        <span className="text-xl sm:text-2xl font-bold tracking-tight text-white font-sans leading-none">
          {studioName}
        </span>
        <div className="flex flex-col text-[8.5px] sm:text-[9.5px] font-mono-code font-bold tracking-[0.22em] text-zinc-300 uppercase mt-1 leading-[1.25]">
          {descriptorLines.map((line, i) => (
            <span key={i} className={i === 1 ? 'tracking-[0.28em] text-zinc-400' : ''}>
              {line}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
