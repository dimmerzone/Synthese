import React from 'react';
import { LucideIcon } from 'lucide-react';
import { sanitizeHref } from '../utils/urlSafety';

interface LiquidGlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'light';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon | React.ReactNode;
  iconPosition?: 'left' | 'right';
  showIndicator?: boolean;
  className?: string;
  glowColor?: string;
  href?: string;
}

export const LiquidGlassButton: React.FC<LiquidGlassButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'right',
  showIndicator = false,
  className = '',
  glowColor = '#ff6600',
  href,
  ...props
}) => {
  const sizeClasses = {
    sm: 'px-3.5 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-xs sm:text-sm',
    lg: 'px-7 py-3.5 text-sm sm:text-base'
  };

  const isPrimary = variant === 'primary';
  const isOutline = variant === 'outline';
  const isLight = variant === 'light';

  const baseClassName = `group relative rounded-xl sm:rounded-2xl overflow-hidden font-semibold tracking-tight transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2.5 select-none ${sizeClasses[size]} ${className}`;

  const inlineStyle: React.CSSProperties = isPrimary
    ? {
        background: 'linear-gradient(180deg, rgba(32, 32, 38, 0.94) 0%, rgba(14, 14, 18, 0.98) 100%)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        boxShadow: '0 12px 32px -4px rgba(0, 0, 0, 0.6), inset 0 1px 1px 0 rgba(255, 255, 255, 0.25)'
      }
    : isLight
    ? {
        background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.86) 0%, rgba(235, 235, 240, 0.76) 100%)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(10, 10, 14, 0.14)',
        boxShadow: '0 10px 26px -6px rgba(0, 0, 0, 0.12), inset 0 1px 1px 0 rgba(255, 255, 255, 0.95)'
      }
    : isOutline
    ? {
        background: 'rgba(20, 20, 24, 0.6)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 8px 24px -4px rgba(0, 0, 0, 0.4), inset 0 1px 1px 0 rgba(255, 255, 255, 0.15)'
      }
    : {
        background: 'rgba(255, 255, 255, 0.06)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.12)'
      };

  const innerContent = (
    <>
      <div
        className={`absolute inset-x-3 top-0 h-[1px] bg-gradient-to-r from-transparent ${
          isLight ? 'via-white/95' : 'via-white/45'
        } to-transparent opacity-90 pointer-events-none`}
      />

      <div
        className={`absolute inset-x-3 -bottom-[1px] h-[1.5px] transition-all duration-300 ${
          isLight ? 'opacity-0 group-hover:opacity-65' : 'opacity-45 group-hover:opacity-85'
        }`}
        style={{
          background: `linear-gradient(90deg, transparent, ${glowColor}, transparent)`,
          boxShadow: `0 0 8px ${glowColor}`
        }}
      />

      <div
        className={`absolute -bottom-2 inset-x-3 h-4 blur-xs pointer-events-none transition-all duration-300 ${
          isLight ? 'opacity-0 group-hover:opacity-15' : 'opacity-10 group-hover:opacity-30'
        }`}
        style={{ background: glowColor }}
      />

      <div
        className={`relative z-10 flex items-center gap-2.5 transition-colors ${
          isLight ? 'text-[#0A0A0A] group-hover:text-black' : 'text-white group-hover:text-amber-100'
        }`}
      >
        {showIndicator && (
          <div
            className="w-4 h-4 sm:w-5 sm:h-5 rounded-lg flex items-center justify-center relative overflow-hidden transition-colors"
            style={{
              backgroundColor: `${glowColor}26`,
              border: `1px solid ${glowColor}55`
            }}
          >
            <div
              className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
              style={{
                backgroundColor: glowColor,
                boxShadow: `0 0 8px ${glowColor}`
              }}
            />
          </div>
        )}

        {icon && iconPosition === 'left' && (
          <span
            className={`${
              isLight ? 'text-[#0A0A0A]' : 'text-zinc-400 group-hover:text-orange-400'
            } transition-colors flex items-center`}
          >
            {React.isValidElement(icon)
              ? icon
              : React.createElement(icon as React.ElementType, { className: 'w-4 h-4' })}
          </span>
        )}

        <span className="inline-flex items-center gap-2.5">{children}</span>

        {icon && iconPosition === 'right' && (
          <span
            className={`${
              isLight ? 'text-[#0A0A0A]/60 group-hover:text-[#0A0A0A]' : 'text-zinc-400 group-hover:text-orange-400'
            } group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200 flex items-center`}
          >
            {React.isValidElement(icon)
              ? icon
              : React.createElement(icon as React.ElementType, { className: 'w-4 h-4' })}
          </span>
        )}
      </div>
    </>
  );

  if (href) {
    const safeHref = sanitizeHref(href, '#');
    const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
    return (
      <a
        id={props.id}
        href={safeHref}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className={baseClassName}
        style={inlineStyle}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button className={baseClassName} style={inlineStyle} {...props}>
      {innerContent}
    </button>
  );
};
