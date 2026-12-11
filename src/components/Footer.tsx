import React from 'react';
import { Mail, Phone, MapPin, Globe, Sparkles, Database, SlidersHorizontal, ArrowUp, Send } from 'lucide-react';
import { Locale, StudioIdentityConfig, ThemePalette } from '../types';
import { StudioEmblem } from './StudioEmblem';
import { SyntheseLogo } from './SyntheseLogo';

interface FooterProps {
  locale: Locale;
  config: StudioIdentityConfig;
  activeTheme: ThemePalette;
  onOpenBriefModal: () => void;
  onOpenAnalyticsModal: () => void;
  onOpenCmsDrawer: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  locale,
  config,
  activeTheme,
  onOpenBriefModal,
  onOpenAnalyticsModal,
  onOpenCmsDrawer
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isSynthese = config.studioName.toLowerCase().includes('synth');

  return (
    <footer className="relative bg-black border-t border-white/10 pt-20 pb-12 px-4 sm:px-6 lg:px-12 overflow-hidden">
      {/* Background Bottom Glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] rounded-full blur-[140px] pointer-events-none opacity-20"
        style={{ background: activeTheme.primary }}
      />

      <div className="max-w-7xl mx-auto relative z-10 space-y-16">
        {/* Top Pitch Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center pb-16 border-b border-white/10">
          <div className="lg:col-span-8 space-y-4">
            <h3 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight leading-tight">
              {locale === 'ru'
                ? 'ГОТОВЫ СОЗДАТЬ РЕКЛАМУ МИРОВОГО УРОВНЯ?'
                : 'READY TO PRODUCE AWARD-WINNING COMMERCIALS?'}
            </h3>
            <p className="text-zinc-400 max-w-2xl text-base sm:text-lg">
              {locale === 'ru'
                ? 'Наш пайплайн объединяет съемки на кинокамеры, процедурный 3D VFX в Houdini и генеративный ИИ для максимальной отдачи от маркетингового бюджета.'
                : 'Our pipeline combines live-action cinema shoots, procedural Houdini VFX, and generative AI for maximum ROI.'}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
            <button
              onClick={onOpenBriefModal}
              className="py-4 px-8 rounded-2xl font-bold text-sm sm:text-base text-white flex items-center justify-center gap-2 shadow-2xl transition-transform hover:scale-105 active:scale-95 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${activeTheme.primary} 0%, #ea580c 100%)`,
                boxShadow: `0 10px 30px -5px ${activeTheme.primary}66`
              }}
            >
              <span>{locale === 'ru' ? 'Отправить Бриф Студии' : 'Submit Pitch Brief'}</span>
              <Send className="w-4 h-4" />
            </button>

            <a
              href={`mailto:production@${config.studioName.toLowerCase().replace(/[^a-z0-9]/g, '')}.ai`}
              className="py-4 px-8 rounded-2xl font-mono-code text-xs sm:text-sm text-zinc-300 hover:text-white bg-zinc-900 border border-white/10 hover:border-white/25 flex items-center justify-center gap-2 transition-colors"
            >
              <Mail className="w-4 h-4 text-orange-400" />
              <span>production@{config.studioName.toLowerCase().replace(/[^a-z0-9]/g, '')}.ai</span>
            </a>
          </div>
        </div>

        {/* Middle Navigation & Directory */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 text-xs sm:text-sm font-mono-code">
          {/* Col 1: Studio Mark */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              {isSynthese ? (
                <SyntheseLogo variant="full" glowColor={activeTheme.primary} />
              ) : (
                <>
                  <StudioEmblem
                    geometry={config.logoGeometry}
                    finish={config.logoFinish}
                    size={42}
                    glowColor={activeTheme.primary}
                  />
                  <span className="text-2xl font-extrabold font-display tracking-wider text-white">
                    {config.studioName}
                  </span>
                </>
              )}
            </div>
            <p className="text-zinc-400 max-w-sm text-xs leading-relaxed">
              {locale === 'ru' ? config.taglineRu : config.tagline}
            </p>
            <div className="text-[11px] text-zinc-500">
              ARRI 35 • RED V-Raptor • Houdini 20 • Unreal Engine 5.4 • Custom Generative LoRA
            </div>
          </div>

          {/* Col 2: Hub Locations */}
          <div className="space-y-3">
            <h5 className="font-bold text-white uppercase tracking-wider text-xs">
              {locale === 'ru' ? 'Локации & Хабы' : 'Production Hubs'}
            </h5>
            <ul className="space-y-2 text-zinc-400 text-xs">
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-400" /> London (Soho Studios)
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-400" /> Dubai (Media City)
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-400" /> Tokyo (Shibuya XR Stage)
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-orange-400" /> New York (Broadway VFX)
              </li>
            </ul>
          </div>

          {/* Col 3: Sections */}
          <div className="space-y-3">
            <h5 className="font-bold text-white uppercase tracking-wider text-xs">
              {locale === 'ru' ? 'Навигация' : 'Navigation'}
            </h5>
            <ul className="space-y-2 text-zinc-400 text-xs">
              <li><a href="#services-section" className="hover:text-white transition-colors">{locale === 'ru' ? 'Услуги Студии' : 'Services'}</a></li>
              <li><a href="#cases-section" className="hover:text-white transition-colors">{locale === 'ru' ? 'Кейсы & Шоурилы' : 'Case Studies & Reels'}</a></li>
              <li><a href="#brand-lab-section" className="hover:text-white transition-colors">{locale === 'ru' ? 'ИИ-Брендинг' : 'Brand Lab Generator'}</a></li>
              <li><a href="#calculator-section" className="hover:text-white transition-colors">{locale === 'ru' ? 'Калькулятор Сметы' : 'Production Calculator'}</a></li>
            </ul>
          </div>

          {/* Col 4: Tools & Controls */}
          <div className="space-y-3">
            <h5 className="font-bold text-white uppercase tracking-wider text-xs">
              {locale === 'ru' ? 'Инструменты' : 'Studio Engine'}
            </h5>
            <ul className="space-y-2 text-zinc-400 text-xs">
              <li>
                <button onClick={onOpenCmsDrawer} className="hover:text-white transition-colors flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{locale === 'ru' ? 'CMS Контента' : 'Live Content CMS'}</span>
                </button>
              </li>
              <li>
                <button onClick={onOpenAnalyticsModal} className="hover:text-white transition-colors flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{locale === 'ru' ? 'Аналитика & Авто-бэкап' : 'Analytics & Auto-Backup'}</span>
                </button>
              </li>
              <li>
                <a href="/api/backup/export" className="hover:text-white transition-colors">
                  {locale === 'ru' ? 'Экспорт БД (JSON)' : 'Export DB (JSON)'}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-8 border-t border-white/10 text-xs font-mono-code text-zinc-500 gap-4">
          <div>
            © {new Date().getFullYear()} {config.studioName} Productions. All Global Rights Reserved.
          </div>

          <div className="flex items-center gap-4">
            <span className="text-emerald-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Production Stages Live
            </span>
            <button
              onClick={scrollToTop}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors"
              title="Back to Top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
