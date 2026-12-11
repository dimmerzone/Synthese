import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Play,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  Clock,
  Calendar,
  Layers
} from 'lucide-react';
import type { CaseStudy, Locale, ThemePalette } from '../types';
import { LiquidGlassButton } from './LiquidGlassButton';
import { sanitizeHref } from '../utils/urlSafety';

interface CaseDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  study: CaseStudy | null;
  locale: Locale;
  activeTheme: ThemePalette;
  onDiscussCase: (study: CaseStudy) => void;
}

export const CaseDetailModal: React.FC<CaseDetailModalProps> = ({
  isOpen,
  onClose,
  study,
  locale,
  activeTheme,
  onDiscussCase
}) => {
  const galleryImages = useMemo(() => {
    if (!study) return [];
    const candidates = [
      study.coverImage,
      ...(study.galleryImages || []),
      study.afterImage
    ]
      .map((u) => sanitizeHref(u || '', ''))
      .filter(Boolean);
    return Array.from(new Set(candidates));
  }, [study]);

  const safeVideoUrl = study?.videoReelUrl ? sanitizeHref(study.videoReelUrl, '') : '';

  // 'video' or image index
  const [mediaMode, setMediaMode] = useState<'video' | 'gallery'>(
    safeVideoUrl ? 'video' : 'gallery'
  );
  const [galleryIndex, setGalleryIndex] = useState(0);

  useEffect(() => {
    if (!isOpen || !study) return;
    setMediaMode(safeVideoUrl ? 'video' : 'gallery');
    setGalleryIndex(0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, study, safeVideoUrl, onClose]);

  if (!isOpen || !study) return null;

  const title = locale === 'ru' ? study.titleRu : study.title;
  const problem = locale === 'ru' ? study.problemRu : study.problem;
  const solution = locale === 'ru' ? study.solutionRu : study.solution;
  const notes = locale === 'ru' ? study.artDirectionNotesRu : study.artDirectionNotes;
  const detailedText = locale === 'ru' ? study.detailedDescriptionRu : study.detailedDescription;
  const credits = locale === 'ru' ? study.creditsRu : study.credits;

  const paragraphs = (detailedText || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const activePhotoSrc = galleryImages[galleryIndex] || galleryImages[0] || '';

  return (
    <div
      id="case-detail-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-black/90 backdrop-blur-xl animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[92vh] flex flex-col bg-[#0C0C0F] border border-white/15 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-4 sm:px-7 py-3.5 sm:py-4 bg-[#121216] border-b border-white/10 shrink-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span
              className="px-2.5 py-0.5 rounded-full text-[11px] font-mono-code bg-white/5 border border-white/10 uppercase tracking-wider shrink-0"
              style={{ color: activeTheme.primary }}
            >
              {study.agencyPartner}
            </span>
            <span className="text-xs font-mono-code text-zinc-400 truncate">
              {study.client}
            </span>
            {study.year && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono-code text-zinc-500">
                <Calendar className="w-3 h-3" />
                {study.year}
              </span>
            )}
            {study.duration && (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono-code text-zinc-500">
                <Clock className="w-3 h-3" />
                {study.duration}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={locale === 'ru' ? 'Закрыть кейс' : 'Close case study'}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-7">
          {/* Media Stage + Switcher */}
          <div className="space-y-3">
            <div className="relative aspect-video w-full rounded-xl sm:rounded-2xl overflow-hidden bg-black border border-white/10 shadow-xl">
              {mediaMode === 'video' && safeVideoUrl ? (
                <video
                  src={safeVideoUrl}
                  controls
                  autoPlay
                  playsInline
                  poster={galleryImages[0] || undefined}
                  className="w-full h-full object-contain bg-black"
                />
              ) : activePhotoSrc ? (
                <>
                  <img
                    src={activePhotoSrc}
                    alt={`${title} frame ${galleryIndex + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                  {galleryImages.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryIndex(
                            (prev) => (prev - 1 + galleryImages.length) % galleryImages.length
                          )
                        }
                        aria-label="Previous image"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black border border-white/20 text-white flex items-center justify-center backdrop-blur-md cursor-pointer transition-all"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setGalleryIndex((prev) => (prev + 1) % galleryImages.length)
                        }
                        aria-label="Next image"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black border border-white/20 text-white flex items-center justify-center backdrop-blur-md cursor-pointer transition-all"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                      <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/75 border border-white/15 text-[11px] font-mono-code text-zinc-200 backdrop-blur-md">
                        {galleryIndex + 1} / {galleryImages.length}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-500 font-mono-code text-xs">
                  {locale === 'ru' ? 'Медиафайлы не загружены' : 'No media attached'}
                </div>
              )}
            </div>

            {/* Mode Tabs & Thumbnails */}
            <div className="flex flex-wrap items-center gap-2">
              {safeVideoUrl && (
                <button
                  type="button"
                  onClick={() => setMediaMode('video')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono-code font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                    mediaMode === 'video'
                      ? 'text-white border-transparent shadow-md'
                      : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                  }`}
                  style={
                    mediaMode === 'video'
                      ? { backgroundColor: activeTheme.primary }
                      : undefined
                  }
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{locale === 'ru' ? 'Видео 4K рил' : '4K Video Reel'}</span>
                </button>
              )}

              {galleryImages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMediaMode('gallery')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-mono-code font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                    mediaMode === 'gallery'
                      ? 'text-white border-transparent shadow-md'
                      : 'bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10'
                  }`}
                  style={
                    mediaMode === 'gallery'
                      ? { backgroundColor: activeTheme.primary }
                      : undefined
                  }
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>
                    {locale === 'ru'
                      ? `Кадры проекта (${galleryImages.length})`
                      : `Project Stills (${galleryImages.length})`}
                  </span>
                </button>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {galleryImages.map((imgUrl, idx) => {
                  const isActive = mediaMode === 'gallery' && galleryIndex === idx;
                  return (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => {
                        setMediaMode('gallery');
                        setGalleryIndex(idx);
                      }}
                      className={`relative w-24 aspect-[16/10] rounded-lg overflow-hidden border shrink-0 cursor-pointer transition-all ${
                        isActive
                          ? 'opacity-100 scale-[1.02]'
                          : 'border-white/15 opacity-55 hover:opacity-90'
                      }`}
                      style={
                        isActive ? { borderColor: activeTheme.primary } : undefined
                      }
                    >
                      <img
                        src={imgUrl}
                        alt={`Thumbnail ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Case Title & Metrics */}
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-white tracking-tight leading-tight">
              {title}
            </h2>

            {study.results && study.results.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {study.results.map((res, rIdx) => (
                  <div
                    key={rIdx}
                    className="p-4 rounded-xl bg-white/[0.03] border border-white/10"
                  >
                    <div
                      className="text-lg sm:text-xl font-bold font-display"
                      style={{ color: activeTheme.primary }}
                    >
                      {res.metric}
                    </div>
                    <div className="text-xs font-mono-code text-zinc-300 mt-0.5">
                      {locale === 'ru' ? res.labelRu : res.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Challenge & Execution Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 sm:p-5 rounded-xl bg-[#141418] border border-white/10 space-y-2">
              <span className="text-[11px] font-mono-code uppercase tracking-wider text-zinc-500 block">
                {locale === 'ru' ? 'Задача бренда' : 'Brand Challenge'}
              </span>
              <p className="text-sm text-zinc-200 leading-relaxed">{problem}</p>
            </div>
            <div className="p-4 sm:p-5 rounded-xl bg-[#141418] border border-white/10 space-y-2">
              <span
                className="text-[11px] font-mono-code uppercase tracking-wider block"
                style={{ color: activeTheme.primary }}
              >
                {locale === 'ru' ? 'Решение и арт-дирекшен' : 'Execution & Art Direction'}
              </span>
              <p className="text-sm text-zinc-200 leading-relaxed">{solution}</p>
            </div>
          </div>

          {/* Rich Multi-Paragraph Case Description */}
          {paragraphs.length > 0 && (
            <div className="p-5 sm:p-6 rounded-2xl bg-white/[0.025] border border-white/10 space-y-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4" style={{ color: activeTheme.primary }} />
                <h3 className="text-sm font-mono-code uppercase tracking-wider text-white font-semibold">
                  {locale === 'ru' ? 'Подробное описание производства' : 'Production Breakdown'}
                </h3>
              </div>
              <div className="space-y-3 text-sm sm:text-base text-zinc-300 leading-relaxed font-sans">
                {paragraphs.map((paragraph, pIdx) => (
                  <p key={pIdx}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}

          {/* Craft Notes & Tools + Credits */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {notes && (
              <div className="md:col-span-6 p-4 rounded-xl bg-black/60 border border-white/10 space-y-2">
                <span
                  className="text-xs font-mono-code font-bold uppercase tracking-wider flex items-center gap-1.5"
                  style={{ color: activeTheme.primary }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {locale === 'ru' ? 'Художественные акценты' : 'Craft & Lighting Notes'}
                </span>
                <p
                  className="text-xs sm:text-sm text-zinc-300 leading-relaxed italic border-l-2 pl-3"
                  style={{ borderColor: activeTheme.primary }}
                >
                  {notes}
                </p>
              </div>
            )}

            <div className="md:col-span-6 p-4 rounded-xl bg-black/60 border border-white/10 space-y-3">
              {study.pipelineTools && study.pipelineTools.length > 0 && (
                <div>
                  <span className="text-[11px] font-mono-code text-zinc-500 uppercase tracking-wider block mb-2">
                    {locale === 'ru' ? 'Стек и инструменты' : 'Production Stack'}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {study.pipelineTools.map((tool, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/10 text-xs font-mono-code text-zinc-300"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {credits && (
                <div className="pt-2 border-t border-white/10">
                  <span className="text-[11px] font-mono-code text-zinc-500 uppercase tracking-wider block mb-1">
                    {locale === 'ru' ? 'Команда и титры' : 'Credits'}
                  </span>
                  <p className="text-xs text-zinc-400 font-mono-code leading-relaxed">
                    {credits}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Footer Action */}
        <div className="px-4 sm:px-7 py-4 bg-[#121216] border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-zinc-400 font-sans text-center sm:text-left">
            {locale === 'ru'
              ? 'Нужен похожий уровень визуала, CG или съёмки под ваш бренд?'
              : 'Looking for similar cinematography, CG, or neural craft for your brand?'}
          </span>
          <LiquidGlassButton
            onClick={() => {
              onClose();
              onDiscussCase(study);
            }}
            size="md"
            glowColor={activeTheme.primary}
            icon={ArrowUpRight}
            iconPosition="right"
            showIndicator
            className="w-full sm:w-auto"
          >
            <span>{locale === 'ru' ? 'Обсудить похожий проект' : 'Discuss similar project'}</span>
          </LiquidGlassButton>
        </div>
      </div>
    </div>
  );
};
