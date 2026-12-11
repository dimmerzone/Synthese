import React from 'react';

interface StudioEmblemProps {
  geometry?: 'torus' | 'prism' | 'sphere' | 'monolith' | 'vortex';
  finish?: 'obsidian' | 'chrome' | 'gold' | 'neon';
  size?: number;
  className?: string;
  glowColor?: string;
  interactive?: boolean;
}

export const StudioEmblem: React.FC<StudioEmblemProps> = ({
  geometry = 'torus',
  finish = 'obsidian',
  size = 280,
  className = '',
  glowColor = '#FF5722',
  interactive = false
}) => {
  const [rotation, setRotation] = React.useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 30;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -30;
    setRotation({ x: y, y: x });
  };

  const handleMouseLeave = () => {
    if (!interactive) return;
    setRotation({ x: 0, y: 0 });
  };

  // Color profiles based on finish
  const getGradients = () => {
    switch (finish) {
      case 'gold':
        return {
          gradStart: '#FFF3B0',
          gradMid: '#EAB308',
          gradEnd: '#78350F',
          rim: '#FDE047',
          innerGlow: 'rgba(234, 179, 8, 0.4)'
        };
      case 'chrome':
        return {
          gradStart: '#FFFFFF',
          gradMid: '#94A3B8',
          gradEnd: '#0F172A',
          rim: '#E2E8F0',
          innerGlow: 'rgba(148, 163, 184, 0.3)'
        };
      case 'neon':
        return {
          gradStart: '#F472B6',
          gradMid: '#9333EA',
          gradEnd: '#3B82F6',
          rim: '#C084FC',
          innerGlow: 'rgba(147, 51, 234, 0.5)'
        };
      case 'obsidian':
      default:
        return {
          gradStart: '#27272A',
          gradMid: '#121216',
          gradEnd: '#050507',
          rim: glowColor,
          innerGlow: glowColor
        };
    }
  };

  const grads = getGradients();

  return (
    <div
      id="studio-emblem-container"
      className={`relative flex items-center justify-center select-none transition-transform duration-300 ease-out ${className}`}
      style={{
        width: size,
        height: size,
        transform: `perspective(800px) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Background Radiance Glow */}
      <div
        className="absolute inset-0 rounded-full blur-3xl opacity-60 pointer-events-none transition-all duration-700"
        style={{
          background: `radial-gradient(circle, ${glowColor} 0%, rgba(0,0,0,0) 70%)`,
          transform: 'scale(1.2)'
        }}
      />

      {/* SVG 3D Geometry */}
      <svg
        viewBox="0 0 300 300"
        className="w-full h-full drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)] filter transition-all duration-500"
      >
        <defs>
          <radialGradient id="emblemCoreLight" cx="45%" cy="35%" r="65%">
            <stop offset="0%" stopColor={grads.gradStart} />
            <stop offset="55%" stopColor={grads.gradMid} />
            <stop offset="100%" stopColor={grads.gradEnd} />
          </radialGradient>

          <linearGradient id="emblemRimGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={grads.rim} stopOpacity="0.9" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.3" />
            <stop offset="100%" stopColor={grads.rim} stopOpacity="0.8" />
          </linearGradient>

          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {geometry === 'torus' && (
          <g className="animate-pulse" style={{ animationDuration: '6s' }}>
            {/* Outer Torus Curve */}
            <circle
              cx="150"
              cy="150"
              r="105"
              fill="none"
              stroke="url(#emblemCoreLight)"
              strokeWidth="56"
              strokeLinecap="round"
              strokeDasharray="500 80"
              transform="rotate(-40 150 150)"
            />
            {/* Intertwined Ribbon/Knot */}
            <path
              d="M95 110 C 130 50, 210 70, 210 150 C 210 220, 120 250, 85 180 C 60 130, 110 90, 170 95"
              fill="none"
              stroke="url(#emblemCoreLight)"
              strokeWidth="48"
              strokeLinecap="round"
            />
            {/* Gloss Highlight Rims */}
            <path
              d="M100 100 C 140 45, 200 65, 205 140"
              fill="none"
              stroke="url(#emblemRimGlow)"
              strokeWidth="4"
              strokeLinecap="round"
              filter="url(#glowFilter)"
            />
            <circle cx="150" cy="150" r="16" fill={grads.rim} opacity="0.8" filter="url(#glowFilter)" />
          </g>
        )}

        {geometry === 'sphere' && (
          <g>
            <circle cx="150" cy="150" r="100" fill="url(#emblemCoreLight)" stroke="url(#emblemRimGlow)" strokeWidth="3" />
            {/* Latitude Rings */}
            <ellipse cx="150" cy="150" rx="98" ry="40" fill="none" stroke="url(#emblemRimGlow)" strokeWidth="3" strokeDasharray="8 6" />
            <ellipse cx="150" cy="150" rx="98" ry="75" fill="none" stroke="url(#emblemRimGlow)" strokeWidth="2" opacity="0.6" />
            <line x1="150" y1="50" x2="150" y2="250" stroke="url(#emblemRimGlow)" strokeWidth="2" opacity="0.7" />
          </g>
        )}

        {geometry === 'prism' && (
          <g>
            <polygon points="150,45 240,215 60,215" fill="url(#emblemCoreLight)" stroke="url(#emblemRimGlow)" strokeWidth="4" />
            <line x1="150" y1="45" x2="150" y2="215" stroke="url(#emblemRimGlow)" strokeWidth="3" opacity="0.8" />
            <polygon points="150,110 195,195 105,195" fill="none" stroke="#fff" strokeWidth="2" opacity="0.6" filter="url(#glowFilter)" />
          </g>
        )}

        {geometry === 'monolith' && (
          <g>
            <path
              d="M100 60 L140 35 L200 60 L200 240 L160 265 L100 240 Z"
              fill="url(#emblemCoreLight)"
              stroke="url(#emblemRimGlow)"
              strokeWidth="4"
            />
            <line x1="140" y1="35" x2="140" y2="240" stroke="url(#emblemRimGlow)" strokeWidth="3" opacity="0.9" />
            <line x1="160" y1="60" x2="160" y2="265" stroke="#ffffff" strokeWidth="2" opacity="0.4" filter="url(#glowFilter)" />
          </g>
        )}

        {geometry === 'vortex' && (
          <g className="animate-spin" style={{ animationDuration: '24s' }}>
            <path
              d="M150 50 A100 100 0 0 1 250 150 A50 50 0 0 1 200 150 A50 50 0 0 0 150 100 Z"
              fill="url(#emblemCoreLight)"
              stroke="url(#emblemRimGlow)"
              strokeWidth="2"
            />
            <path
              d="M150 250 A100 100 0 0 1 50 150 A50 50 0 0 1 100 150 A50 50 0 0 0 150 200 Z"
              fill="url(#emblemCoreLight)"
              stroke="url(#emblemRimGlow)"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {/* Floating Center Core Specular Light */}
      <div
        className="absolute w-3 h-3 rounded-full blur-[1px] pointer-events-none animate-ping opacity-75"
        style={{ background: '#FFFFFF' }}
      />
    </div>
  );
};
