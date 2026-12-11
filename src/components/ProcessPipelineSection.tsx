import React, { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ButtonConfig,
  Locale,
  SiteButtonsConfig,
  SiteProcessConfig,
  ThemePalette
} from '../types';
import { ChapterMarker } from './ChapterMarker';
import { LiquidGlassButton } from './LiquidGlassButton';
import { DEFAULT_PROCESS_IMAGES } from '../data/defaultAssets';
import { sanitizeHref } from '../utils/urlSafety';

interface ProcessPipelineProps {
  locale: Locale;
  process: SiteProcessConfig;
  buttons: SiteButtonsConfig;
  activeTheme: ThemePalette;
  onTriggerButtonAction: (btn: ButtonConfig) => void;
}

export const ProcessPipelineSection: React.FC<ProcessPipelineProps> = ({
  locale,
  process,
  buttons,
  activeTheme,
  onTriggerButtonAction
}) => {
  const [selectedStepIndex, setSelectedStepIndex] = useState<number>(0);
  const [hoveredStepIndex, setHoveredStepIndex] = useState<number | null>(null);

  const steps = process.steps && process.steps.length > 0 ? process.steps : [];
  if (steps.length === 0) return null;

  const safeIndex = Math.min(
    steps.length - 1,
    hoveredStepIndex !== null ? hoveredStepIndex : selectedStepIndex
  );
  const currentStep = steps[safeIndex];
  const getStepImage = (idx: number) => {
    const step = steps[idx];
    const customImg = step?.image ? sanitizeHref(step.image, '') : '';
    return customImg || DEFAULT_PROCESS_IMAGES[idx % DEFAULT_PROCESS_IMAGES.length];
  };

  const processCta = buttons.processCta;
  const processCtaHref =
    processCta.action === 'external_url' && processCta.target
      ? sanitizeHref(processCta.target)
      : undefined;

  return (
    <section
      id="process"
      className="relative bg-[#000000] text-white pt-12 pb-12 sm:pt-28 sm:pb-12 px-4 sm:px-8 lg:px-16 overflow-hidden border-t border-white/[0.06] scroll-mt-20"
    >
      <div
        className="absolute top-1/3 left-1/4 w-[650px] h-[400px] blur-[180px] rounded-full pointer-events-none opacity-10"
        style={{ backgroundColor: activeTheme.primary }}
      />

      <div className="max-w-7xl w-full mx-auto relative z-10">
        <div className="mb-6 sm:mb-16">
          <ChapterMarker
            number="04"
            title={process.markerTitle || 'PROCESS'}
            theme="light"
            className="mb-2.5 sm:mb-4"
          />
          <h3 className="text-2xl sm:text-5xl lg:text-6xl font-bold font-display tracking-tight text-white mb-2.5 sm:mb-4">
            {locale === 'ru' ? process.titleRu : process.titleEn}
          </h3>
          <div className="text-xs sm:text-base text-[#A1A1AA] font-normal leading-relaxed max-w-2xl space-y-1">
            <p>{locale === 'ru' ? process.subtitle1Ru : process.subtitle1En}</p>
            <p className="hidden sm:block">{locale === 'ru' ? process.subtitle2Ru : process.subtitle2En}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-14 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <div className="relative rounded-2xl overflow-hidden bg-[#0A0A0D] border border-white/15 shadow-2xl transition-all duration-500 group">
              <div className="relative aspect-[16/10] sm:aspect-[16/9.5] w-full overflow-hidden">
                <img
                  key={getStepImage(safeIndex)}
                  src={getStepImage(safeIndex)}
                  alt={currentStep.titleEn}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center transition-all duration-700 transform scale-100 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />

                <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between z-10 pointer-events-none">
                  <span className="text-[10px] sm:text-[11px] font-mono-code font-bold tracking-widest text-white/90 bg-black/75 backdrop-blur-md px-3 py-1 rounded-md border border-white/20 shadow-md">
                    {currentStep.badge}
                  </span>

                  <span
                    className="text-[10px] font-mono-code bg-black/80 backdrop-blur-md px-2.5 py-1 rounded-md border"
                    style={{
                      color: activeTheme.primary,
                      borderColor: `${activeTheme.primary}55`
                    }}
                  >
                    STEP {currentStep.step} / {String(steps.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between pointer-events-none">
                  <div>
                    <p
                      className="text-[11px] font-mono-code uppercase tracking-wider mb-0.5"
                      style={{ color: activeTheme.primary }}
                    >
                      {locale === 'ru' ? 'Текущий этап' : 'Current Stage'}
                    </p>
                    <h5 className="text-lg sm:text-xl font-bold font-display text-white">
                      {locale === 'ru' ? currentStep.titleRu : currentStep.titleEn}
                    </h5>
                  </div>
                </div>
              </div>
            </div>

            <div
              className={`grid gap-2 sm:gap-2.5 pt-1 ${
                steps.length <= 5 ? 'grid-cols-5' : 'grid-cols-3 sm:grid-cols-6'
              }`}
            >
              {steps.map((st, idx) => {
                const isCurrent = safeIndex === idx;
                return (
                  <button
                    key={st.id || st.step}
                    type="button"
                    onClick={() => {
                      setSelectedStepIndex(idx);
                      setHoveredStepIndex(null);
                    }}
                    onMouseEnter={() => setHoveredStepIndex(idx)}
                    onMouseLeave={() => setHoveredStepIndex(null)}
                    className={`group relative rounded-lg overflow-hidden border transition-all duration-300 cursor-pointer text-left ${
                      isCurrent ? 'scale-[1.03]' : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/30'
                    }`}
                    style={
                      isCurrent
                        ? {
                            borderColor: activeTheme.primary,
                            boxShadow: `0 0 15px ${activeTheme.primary}55`
                          }
                        : undefined
                    }
                  >
                    <div className="aspect-[4/3] w-full relative bg-zinc-900">
                      <img
                        src={getStepImage(idx)}
                        alt={st.titleEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                      <div className="absolute top-1 left-1.5 z-10">
                        <span className="text-[9px] font-mono-code font-bold text-white px-1 py-0.2 rounded bg-black/60">
                          {st.step}
                        </span>
                      </div>
                      <div className="absolute bottom-1 left-1.5 right-1 z-10">
                        <p className="text-[8px] sm:text-[9px] font-mono-code text-zinc-300 truncate uppercase">
                          {st.tag}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* MOBILE COMPACT ACTIVE STAGE CARD */}
            <div
              className="lg:hidden rounded-xl p-4 border bg-gradient-to-b from-[#1E1916]/95 to-[#100D0B]/98 shadow-[0_10px_28px_-4px_rgba(0,0,0,0.6)]"
              style={{ borderColor: `${activeTheme.primary}66` }}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-mono-code font-bold"
                    style={{
                      backgroundColor: `${activeTheme.primary}25`,
                      border: `1px solid ${activeTheme.primary}66`,
                      color: activeTheme.primary
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeTheme.primary }} />
                    {currentStep.step} / {String(steps.length).padStart(2, '0')}
                  </span>
                  <span className="text-[10px] font-mono-code text-zinc-400 uppercase tracking-wider">
                    {currentStep.tag}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStepIndex((prev) => (prev - 1 + steps.length) % steps.length);
                      setHoveredStepIndex(null);
                    }}
                    aria-label={locale === 'ru' ? 'Предыдущий этап' : 'Previous stage'}
                    className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-zinc-300 active:bg-white/15 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedStepIndex((prev) => (prev + 1) % steps.length);
                      setHoveredStepIndex(null);
                    }}
                    aria-label={locale === 'ru' ? 'Следующий этап' : 'Next stage'}
                    className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center text-zinc-300 active:bg-white/15 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h4 className="text-base font-bold font-display text-white tracking-tight mb-1">
                {locale === 'ru' ? currentStep.titleRu : currentStep.titleEn}
              </h4>
              <p className="text-xs text-zinc-300 font-sans leading-relaxed">
                {locale === 'ru' ? currentStep.descRu : currentStep.descEn}
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: DESKTOP CARDS */}
          <div className="hidden lg:block lg:col-span-6 relative pt-1">
            <div className="space-y-3.5 sm:space-y-4">
              {steps.map((st, idx) => {
                const isCurrent = safeIndex === idx;
                return (
                  <div
                    key={st.id || st.step}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedStepIndex(idx);
                      setHoveredStepIndex(null);
                    }}
                    onMouseEnter={() => setHoveredStepIndex(idx)}
                    onMouseLeave={() => setHoveredStepIndex(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        setSelectedStepIndex(idx);
                        setHoveredStepIndex(null);
                      }
                    }}
                    className={`group relative rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer p-4 sm:p-5 select-none ${
                      isCurrent ? 'scale-[1.01]' : 'hover:scale-[1.005]'
                    }`}
                    style={{
                      background: isCurrent
                        ? 'linear-gradient(180deg, rgba(38, 32, 28, 0.95) 0%, rgba(18, 14, 12, 0.98) 100%)'
                        : 'linear-gradient(180deg, rgba(24, 24, 28, 0.7) 0%, rgba(14, 14, 18, 0.85) 100%)',
                      backdropFilter: 'blur(20px)',
                      WebkitBackdropFilter: 'blur(20px)',
                      border: isCurrent
                        ? `1px solid ${activeTheme.primary}88`
                        : '1px solid rgba(255, 255, 255, 0.1)',
                      boxShadow: isCurrent
                        ? `inset 0 1px 1px 0 rgba(255, 200, 150, 0.35), 0 8px 24px -4px rgba(0, 0, 0, 0.5), 0 0 24px ${activeTheme.primary}22`
                        : 'inset 0 1px 1px 0 rgba(255, 255, 255, 0.12)'
                    }}
                  >
                    <div
                      className={`absolute inset-x-4 -bottom-[1px] h-[2px] transition-all duration-300 pointer-events-none ${
                        isCurrent ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
                      }`}
                      style={{
                        background: `linear-gradient(90deg, transparent, ${activeTheme.primary}, transparent)`,
                        boxShadow: `0 0 10px ${activeTheme.primary}`
                      }}
                    />

                    <div className="relative z-10 flex items-start gap-3.5 sm:gap-4.5">
                      <div
                        className="flex items-center gap-2 px-2.5 py-1 rounded-lg transition-all duration-300 flex-shrink-0"
                        style={
                          isCurrent
                            ? {
                                backgroundColor: `${activeTheme.primary}30`,
                                border: `1px solid ${activeTheme.primary}77`,
                                boxShadow: `0 0 12px ${activeTheme.primary}44`
                              }
                            : {
                                backgroundColor: 'rgba(255,255,255,0.05)',
                                border: '1px solid rgba(255,255,255,0.1)'
                              }
                        }
                      >
                        <div className="relative flex items-center justify-center w-2 h-2">
                          <span
                            className="w-2 h-2 rounded-full transition-all duration-300"
                            style={{
                              backgroundColor: isCurrent ? activeTheme.primary : '#71717a',
                              boxShadow: isCurrent ? `0 0 8px ${activeTheme.primary}` : undefined
                            }}
                          />
                          {isCurrent && (
                            <span
                              className="absolute w-3.5 h-3.5 rounded-full animate-ping opacity-40"
                              style={{ backgroundColor: activeTheme.primary }}
                            />
                          )}
                        </div>

                        <span
                          className="text-xs sm:text-sm font-mono-code font-bold tracking-wider transition-colors"
                          style={{ color: isCurrent ? activeTheme.primary : '#a1a1aa' }}
                        >
                          {st.step}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 pt-0.5">
                        <h4
                          className={`text-base sm:text-lg font-bold font-display tracking-tight transition-colors mb-1 ${
                            isCurrent ? 'text-white' : 'text-zinc-200 group-hover:text-white'
                          }`}
                        >
                          {locale === 'ru' ? st.titleRu : st.titleEn}
                        </h4>

                        <p
                          className={`text-xs sm:text-sm font-sans font-normal leading-relaxed transition-colors ${
                            isCurrent ? 'text-zinc-300' : 'text-zinc-400 group-hover:text-zinc-300'
                          }`}
                        >
                          {locale === 'ru' ? st.descRu : st.descEn}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Footer Bar */}
        <div className="mt-6 pt-5 sm:mt-14 sm:pt-12 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-center gap-3.5 sm:gap-6">
          {processCta.enabled && (
            <>
              <LiquidGlassButton
                id="process-discuss-btn"
                variant="primary"
                size="md"
                icon={ArrowUpRight}
                iconPosition="right"
                showIndicator={true}
                glowColor={activeTheme.primary}
                href={processCtaHref}
                onClick={processCtaHref ? undefined : () => onTriggerButtonAction(processCta)}
                className="w-full sm:w-auto h-[46px] sm:h-auto cursor-pointer"
              >
                {locale === 'ru' ? processCta.labelRu : processCta.labelEn}
              </LiquidGlassButton>
              <span className="hidden sm:block w-px h-5 bg-white/15 shrink-0" aria-hidden="true" />
            </>
          )}

          <span className="text-[11px] sm:text-sm text-[#8E8E93] font-sans flex items-center justify-center sm:justify-start gap-1.5 text-center sm:text-left">
            <span className="font-bold" style={{ color: activeTheme.primary }}>*</span>
            {locale === 'ru' ? process.noteRu : process.noteEn}
          </span>
        </div>
      </div>
    </section>
  );
};
