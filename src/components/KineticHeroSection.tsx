import React, { useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import {
  ButtonConfig,
  Locale,
  SiteBrandingConfig,
  SiteButtonsConfig,
  SiteHeroConfig,
  ThemePalette
} from '../types';
import { LiquidGlassButton } from './LiquidGlassButton';
import { DEFAULT_HERO_IMAGE } from '../data/defaultAssets';
import { sanitizeHref } from '../utils/urlSafety';

interface KineticHeroProps {
  locale: Locale;
  hero: SiteHeroConfig;
  branding: SiteBrandingConfig;
  buttons: SiteButtonsConfig;
  activeTheme: ThemePalette;
  onTriggerButtonAction: (btn: ButtonConfig) => void;
}

export const KineticHeroSection: React.FC<KineticHeroProps> = ({
  locale,
  hero,
  branding,
  buttons,
  activeTheme,
  onTriggerButtonAction
}) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const heroImgSrc = (hero.imageUrl ? sanitizeHref(hero.imageUrl, '') : '') || DEFAULT_HERO_IMAGE;
  const rawHeadline = locale === 'ru' ? hero.headlineRu : hero.headlineEn;
  const headlineLines = rawHeadline.split('\n');
  const subtitle = locale === 'ru' ? hero.subtitleRu : hero.subtitleEn;

  const primaryBtn = buttons.heroPrimary;
  const showreelBtn = buttons.heroShowreel;
  const primaryHref =
    primaryBtn.action === 'external_url' && primaryBtn.target ? sanitizeHref(primaryBtn.target) : undefined;
  const showreelHref =
    showreelBtn.action === 'external_url' && showreelBtn.target ? sanitizeHref(showreelBtn.target) : undefined;

  return (
    <section
      id="hero"
      className="relative w-full min-h-[90vh] lg:min-h-[94vh] bg-gradient-to-b from-[#F5F5F7] via-[#EDEDF1] to-[#E3E3E8] text-[#0A0A0A] flex flex-col justify-between px-4 sm:px-8 lg:px-16 pt-8 sm:pt-14 pb-0 select-none rounded-b-[32px] sm:rounded-b-[48px] md:rounded-b-[60px] shadow-[0_20px_50px_rgba(0,0,0,0.4)] border-b border-white/40 z-20"
    >
      {/* Background Atmosphere & Visual Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-b-[32px] sm:rounded-b-[48px] md:rounded-b-[60px]">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] sm:w-[1000px] h-[500px] rounded-full blur-[140px]"
          style={{ backgroundColor: `${activeTheme.primary}14` }}
        />

        <div className="absolute inset-0 flex items-end justify-center">
          <div
            className="relative w-full h-full flex items-end justify-center transition-transform duration-700 ease-out"
            style={{
              transform: `translate(${mousePos.x * -16}px, ${mousePos.y * -12}px)`
            }}
          >
            <div
              className="relative w-full h-full flex items-end justify-center"
              style={{
                maskImage:
                  'linear-gradient(to bottom, transparent 0%, transparent 18%, rgba(0,0,0,0.3) 32%, rgba(0,0,0,0.85) 50%, black 75%, black 90%, transparent 100%), radial-gradient(ellipse 90% 80% at 50% 65%, black 65%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 0%, transparent 18%, rgba(0,0,0,0.3) 32%, rgba(0,0,0,0.85) 50%, black 75%, black 90%, transparent 100%), radial-gradient(ellipse 90% 80% at 50% 65%, black 65%, transparent 100%)',
                maskComposite: 'intersect',
                WebkitMaskComposite: 'destination-in'
              }}
            >
              <img
                src={heroImgSrc}
                alt={branding.studioName}
                referrerPolicy="no-referrer"
                style={{ opacity: hero.imageOpacity ?? 0.95 }}
                className="w-full h-full object-cover sm:object-contain object-bottom mix-blend-multiply filter contrast-[1.12] brightness-[1.02] scale-110 sm:scale-115 lg:scale-120 translate-y-2 sm:translate-y-4"
              />

              <div
                className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-3/4 max-w-3xl h-44 blur-3xl mix-blend-screen pointer-events-none"
                style={{
                  background: `linear-gradient(90deg, ${activeTheme.primary}40, ${activeTheme.accent}33, transparent)`
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Foreground Content */}
      <div
        onMouseMove={handleMouseMove}
        className="relative z-30 max-w-7xl w-full mx-auto flex flex-col items-start pt-4 sm:pt-8"
      >
        <div className="flex flex-col items-start space-y-5 w-full max-w-2xl">
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight text-[#0A0A0A] leading-[1.08]">
            {headlineLines.map((line, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <br className="hidden sm:inline" />}
                {idx > 0 ? ` ${line}` : line}
              </React.Fragment>
            ))}
          </h1>

          <p className="text-base sm:text-lg lg:text-xl text-[#0A0A0A]/80 font-sans leading-relaxed pt-1 max-w-xl font-normal">
            {subtitle}
          </p>

          {(primaryBtn.enabled || showreelBtn.enabled) && (
            <div className="pt-3 w-full sm:w-auto flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-3.5">
              {primaryBtn.enabled && (
                <LiquidGlassButton
                  id="hero-begin-now-btn"
                  href={primaryHref}
                  onClick={primaryHref ? undefined : () => onTriggerButtonAction(primaryBtn)}
                  size="md"
                  glowColor={activeTheme.primary}
                  icon={ArrowUpRight}
                  iconPosition="right"
                  showIndicator
                  className="w-full sm:w-auto h-[48px] px-5 sm:px-6 !py-0 text-sm"
                >
                  <span>{locale === 'ru' ? primaryBtn.labelRu : primaryBtn.labelEn}</span>
                </LiquidGlassButton>
              )}

              {showreelBtn.enabled && (
                <LiquidGlassButton
                  id="hero-watch-reel-btn"
                  type="button"
                  variant="light"
                  href={showreelHref}
                  onClick={showreelHref ? undefined : () => onTriggerButtonAction(showreelBtn)}
                  size="md"
                  glowColor={activeTheme.primary}
                  className="w-full sm:w-auto h-[48px] px-5 sm:px-6 !py-0 text-sm"
                  icon={
                    <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-lg bg-[#0A0A0A] text-white flex items-center justify-center transition-transform duration-300 group-hover:scale-105 shadow-sm">
                      <Play className="w-2.5 h-2.5 fill-current translate-x-[0.5px] text-white" />
                    </span>
                  }
                  iconPosition="left"
                >
                  <span>{locale === 'ru' ? showreelBtn.labelRu : showreelBtn.labelEn}</span>
                  {showreelBtn.badgeText && (
                    <span className="text-[10px] leading-none font-mono-code px-1.5 py-1 rounded-md bg-black/[0.07] border border-black/[0.08] text-[#0A0A0A]/70 uppercase tracking-wider font-semibold">
                      {showreelBtn.badgeText}
                    </span>
                  )}
                </LiquidGlassButton>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Giant Semi-Transparent Wordmark */}
      <div className="relative z-30 w-full text-center translate-y-[22%] sm:translate-y-[24%] pointer-events-none select-none overflow-visible">
        <h2
          className="text-[17vw] sm:text-[18vw] leading-[1.0] font-black tracking-[-0.04em] text-white/40 select-none font-display whitespace-nowrap drop-shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
          style={{ textRendering: 'optimizeLegibility' }}
        >
          {hero.watermarkText || branding.studioName}
        </h2>
      </div>
    </section>
  );
};
