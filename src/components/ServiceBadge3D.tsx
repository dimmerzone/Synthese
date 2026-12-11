import React from 'react';

interface ServiceBadge3DProps {
  type: 'google_ads' | 'facebook_ads' | 'tiktok_ads' | 'video_production' | 'ai_cinema' | 'vfx_houdini';
  glowColor?: string;
  className?: string;
}

export const ServiceBadge3D: React.FC<ServiceBadge3DProps> = ({
  type,
  glowColor = '#FF5722',
  className = ''
}) => {
  return (
    <div
      className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl flex items-center justify-center overflow-hidden border border-white/10 transition-transform duration-300 group-hover:scale-105 ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 30%, ${glowColor}55 0%, rgba(26, 16, 12, 0.9) 60%, #08080a 100%)`
      }}
    >
      {/* Ambient Inner Ember Rim */}
      <div
        className="absolute inset-0 opacity-40 blur-lg pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 50%, ${glowColor}, transparent 70%)` }}
      />

      <svg viewBox="0 0 100 100" className="w-16 h-16 relative z-10 filter drop-shadow-[0_10px_15px_rgba(0,0,0,0.8)]">
        <defs>
          <linearGradient id={`grad3d-${type}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2c2d30" />
            <stop offset="50%" stopColor="#121316" />
            <stop offset="100%" stopColor="#050507" />
          </linearGradient>

          <linearGradient id={`highlight-${type}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
            <stop offset="60%" stopColor={glowColor} stopOpacity="0.7" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.2" />
          </linearGradient>
        </defs>

        {type === 'google_ads' && (
          <g>
            {/* 3D Glossy G shape */}
            <path
              d="M50 18 A32 32 0 1 0 78 62 L60 62 A16 16 0 1 1 50 34 A15 15 0 0 1 64 42 L78 28 A31 31 0 0 0 50 18 Z"
              fill={`url(#grad3d-${type})`}
              stroke={`url(#highlight-${type})`}
              strokeWidth="2.5"
            />
            {/* 3D Extrusion illusion */}
            <path
              d="M50 18 C32 18 18 32 18 50 C18 68 32 82 50 82 C65 82 78 71 80 56 L62 56 C60 65 52 70 44 68"
              fill="none"
              stroke={glowColor}
              strokeWidth="2"
              opacity="0.8"
            />
          </g>
        )}

        {type === 'facebook_ads' && (
          <g>
            {/* 3D Glossy 'f' shape */}
            <path
              d="M58 20 C48 20 42 26 42 38 L42 46 L30 46 L30 58 L42 58 L42 84 L56 84 L56 58 L68 58 L70 46 L56 46 L56 38 C56 34 58 32 64 32 L70 32 L70 20 Z"
              fill={`url(#grad3d-${type})`}
              stroke={`url(#highlight-${type})`}
              strokeWidth="2"
            />
            <path
              d="M42 46 L30 46 L30 50 L42 50 Z"
              fill={glowColor}
              opacity="0.6"
            />
          </g>
        )}

        {type === 'tiktok_ads' && (
          <g>
            {/* 3D TikTok Note */}
            <path
              d="M52 20 L52 60 C52 68 45 75 37 75 C29 75 22 68 22 60 C22 52 29 45 37 45 L37 57 C35 57 33 58 33 60 C33 62 35 64 37 64 C39 64 41 62 41 60 L41 20 L52 20 Z"
              fill={`url(#grad3d-${type})`}
              stroke={`url(#highlight-${type})`}
              strokeWidth="2"
            />
            <path
              d="M52 32 C58 38 66 41 74 41 L74 30 C68 30 63 26 59 20 L52 20 Z"
              fill={`url(#grad3d-${type})`}
              stroke={glowColor}
              strokeWidth="2"
            />
          </g>
        )}

        {type === 'video_production' && (
          <g>
            {/* 3D Cine Camera */}
            <rect x="22" y="34" width="42" height="36" rx="6" fill={`url(#grad3d-${type})`} stroke={`url(#highlight-${type})`} strokeWidth="2.5" />
            <polygon points="64,44 82,32 82,68 64,56" fill={`url(#grad3d-${type})`} stroke={`url(#highlight-${type})`} strokeWidth="2" />
            <circle cx="43" cy="52" r="10" fill="none" stroke={glowColor} strokeWidth="3" />
            <circle cx="43" cy="52" r="4" fill="#ffffff" opacity="0.9" />
            <circle cx="34" cy="26" r="6" fill={`url(#grad3d-${type})`} stroke={glowColor} strokeWidth="1.5" />
            <circle cx="48" cy="26" r="6" fill={`url(#grad3d-${type})`} stroke={glowColor} strokeWidth="1.5" />
          </g>
        )}

        {type === 'ai_cinema' && (
          <g>
            {/* 3D Neural Crystal / Eye */}
            <path
              d="M20 50 Q 50 20 80 50 Q 50 80 20 50 Z"
              fill={`url(#grad3d-${type})`}
              stroke={`url(#highlight-${type})`}
              strokeWidth="2"
            />
            <circle cx="50" cy="50" r="14" fill={`url(#grad3d-${type})`} stroke={glowColor} strokeWidth="2.5" />
            <circle cx="50" cy="50" r="6" fill="#fff" opacity="0.9" />
            <line x1="50" y1="20" x2="50" y2="36" stroke={glowColor} strokeWidth="2" />
            <line x1="50" y1="64" x2="50" y2="80" stroke={glowColor} strokeWidth="2" />
          </g>
        )}

        {type === 'vfx_houdini' && (
          <g>
            {/* 3D Polyhedral Houdini Prism */}
            <polygon points="50,16 80,36 80,68 50,86 20,68 20,36" fill={`url(#grad3d-${type})`} stroke={`url(#highlight-${type})`} strokeWidth="2" />
            <line x1="50" y1="16" x2="50" y2="86" stroke={glowColor} strokeWidth="1.5" opacity="0.8" />
            <line x1="20" y1="36" x2="80" y2="68" stroke={glowColor} strokeWidth="1.5" opacity="0.8" />
            <line x1="20" y1="68" x2="80" y2="36" stroke={glowColor} strokeWidth="1.5" opacity="0.8" />
            <circle cx="50" cy="50" r="5" fill="#fff" />
          </g>
        )}
      </svg>
    </div>
  );
};
