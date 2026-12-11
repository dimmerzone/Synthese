import React from 'react';
import { ArrowRight, Play, Sparkles, TrendingUp, ShieldCheck, Film, Award, CheckCircle2 } from 'lucide-react';
import { Locale, StudioIdentityConfig, ThemePalette } from '../types';
import { StudioEmblem } from './StudioEmblem';
import { SyntheseLogo } from './SyntheseLogo';
import { CLIENT_LOGOS } from '../data/initialData';

interface HeroSectionProps {
  locale: Locale;
  config: StudioIdentityConfig;
  activeTheme: ThemePalette;
  onOpenBriefModal: () => void;
  onOpenBrandLab: () => void;
  onWatchReel: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  locale,
  config,
  activeTheme,
  onOpenBriefModal,
  onOpenBrandLab,
  onWatchReel
}) => {
  const isSynthese = config.studioName.toLowerCase().includes('synth');

  return (
    <section className="relative min-h-[90vh] flex flex-col justify-center items-center pt-10 pb-20 px-4 sm:px-6 lg:px-12 overflow-hidden">
      {/* Background Volcanic Ember Radial Glow from Screenshot */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] sm:w-[900px] h-[550px] rounded-full blur-[140px] pointer-events-none opacity-40 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${activeTheme.primary} 0%, ${activeTheme.accent} 40%, rgba(0,0,0,0) 75%)`
        }}
      />

      {/* Floating Hero Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="max-w-7xl w-full mx-auto relative z-10 flex flex-col items-center">
        {/* Top Badges Row (as seen in screenshot) */}
        <div className="w-full grid grid-cols-1 md:grid-cols-3 items-center gap-6 mb-6">
          {/* Left Hero Badge */}
          <div className="hidden md:block text-left p-4 rounded-2xl bg-zinc-950/60 border border-white/10 backdrop-blur-md max-w-xs">
            <span className="text-[11px] font-mono-code text-orange-400 uppercase font-bold tracking-wider block mb-1">
              PERFORMANCE CAMPAIGNS
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {locale === 'ru'
                ? 'Мультиплатформенные съемки для TV, соцсетей и 3D-экранов с международным арт-дирекшном.'
                : 'Multi-platform execution across TV commercials, social AI, and brand assets.'}
            </p>
          </div>

          {/* Center 3D Visual */}
          <div className="flex flex-col items-center justify-center relative">
            {isSynthese ? (
              <SyntheseLogo
                variant="hero3d"
                size={300}
                glowColor={activeTheme.primary}
                interactive={true}
              />
            ) : (
              <StudioEmblem
                geometry={config.logoGeometry}
                finish={config.logoFinish}
                size={290}
                glowColor={activeTheme.primary}
                interactive={true}
              />
            )}

            {/* Floating 33% Conversion Pill (from screenshot) */}
            <div className="absolute -bottom-2 -left-4 sm:left-4 z-20 px-3.5 py-1.5 rounded-xl bg-zinc-900/90 border border-white/20 text-white shadow-2xl backdrop-blur-md flex items-center gap-2">
              <span className="text-sm font-extrabold text-orange-400 font-mono-code">+33%</span>
              <span className="text-[11px] text-zinc-300 font-mono-code">
                {locale === 'ru' ? 'Рост Конверсии' : 'Conversion Boost'}
              </span>
            </div>
          </div>

          {/* Right Hero Badge */}
          <div className="hidden md:block text-right p-4 rounded-2xl bg-zinc-950/60 border border-white/10 backdrop-blur-md max-w-xs ml-auto">
            <span className="text-[11px] font-mono-code text-orange-400 uppercase font-bold tracking-wider block mb-1">
              CG & AI CINEMATOGRAPHY
            </span>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {locale === 'ru'
                ? 'Превращаем внимание аудитории в рекордные бизнес-результаты и победы на фестивалях.'
                : 'Turning customer attention into market leadership, engagement, and viral retention.'}
            </p>
          </div>
        </div>

        {/* Big Studio Name Typography (synthèse / OMNI / KINETIC) */}
        <div className="text-center my-4">
          <h1 className={`text-6xl sm:text-8xl lg:text-9xl font-extrabold font-display tracking-tight text-white drop-shadow-[0_20px_40px_rgba(0,0,0,0.9)] select-none ${isSynthese ? 'lowercase font-sans' : 'uppercase'}`}>
            {config.studioName}
          </h1>
          <div className="text-xs sm:text-sm font-mono-code tracking-[0.3em] text-orange-400 uppercase mt-2 font-bold">
            {config.descriptor || 'CG • AI • VIDEO PRODUCTION'}
          </div>
        </div>

        {/* Central Agency Tagline Banner (Matching Screenshot) */}
        <div className="max-w-4xl text-center mt-6 mb-8 px-4">
          <p className="text-sm sm:text-base lg:text-lg font-semibold tracking-wide text-zinc-300 uppercase leading-relaxed font-sans">
            {locale === 'ru' ? config.taglineRu : config.tagline}
          </p>
        </div>

        {/* Call to Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <button
            id="hero-book-shoot-btn"
            onClick={onOpenBriefModal}
            className="px-8 py-4 rounded-2xl font-bold text-sm sm:text-base text-white flex items-center gap-3 transition-transform hover:scale-105 active:scale-95 shadow-2xl cursor-pointer"
            style={{
              background: `linear-gradient(135deg, ${activeTheme.primary} 0%, #ea580c 100%)`,
              boxShadow: `0 10px 30px -5px ${activeTheme.primary}77`
            }}
          >
            <span>{locale === 'ru' ? 'Запустить Продакшн / Бриф' : 'Commission a Production'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            id="hero-watch-reel-btn"
            onClick={onWatchReel}
            className="px-7 py-4 rounded-2xl font-bold text-sm sm:text-base text-white bg-zinc-900/90 hover:bg-zinc-800 border border-white/15 flex items-center gap-2.5 backdrop-blur-md transition-all active:scale-95 cursor-pointer shadow-lg"
          >
            <Play className="w-4 h-4 text-orange-400 fill-current" />
            <span>{locale === 'ru' ? 'Смотреть Showreel 4K' : 'Watch 4K Showreel'}</span>
          </button>

          <button
            id="hero-brand-lab-btn"
            onClick={onOpenBrandLab}
            className="px-5 py-4 rounded-2xl font-mono-code text-xs sm:text-sm text-zinc-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span>{locale === 'ru' ? 'Подобрать название студии' : 'Studio Naming Engine'}</span>
          </button>
        </div>

        {/* Client Logos / Agency Partners Marquee (from screenshot) */}
        <div className="w-full pt-8 pb-12 border-t border-white/10">
          <div className="text-center text-xs font-mono-code text-zinc-500 uppercase tracking-widest mb-6">
            {locale === 'ru' ? 'НАМ ДОВЕРЯЮТ МЕЖДУНАРОДНЫЕ БРЕНДЫ И СЕТЕВЫЕ АГЕНТСТВА' : 'TRUSTED BY GLOBAL BRANDS & NETWORK AGENCIES'}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-75 hover:opacity-100 transition-opacity">
            {CLIENT_LOGOS.map((client, idx) => (
              <div key={idx} className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors">
                <span className="text-base sm:text-lg font-extrabold font-display tracking-wider">
                  {client.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Stats Feature Block (as seen in screenshot: "WE'RE A LEADING DIGITAL MARKETING/CG AGENCY" 90%, 79%, 95%) */}
        <div className="w-full mt-8 p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-zinc-900/70 to-zinc-950/90 border border-white/10 relative overflow-hidden backdrop-blur-xl">
          {/* Subtle Ambient Glow */}
          <div
            className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{ background: activeTheme.primary }}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono-code bg-orange-500/10 text-orange-400 border border-orange-500/30">
                <Award className="w-3.5 h-3.5" />
                {locale === 'ru' ? 'Арт-Дирекшн Международного Класса' : 'International Tier-1 Art Direction'}
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-display text-white tracking-tight leading-tight">
                {locale === 'ru' ? config.heroHeadlineRu : config.heroHeadline}
              </h2>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                {locale === 'ru'
                  ? 'Мы не просто создаем красивую графику. Мы разрабатываем концептуальные визуальные стратегии, которые трансформируют отношение зрителя к бренду и привлекают премиальных клиентов.'
                  : 'Customers don’t choose instantly. Our cross-platform CG and generative AI storytelling guides prospects through the funnel and drives monumental buying decisions.'}
              </p>
            </div>

            {/* Metric Counters (90%, 79%, 95%) */}
            <div className="lg:col-span-6 grid grid-cols-3 gap-4 sm:gap-6 border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0 lg:pl-8">
              <div className="space-y-1">
                <div className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight">
                  90%
                </div>
                <div className="text-xs sm:text-sm font-mono-code text-orange-400">
                  {locale === 'ru' ? 'Вовлеченность' : 'Engagement Rate'}
                </div>
                <p className="text-[11px] text-zinc-500 hidden sm:block">
                  {locale === 'ru' ? 'Выше бенчмарка индустрии' : 'Social & Broadcast lift'}
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight">
                  79%
                </div>
                <div className="text-xs sm:text-sm font-mono-code text-orange-400">
                  {locale === 'ru' ? 'Рост Конверсии' : 'Conversion Lift'}
                </div>
                <p className="text-[11px] text-zinc-500 hidden sm:block">
                  {locale === 'ru' ? 'Для коммерческих кампаний' : 'Commercial direct-action'}
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight">
                  95%
                </div>
                <div className="text-xs sm:text-sm font-mono-code text-orange-400">
                  {locale === 'ru' ? 'Узнаваемость' : 'Brand Retention'}
                </div>
                <p className="text-[11px] text-zinc-500 hidden sm:block">
                  {locale === 'ru' ? 'Запоминаемость визуала' : 'Top-of-mind recall'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
