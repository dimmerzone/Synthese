import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Locale, SiteSectionsVisibility } from '../types';

interface SectionMilestone {
  id: string;
  num: string;
  titleRu: string;
  titleEn: string;
}

const ALL_SECTIONS: SectionMilestone[] = [
  { id: 'hero', num: '01', titleRu: 'Главная', titleEn: 'Hero' },
  { id: 'studio', num: '02', titleRu: 'О студии', titleEn: 'Studio' },
  { id: 'services', num: '03', titleRu: 'Услуги', titleEn: 'Services' },
  { id: 'projects', num: '04', titleRu: 'Проекты', titleEn: 'Projects' },
  { id: 'process', num: '05', titleRu: 'Процесс', titleEn: 'Process' },
  { id: 'brief', num: '06', titleRu: 'Бриф', titleEn: 'Brief' },
  { id: 'contacts', num: '07', titleRu: 'Контакты', titleEn: 'Contacts' }
];

interface ScrollProgressIndicatorProps {
  locale: Locale;
  activeThemeColor?: string;
  sectionsVisibility?: SiteSectionsVisibility;
}

export const ScrollProgressIndicator: React.FC<ScrollProgressIndicatorProps> = ({
  locale,
  activeThemeColor = '#FF5A00',
  sectionsVisibility
}) => {
  const sections = useMemo(() => {
    if (!sectionsVisibility) return ALL_SECTIONS;
    return ALL_SECTIONS.filter((sec) => {
      if (sec.id === 'hero') return sectionsVisibility.hero;
      if (sec.id === 'studio') return sectionsVisibility.studio;
      if (sec.id === 'services') return sectionsVisibility.services;
      if (sec.id === 'projects') return sectionsVisibility.projects;
      if (sec.id === 'process') return sectionsVisibility.process;
      if (sec.id === 'brief') return sectionsVisibility.brief;
      if (sec.id === 'contacts') return sectionsVisibility.contacts;
      return true;
    });
  }, [sectionsVisibility]);

  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState<SectionMilestone>(sections[0] || ALL_SECTIONS[0]);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredSection, setHoveredSection] = useState<SectionMilestone | null>(null);

  const updateScrollState = useCallback(() => {
    if (sections.length === 0) return;
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight;
    const winHeight = window.innerHeight;
    const maxScroll = Math.max(1, docHeight - winHeight);
    const currentProgress = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));

    setProgress(currentProgress);
    setIsScrolled(scrollY > 120);

    const viewportTrigger = scrollY + winHeight * 0.35;
    let current = sections[0];

    for (let i = 0; i < sections.length; i++) {
      const el = document.getElementById(sections[i].id);
      if (el) {
        const top = el.offsetTop;
        if (viewportTrigger >= top - 80) {
          current = sections[i];
        }
      }
    }

    if (scrollY + winHeight >= docHeight - 60) {
      current = sections[sections.length - 1];
    }

    setActiveSection(current);
  }, [sections]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          updateScrollState();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    updateScrollState();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [updateScrollState]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (sections.length === 0) return null;

  const displayedSection = hoveredSection || activeSection;
  const sectionTitle = locale === 'ru' ? displayedSection.titleRu : displayedSection.titleEn;

  return (
    <div
      className="fixed top-0 left-0 right-0 z-50 pointer-events-none select-none transition-opacity duration-300"
      style={{
        '--theme-primary': activeThemeColor
      } as React.CSSProperties}
    >
      <div className="w-full h-[2.5px] bg-white/[0.06] backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent pointer-events-none" />
      </div>

      <div
        className="absolute top-0 left-0 h-[2.5px] transition-[width] duration-75 ease-out pointer-events-none will-change-[width]"
        style={{
          width: `${progress}%`,
          background: `linear-gradient(90deg, ${activeThemeColor} 0%, ${activeThemeColor} 60%, #FFB020 100%)`,
          boxShadow: `0 0 10px ${activeThemeColor}, 0 0 20px ${activeThemeColor}55`
        }}
      >
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3.5 h-3.5 rounded-full pointer-events-none flex items-center justify-center">
          <div className="w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_#FFFFFF,0_0_16px_#FF8A00]" />
          <div className="absolute w-5 h-5 rounded-full bg-amber-400/30 blur-xs animate-pulse" />
        </div>
      </div>

      <div
        className="absolute top-[2.5px] left-0 h-[4px] pointer-events-none blur-[3px] transition-[width] duration-75 ease-out opacity-70"
        style={{
          width: `${progress}%`,
          background: `linear-gradient(90deg, transparent 0%, ${activeThemeColor}4D 70%, ${activeThemeColor}99 100%)`
        }}
      />

      <div
        className={`hidden md:flex absolute top-[6px] right-6 lg:right-10 items-center gap-2.5 px-3 py-1 rounded-full bg-zinc-950/85 backdrop-blur-xl border border-white/10 shadow-[0_8px_24px_rgba(0,0,0,0.6)] pointer-events-auto transition-all duration-300 ${
          isScrolled ? 'opacity-90 hover:opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <span className="relative flex h-2 w-2">
          <span
            className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
            style={{ backgroundColor: activeThemeColor }}
          />
          <span
            className="relative inline-flex rounded-full h-2 w-2"
            style={{ backgroundColor: activeThemeColor, boxShadow: `0 0 6px ${activeThemeColor}` }}
          />
        </span>

        <span className="text-[11px] font-mono-code font-medium text-zinc-300 tracking-wider">
          <span className="font-semibold" style={{ color: activeThemeColor }}>{displayedSection.num}</span>
          <span className="mx-1.5 text-zinc-600">/</span>
          <span className="uppercase text-white tracking-widest">{sectionTitle}</span>
        </span>

        <span className="text-[10px] font-mono-code text-zinc-400 pl-1 border-l border-white/10">
          {Math.round(progress)}%
        </span>

        <div className="flex items-center gap-1 pl-1 border-l border-white/10">
          {sections.map((sec) => {
            const isCurrent = sec.id === activeSection.id;
            return (
              <button
                key={sec.id}
                onClick={() => scrollToSection(sec.id)}
                onMouseEnter={() => setHoveredSection(sec)}
                onMouseLeave={() => setHoveredSection(null)}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  isCurrent ? 'w-3' : 'w-1.5 bg-white/20 hover:bg-white/60'
                }`}
                style={
                  isCurrent
                    ? { backgroundColor: activeThemeColor, boxShadow: `0 0 6px ${activeThemeColor}` }
                    : undefined
                }
                title={`${sec.num} · ${locale === 'ru' ? sec.titleRu : sec.titleEn}`}
                aria-label={`Jump to ${sec.num}`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
