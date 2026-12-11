import React from 'react';
import { Locale, SiteStudioConfig, ThemePalette } from '../types';
import { ChapterMarker } from './ChapterMarker';

interface StudioManifestoProps {
  locale: Locale;
  studio: SiteStudioConfig;
  activeTheme: ThemePalette;
}

export const StudioManifestoSection: React.FC<StudioManifestoProps> = ({
  locale,
  studio,
  activeTheme
}) => {
  const line1 = locale === 'ru' ? studio.headlineLine1Ru : studio.headlineLine1En;
  const line2Prefix = locale === 'ru' ? studio.headlineLine2PrefixRu : studio.headlineLine2PrefixEn;
  const accent1 = locale === 'ru' ? studio.headlineAccent1Ru : studio.headlineAccent1En;
  const accent2 = locale === 'ru' ? studio.headlineAccent2Ru : studio.headlineAccent2En;
  const description = locale === 'ru' ? studio.descriptionRu : studio.descriptionEn;
  const industriesLabel = locale === 'ru' ? studio.industriesLabelRu : studio.industriesLabelEn;

  return (
    <section
      id="studio"
      className="relative bg-[#000000] text-white pt-16 sm:pt-24 lg:pt-30 pb-20 sm:pb-28 lg:pb-32 px-5 sm:px-8 lg:px-16 overflow-hidden scroll-mt-20"
    >
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] blur-[150px] rounded-full pointer-events-none opacity-15"
        style={{ backgroundColor: activeTheme.primary }}
      />

      <div className="max-w-4xl w-full mx-auto relative z-10 text-center">
        <div className="flex justify-center mb-8 sm:mb-10">
          <ChapterMarker number="01" title={studio.markerTitle || 'STUDIO'} theme="light" />
        </div>

        <h2 className="font-display font-bold text-3xl sm:text-5xl md:text-6xl lg:text-[64px] tracking-tight leading-[1.12] mb-6 sm:mb-8 text-white">
          <span className="block">{line1}</span>
          <span className="block">
            {line2Prefix}{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: `linear-gradient(90deg, ${activeTheme.accent}, ${activeTheme.primary})`
              }}
            >
              {accent1}
            </span>
          </span>
          <span className="block">
            <span
              className="bg-clip-text text-transparent"
              style={{
                backgroundImage: `linear-gradient(90deg, ${activeTheme.primary}, ${activeTheme.accent})`
              }}
            >
              {accent2}
            </span>
            .
          </span>
        </h2>

        <div className="max-w-2xl mx-auto">
          <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-[#A5A5A2] font-sans font-normal">
            {description}
          </p>
        </div>

        {studio.industries && studio.industries.length > 0 && (
          <div className="mt-14 pt-10 border-t border-white/10 hidden sm:block">
            <span className="text-[11px] font-mono-code text-[#6F6F6B] uppercase tracking-[0.2em] block mb-5">
              {industriesLabel}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-mono-code text-[#A5A5A2]">
              {studio.industries.map((ind, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <span className="text-white/20">/</span>}
                  <span className="flex items-center gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: activeTheme.primary }}
                    />
                    {ind}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
