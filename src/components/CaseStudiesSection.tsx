import React, { useMemo, useState } from 'react';
import { Play, ArrowUpRight, Sparkles, BookOpen, Images } from 'lucide-react';
import {
  CaseStudy,
  Locale,
  SiteButtonsConfig,
  SiteProjectsHeaderConfig,
  ThemePalette
} from '../types';
import { LiquidGlassButton } from './LiquidGlassButton';
import { ChapterMarker } from './ChapterMarker';
import { sanitizeHref } from '../utils/urlSafety';

interface CaseStudiesSectionProps {
  locale: Locale;
  caseStudies: CaseStudy[];
  projectsHeader: SiteProjectsHeaderConfig;
  buttons: SiteButtonsConfig;
  showOnMobile: boolean;
  activeTheme: ThemePalette;
  onOpenVideoModal: (caseStudy: CaseStudy) => void;
  onOpenCaseDetail: (caseStudy: CaseStudy) => void;
  onSelectCaseForBrief: (caseStudy: CaseStudy) => void;
}

const CATEGORY_PRESET_LABELS: Record<string, string> = {
  commercials: 'Luxury fragrance',
  cgi: 'Automotive',
  ai_cinematics: 'Beauty',
  brand_identity: 'Brand film'
};

export const CaseStudiesSection: React.FC<CaseStudiesSectionProps> = ({
  locale,
  caseStudies,
  projectsHeader,
  buttons,
  showOnMobile,
  activeTheme,
  onOpenVideoModal,
  onOpenCaseDetail,
  onSelectCaseForBrief
}) => {
  const [selectedFilter, setSelectedFilter] = useState('all');

  const activeCases = caseStudies.filter((c) => c.enabled !== false);

  // Build category filter tabs dynamically so a 5th+ category or project automatically works
  const categories = useMemo(() => {
    const items: { id: string; label: string }[] = [
      { id: 'all', label: locale === 'ru' ? 'Все проекты' : 'All projects' }
    ];
    const seen = new Set<string>(['all']);

    for (const c of activeCases) {
      const cat = (c.category || '').trim();
      if (!cat || seen.has(cat)) continue;
      seen.add(cat);
      const presetLabel = CATEGORY_PRESET_LABELS[cat];
      items.push({
        id: cat,
        label: presetLabel || c.agencyPartner || cat
      });
    }
    return items;
  }, [activeCases, locale]);

  const effectiveFilter = categories.some((cat) => cat.id === selectedFilter)
    ? selectedFilter
    : 'all';

  const filteredCases =
    effectiveFilter === 'all'
      ? activeCases
      : activeCases.filter((c) => (c.category || '').trim() === effectiveFilter);

  const watchBtnCfg = buttons.caseWatchReel;
  const readMoreBtnCfg = buttons.caseReadMore || {
    enabled: true,
    labelRu: 'Подробнее о кейсе',
    labelEn: 'Full case study'
  };
  const discussBtnCfg = buttons.caseDiscuss;

  return (
    <section
      id="projects"
      className={`${
        showOnMobile ? 'block' : 'hidden md:block'
      } relative py-16 sm:py-24 lg:py-32 px-4 sm:px-8 lg:px-16 bg-[#050505] text-[#F5F5F2] scroll-mt-20`}
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 sm:mb-16">
          <ChapterMarker
            number="03"
            title={projectsHeader.markerTitle || 'PROJECTS'}
            theme="light"
            className="mb-6"
          />
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display tracking-tight text-white">
                {locale === 'ru' ? projectsHeader.titleRu : projectsHeader.titleEn}
              </h2>
              <p className="mt-3 text-[#A5A5A2] max-w-2xl text-sm sm:text-base lg:text-lg font-normal leading-relaxed">
                {locale === 'ru' ? projectsHeader.subtitleRu : projectsHeader.subtitleEn}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedFilter(cat.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-mono-code transition-all cursor-pointer ${
                    effectiveFilter === cat.id
                      ? 'text-white font-bold shadow-md'
                      : 'bg-[#141416] text-[#A5A5A2] hover:text-white border border-white/10 hover:border-white/20'
                  }`}
                  style={
                    effectiveFilter === cat.id ? { backgroundColor: activeTheme.primary } : undefined
                  }
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-10 sm:space-y-12">
          {filteredCases.map((study, idx) => {
            const coverSrc = sanitizeHref(study.coverImage || study.afterImage, '');
            const galleryCount = (study.galleryImages || []).filter(Boolean).length;
            const indexLabel = String(idx + 1).padStart(2, '0');

            return (
              <div
                key={study.id}
                className="p-5 sm:p-8 lg:p-10 rounded-2xl bg-[#141416] border border-white/10 hover:border-white/20 transition-all duration-300 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative overflow-hidden shadow-2xl"
              >
                {/* Left Column: Clean Final Master Visual Frame */}
                <div className="lg:col-span-7 flex flex-col space-y-4">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onOpenVideoModal(study)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenVideoModal(study);
                      }
                    }}
                    className="relative aspect-[16/10] w-full rounded-xl overflow-hidden shadow-2xl border border-white/10 group bg-black cursor-pointer select-none"
                  >
                    {coverSrc && (
                      <img
                        src={coverSrc}
                        alt={locale === 'ru' ? study.titleRu : study.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent pointer-events-none" />

                    {/* Top Left Index & Year Badge */}
                    <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2 pointer-events-none">
                      <span
                        className="px-2.5 py-1 rounded-md bg-black/75 border border-white/15 text-xs font-mono-code font-bold backdrop-blur-md"
                        style={{ color: activeTheme.primary }}
                      >
                        {indexLabel}
                      </span>
                      {(study.year || study.duration) && (
                        <span className="px-2.5 py-1 rounded-md bg-black/75 border border-white/15 text-[11px] font-mono-code text-zinc-200 backdrop-blur-md">
                          {[study.year, study.duration].filter(Boolean).join(' · ')}
                        </span>
                      )}
                    </div>

                    {/* Gallery indicator */}
                    {galleryCount > 0 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenCaseDetail(study);
                        }}
                        className="absolute bottom-4 left-4 z-20 px-3 py-2 rounded-xl bg-black/75 hover:bg-black text-zinc-200 hover:text-white border border-white/15 text-[11px] font-mono-code flex items-center gap-1.5 backdrop-blur-md cursor-pointer transition-colors"
                      >
                        <Images className="w-3.5 h-3.5" style={{ color: activeTheme.primary }} />
                        <span>+{galleryCount + 1} {locale === 'ru' ? 'кадр.' : 'stills'}</span>
                      </button>
                    )}

                    {watchBtnCfg.enabled && (
                      <button
                        id={`play-reel-${study.id}-btn`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenVideoModal(study);
                        }}
                        className="absolute bottom-4 right-4 z-20 px-4 py-2.5 rounded-xl bg-black/80 hover:bg-black text-white border border-white/20 text-xs font-mono-code font-semibold flex items-center gap-2 backdrop-blur-md shadow-2xl transition-all duration-200 group-hover:scale-[1.03] active:scale-95 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" style={{ color: activeTheme.primary }} />
                        <span>{locale === 'ru' ? watchBtnCfg.labelRu : watchBtnCfg.labelEn}</span>
                      </button>
                    )}
                  </div>

                  {study.pipelineTools && study.pipelineTools.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] font-mono-code text-[#6F6F6B] uppercase tracking-wider">
                        {locale === 'ru' ? 'Инструменты:' : 'Tools:'}
                      </span>
                      {study.pipelineTools.map((tool, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2.5 py-1 rounded-lg bg-black/70 border border-white/10 text-xs font-mono-code text-[#A5A5A2]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column: Case Story & Highlights */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className="px-3 py-1 rounded-full text-xs font-mono-code bg-white/5 border border-white/10 uppercase tracking-wider"
                        style={{ color: activeTheme.primary }}
                      >
                        {study.agencyPartner}
                      </span>
                      <span className="text-xs font-mono-code text-[#A5A5A2]">{study.client}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenCaseDetail(study)}
                      className="text-left group/title cursor-pointer block mb-3"
                    >
                      <h3 className="text-2xl sm:text-3xl font-bold font-display text-white group-hover/title:text-orange-100 tracking-tight leading-snug transition-colors">
                        {locale === 'ru' ? study.titleRu : study.title}
                      </h3>
                    </button>

                    <div className="space-y-3 mb-5">
                      <div>
                        <span className="text-xs font-mono-code uppercase tracking-wider text-[#6F6F6B] block mb-1">
                          {locale === 'ru' ? 'Задача бренда' : 'Brand challenge'}
                        </span>
                        <p className="text-sm text-zinc-300 leading-relaxed font-sans font-normal">
                          {locale === 'ru' ? study.problemRu : study.problem}
                        </p>
                      </div>

                      <div>
                        <span
                          className="text-xs font-mono-code uppercase tracking-wider block mb-1"
                          style={{ color: activeTheme.primary }}
                        >
                          {locale === 'ru' ? 'Решение и арт-дирекшен' : 'Execution and art direction'}
                        </span>
                        <p className="text-sm text-zinc-300 leading-relaxed font-sans font-normal">
                          {locale === 'ru' ? study.solutionRu : study.solution}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-black/80 border border-white/10 space-y-3 mb-6">
                      <div className="flex items-center justify-between">
                        <span
                          className="text-xs font-mono-code font-bold uppercase tracking-wider flex items-center gap-1.5"
                          style={{ color: activeTheme.primary }}
                        >
                          <Sparkles className="w-3.5 h-3.5" style={{ color: activeTheme.primary }} />
                          {locale === 'ru' ? 'Художественные акценты' : 'Craft & lighting highlights'}
                        </span>
                      </div>

                      <p
                        className="text-xs text-zinc-300 leading-relaxed font-sans italic border-l-2 pl-3"
                        style={{ borderColor: activeTheme.primary }}
                      >
                        {locale === 'ru' ? study.artDirectionNotesRu : study.artDirectionNotes}
                      </p>

                      {study.results && study.results.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
                          {study.results.map((res, rIdx) => (
                            <span
                              key={rIdx}
                              className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-[11px] font-mono-code text-zinc-300"
                            >
                              <span className="font-semibold" style={{ color: activeTheme.primary }}>
                                {res.metric}
                              </span>
                              <span className="text-zinc-500 mx-1">·</span>
                              <span>{locale === 'ru' ? res.labelRu : res.label}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {(readMoreBtnCfg.enabled || discussBtnCfg.enabled) && (
                    <div className="flex flex-col sm:flex-row gap-2.5">
                      {readMoreBtnCfg.enabled && (
                        <LiquidGlassButton
                          id={`detail-for-case-${study.id}-btn`}
                          variant="secondary"
                          onClick={() => onOpenCaseDetail(study)}
                          size="md"
                          glowColor={activeTheme.primary}
                          icon={BookOpen}
                          iconPosition="left"
                          className="flex-1"
                        >
                          <span>
                            {locale === 'ru' ? readMoreBtnCfg.labelRu : readMoreBtnCfg.labelEn}
                          </span>
                        </LiquidGlassButton>
                      )}

                      {discussBtnCfg.enabled && (
                        <LiquidGlassButton
                          id={`brief-for-case-${study.id}-btn`}
                          onClick={() => onSelectCaseForBrief(study)}
                          size="md"
                          glowColor={activeTheme.primary}
                          icon={ArrowUpRight}
                          iconPosition="right"
                          showIndicator
                          className="flex-1"
                        >
                          <span>{locale === 'ru' ? discussBtnCfg.labelRu : discussBtnCfg.labelEn}</span>
                        </LiquidGlassButton>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
