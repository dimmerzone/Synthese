import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import {
  ButtonConfig,
  FormatItem,
  Locale,
  ServiceItem,
  SiteButtonsConfig,
  SiteServicesHeaderConfig,
  ThemePalette
} from '../types';
import { LiquidGlassButton } from './LiquidGlassButton';
import { ChapterMarker } from './ChapterMarker';
import { DEFAULT_SERVICE_IMAGES } from '../data/defaultAssets';
import { sanitizeHref } from '../utils/urlSafety';

interface ServicesSectionProps {
  locale: Locale;
  services: ServiceItem[];
  formats: FormatItem[];
  servicesHeader: SiteServicesHeaderConfig;
  buttons: SiteButtonsConfig;
  activeTheme: ThemePalette;
  onSelectServiceForBrief: (serviceTitle: string) => void;
  onTriggerButtonAction: (btn: ButtonConfig) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  locale,
  services,
  formats,
  servicesHeader,
  buttons,
  activeTheme,
  onSelectServiceForBrief,
  onTriggerButtonAction
}) => {
  const displayServices = services.filter((s) => s.enabled !== false);
  const displayFormats = formats.filter((f) => f.enabled !== false);

  const selectBtnCfg = buttons.servicesSelect;
  const catalogCtaCfg = buttons.servicesCatalogCta;
  const catalogCtaHref =
    catalogCtaCfg.action === 'external_url' && catalogCtaCfg.target
      ? sanitizeHref(catalogCtaCfg.target)
      : undefined;

  return (
    <section
      id="services"
      className="relative py-14 sm:py-28 lg:py-36 px-4 sm:px-8 lg:px-16 bg-[#F7F7F4] text-[#0A0A0A] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 sm:mb-16 md:mb-20">
          <ChapterMarker
            number="02"
            title={servicesHeader.markerTitle || 'SERVICES'}
            theme="dark"
            className="mb-3 sm:mb-6"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-8 items-end">
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-5xl font-bold font-display tracking-tight text-[#0A0A0A] leading-[1.08]">
                {locale === 'ru' ? servicesHeader.titleRu : servicesHeader.titleEn}
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-xs sm:text-base text-[#6F6F6B] font-normal leading-relaxed">
                {locale === 'ru' ? servicesHeader.subtitleRu : servicesHeader.subtitleEn}
              </p>
            </div>
          </div>
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 lg:gap-10 mb-10 sm:mb-16 md:mb-20">
          {displayServices.map((srv, index) => {
            const customImg = srv.imageUrl ? sanitizeHref(srv.imageUrl, '') : '';
            const serviceImage = customImg || DEFAULT_SERVICE_IMAGES[index % DEFAULT_SERVICE_IMAGES.length];
            const deliverables = locale === 'ru' && srv.deliverablesRu ? srv.deliverablesRu : srv.deliverables;
            const titleText = locale === 'ru' ? srv.titleRu : srv.title;

            return (
              <div
                key={srv.id}
                className="group relative bg-white rounded-2xl sm:rounded-3xl border border-black/[0.08] hover:border-black/25 shadow-[0_4px_24px_rgba(0,0,0,0.03)] hover:shadow-[0_24px_50px_rgba(0,0,0,0.09)] transition-all duration-500 overflow-hidden flex flex-col justify-between"
              >
                <div className="relative h-36 sm:h-64 md:h-72 w-full overflow-hidden bg-[#0A0A0A]">
                  <img
                    src={serviceImage}
                    alt={titleText}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center filter contrast-110 brightness-95 group-hover:scale-105 group-hover:brightness-105 transition-all duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent pointer-events-none" />

                  <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-10">
                    <span className="px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-white/20 text-[10px] sm:text-[11px] font-mono-code text-white font-semibold tracking-wider flex items-center gap-1.5 sm:gap-2 shadow-lg">
                      <span
                        className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full animate-pulse"
                        style={{ backgroundColor: activeTheme.primary }}
                      />
                      {srv.num} · {titleText.toUpperCase()}
                    </span>
                  </div>

                  <div className="absolute top-4 right-4 z-10 hidden sm:block">
                    <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] font-mono-code text-white/90 uppercase tracking-wider">
                      {srv.metricStat}
                    </span>
                  </div>

                  <div className="absolute bottom-2.5 left-3 sm:bottom-4 sm:left-5 z-10">
                    <span
                      className="text-xl sm:text-3xl font-mono-code font-bold select-none drop-shadow"
                      style={{ color: activeTheme.primary }}
                    >
                      {srv.num}
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-7 md:p-8 flex flex-col justify-between flex-1">
                  <div className="space-y-2 sm:space-y-4">
                    <h3 className="text-lg sm:text-2xl md:text-3xl font-bold font-display text-[#0A0A0A] tracking-tight transition-colors leading-snug">
                      {titleText}
                    </h3>

                    <p className="text-xs sm:text-sm md:text-base text-[#4A4A46] font-normal leading-relaxed">
                      {locale === 'ru' ? srv.descriptionRu : srv.description}
                    </p>

                    <div className="pt-1.5 sm:pt-3">
                      <div className="hidden sm:flex text-[11px] font-mono-code text-[#8A8A85] uppercase tracking-wider mb-2.5 items-center gap-1.5">
                        <Sparkles className="w-3 h-3" style={{ color: activeTheme.primary }} />
                        <span>{locale === 'ru' ? 'Ключевые процессы:' : 'Core Deliverables:'}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        {deliverables.map((deliv, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 sm:px-3 sm:py-1.5 rounded-md sm:rounded-lg bg-[#F0EFEB] border border-black/5 text-[11px] sm:text-xs font-sans text-[#2A2A26] font-medium transition-colors group-hover:bg-[#EAE8E2]"
                          >
                            {deliv}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 sm:mt-8 sm:pt-5 border-t border-black/[0.08] flex items-center justify-between gap-2">
                    <div className="text-[11px] sm:text-xs font-mono-code text-[#7A7A75] truncate">
                      <span className="text-[#0A0A0A] font-semibold">{srv.metricLabel}:</span>{' '}
                      <span className="font-bold" style={{ color: activeTheme.primary }}>
                        {srv.metricStat}
                      </span>
                    </div>

                    {selectBtnCfg.enabled && (
                      <button
                        type="button"
                        onClick={() => onSelectServiceForBrief(titleText)}
                        className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-mono-code font-bold text-[#0A0A0A] hover:opacity-80 transition-colors cursor-pointer group/link shrink-0"
                      >
                        <span>{locale === 'ru' ? selectBtnCfg.labelRu : selectBtnCfg.labelEn}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Project Formats Catalog */}
        {displayFormats.length > 0 && (
          <div className="rounded-2xl sm:rounded-3xl bg-white border border-black/[0.08] p-4 sm:p-8 lg:p-10 shadow-[0_4px_24px_rgba(0,0,0,0.03)]">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 sm:gap-3 mb-4 pb-3 sm:mb-6 sm:pb-5 border-b border-black/[0.08]">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <span
                  className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md font-mono-code text-[10px] sm:text-xs font-bold tracking-wider uppercase"
                  style={{
                    backgroundColor: `${activeTheme.primary}18`,
                    color: activeTheme.primary
                  }}
                >
                  {locale === 'ru' ? servicesHeader.formatsBadgeRu : servicesHeader.formatsBadgeEn}
                </span>
                <h3 className="text-lg sm:text-2xl font-bold font-display text-[#0A0A0A]">
                  {locale === 'ru' ? servicesHeader.formatsTitleRu : servicesHeader.formatsTitleEn}
                </h3>
              </div>
              <p className="hidden sm:block text-xs sm:text-sm font-sans text-[#7A7A75]">
                {locale === 'ru' ? servicesHeader.formatsSubtitleRu : servicesHeader.formatsSubtitleEn}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-4">
              {displayFormats.map((fmt) => (
                <button
                  key={fmt.id}
                  id={`format-item-${fmt.num}`}
                  type="button"
                  onClick={() =>
                    onSelectServiceForBrief(locale === 'ru' ? fmt.serviceNameRu : fmt.serviceNameEn)
                  }
                  className="group relative text-left p-2.5 sm:p-4 rounded-xl bg-[#F7F7F4] hover:bg-white border border-black/[0.05] hover:border-black/20 hover:shadow-md transition-all duration-300 flex flex-col justify-between cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5 sm:mb-3">
                    <span
                      className="text-[10px] sm:text-xs font-mono-code font-bold"
                      style={{ color: activeTheme.primary }}
                    >
                      {fmt.num}
                    </span>
                    <span className="hidden sm:inline text-[10px] font-mono-code text-[#8A8A85] uppercase tracking-wider transition-colors">
                      {locale === 'ru' ? fmt.tagRu : fmt.tagEn}
                    </span>
                    <ArrowUpRight className="sm:hidden w-3 h-3 text-[#8A8A85] shrink-0" />
                  </div>
                  <div className="flex items-end justify-between gap-1">
                    <h4 className="text-xs sm:text-base font-bold font-display text-[#0A0A0A] transition-colors leading-tight sm:leading-snug">
                      {locale === 'ru' ? fmt.titleRu : fmt.titleEn}
                    </h4>
                    <ArrowUpRight className="hidden sm:block w-3.5 h-3.5 text-[#8A8A85] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 shrink-0 mb-0.5 opacity-60 group-hover:opacity-100" />
                  </div>
                </button>
              ))}
            </div>

            {catalogCtaCfg.enabled && (
              <div className="mt-4 pt-4 sm:mt-8 sm:pt-6 border-t border-black/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
                <span className="text-xs sm:text-sm text-[#7A7A75] font-sans text-center sm:text-left">
                  {locale === 'ru' ? servicesHeader.formatsConsultRu : servicesHeader.formatsConsultEn}
                </span>
                <LiquidGlassButton
                  id="services-discuss-all-btn"
                  href={catalogCtaHref}
                  onClick={catalogCtaHref ? undefined : () => onTriggerButtonAction(catalogCtaCfg)}
                  size="sm"
                  glowColor={activeTheme.primary}
                  icon={ArrowUpRight}
                  iconPosition="right"
                  showIndicator
                  className="w-full sm:w-auto h-[42px] sm:h-auto"
                >
                  <span>{locale === 'ru' ? catalogCtaCfg.labelRu : catalogCtaCfg.labelEn}</span>
                </LiquidGlassButton>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
