import React, { useState } from 'react';
import { Sparkles, Wand2, Copy, Check, Download, Palette, RefreshCw, Layers, ShieldCheck, ArrowRight, Star } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Locale, StudioIdentityConfig, ThemePalette } from '../types';
import { StudioEmblem } from './StudioEmblem';
import { SyntheseLogo } from './SyntheseLogo';
import { THEME_PALETTES } from '../data/initialData';

interface BrandLabProps {
  locale: Locale;
  config: StudioIdentityConfig;
  onUpdateConfig: (newConfig: Partial<StudioIdentityConfig>) => void;
  activeTheme: ThemePalette;
  onSelectTheme: (theme: ThemePalette) => void;
  onTrackEvent?: (type: string, label: string) => void;
}

interface BrandConcept {
  name: string;
  descriptor?: string;
  tagline: string;
  philosophy: string;
  primaryColor: string;
  accentColor: string;
  darkBg: string;
  fontPairing: string;
  logoConcept: string;
  recommendedProjects: string[];
}

export const BrandLab: React.FC<BrandLabProps> = ({
  locale,
  config,
  onUpdateConfig,
  activeTheme,
  onSelectTheme,
  onTrackEvent
}) => {
  const [vibe, setVibe] = useState('Luxury Dark & High-Tech CG');
  const [keywords, setKeywords] = useState('CG, AI Cinematography, Commercial Shoots, International Art Direction');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [copiedKit, setCopiedKit] = useState(false);

  const [generatedConcepts, setGeneratedConcepts] = useState<BrandConcept[]>([
    {
      name: 'synthèse',
      descriptor: 'CG • AI • VIDEO PRODUCTION',
      tagline: locale === 'ru' ? 'CG • AI • VIDEO PRODUCTION — Превращаем внимание аудитории в рекордные результаты' : 'CG • AI • VIDEO PRODUCTION — Turning audience attention into measurable impact',
      philosophy: locale === 'ru' ? 'Синтез кинематографических съемок высшего эшелона, процедурного 3D VFX в Houdini и генеративных диффузионных ИИ-пайплайнов.' : 'The synthesis of live-action cinema shoots, procedural Houdini 3D VFX, and generative AI diffusion pipelines.',
      primaryColor: '#FF5722',
      accentColor: '#FFA000',
      darkBg: '#070709',
      fontPairing: 'Plus Jakarta Sans + Syne + JetBrains Mono',
      logoConcept: 'Geometric Sculpted S Monogram with Grave Accent Slash and 3D Volcanic Magma Shading',
      recommendedProjects: ['Commercial Video Production', 'Generative AI Cinematics', 'Houdini 3D & Automotive CGI']
    },
    {
      name: 'OMNI KINETIC',
      tagline: locale === 'ru' ? 'Синтез кинематографических съемок, CG и генеративного ИИ' : 'Where AI Neural Depth Meets Cinematic Precision',
      philosophy: locale === 'ru' ? 'Премиальный продакшн для глобальных рекламных агентств. Мы берем лучшее от натурных киносъемок и дополняем сложнейшей процедурной графикой.' : 'Next-gen creative studio fusing live-action commercial sets, procedural 3D VFX, and cutting-edge generative AI.',
      primaryColor: '#FF5722',
      accentColor: '#FFA000',
      darkBg: '#070709',
      fontPairing: 'Syne Display + Plus Jakarta Sans',
      logoConcept: 'Obsidian 3D Torus with dynamic magma ember reflections',
      recommendedProjects: ['Commercial Shoots', 'Houdini VFX', 'AI Beauty Key Visuals']
    },
    {
      name: 'SYNAPSE STUDIO',
      tagline: locale === 'ru' ? 'Высокотехнологичный арт-дирекшн мирового уровня' : 'Intelligent Creative Direction for Global Campaigns',
      philosophy: locale === 'ru' ? 'Фокус на концептуальном брендинге и генеративной 3D-графике, бьющей рекорды вовлеченности.' : 'Bridging avant-garde art direction with scalable performance metrics for the world’s most ambitious campaigns.',
      primaryColor: '#9333EA',
      accentColor: '#EC4899',
      darkBg: '#090714',
      fontPairing: 'Space Grotesk + Plus Jakarta',
      logoConcept: 'Refracting Neural Node Lattice with Holographic Sheen',
      recommendedProjects: ['Brand Identity Systems', 'Tech Commercials', 'Interactive XR']
    },
    {
      name: 'VOLT CHROMA',
      tagline: locale === 'ru' ? 'Энергия чистого визуала и бескомпромиссный продакшн' : 'High-Impact Visual Engineering',
      philosophy: locale === 'ru' ? 'Дерзкий визуальный язык для моды, автоиндустрии и luxury-брендов с фотореалистичным рендером.' : 'Bold, high-velocity CGI and hyper-realistic product commercials engineered to turn audience attention into measurable conversion.',
      primaryColor: '#10B981',
      accentColor: '#06B6D4',
      darkBg: '#050E0B',
      fontPairing: 'Cabinet Grotesk + JetBrains Mono',
      logoConcept: 'Prism Octahedron with Chromatic Dispersion',
      recommendedProjects: ['Automotive CGI', 'Luxury Fashion Films', '3D Product Launches']
    }
  ]);

  const handleGenerate = async () => {
    setIsGenerating(true);
    onTrackEvent?.('brand_generate', `Vibe: ${vibe}`);
    try {
      const res = await fetch('/api/brand-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords, vibe, locale })
      });
      const data = await res.json();
      if (data && Array.isArray(data.concepts) && data.concepts.length > 0) {
        setGeneratedConcepts(data.concepts);
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } catch (err) {
      console.error('Failed to generate brand concepts', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const applyConcept = (concept: BrandConcept) => {
    onUpdateConfig({
      studioName: concept.name,
      tagline: concept.tagline,
      taglineRu: concept.tagline,
      heroHeadline: `WE'RE ${concept.name} — CREATIVE CG & AI PRODUCTION STUDIO`,
      heroHeadlineRu: `МЫ ${concept.name} — ВЕДУЩАЯ СТУДИЯ КРЕАТИВНОГО CG И ИИ-ПРОДАКШНА`
    });

    // Find matching theme or create custom
    const matched = THEME_PALETTES.find(p => p.primary.toLowerCase() === concept.primaryColor.toLowerCase());
    if (matched) {
      onSelectTheme(matched);
    }

    confetti({
      particleCount: 80,
      spread: 90,
      origin: { y: 0.5 }
    });

    onTrackEvent?.('brand_applied', `Applied concept ${concept.name}`);
  };

  const copyBrandBook = (concept: BrandConcept, index: number) => {
    const text = `=== ${concept.name} Brand Identity Package ===
Tagline: ${concept.tagline}
Philosophy: ${concept.philosophy}
Palette: Primary ${concept.primaryColor} | Accent ${concept.accentColor} | Canvas ${concept.darkBg}
Typography: ${concept.fontPairing}
3D Logo Concept: ${concept.logoConcept}
Specialties: ${concept.recommendedProjects.join(', ')}
Created via OMNI Studio Brand Engine`;

    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2500);
    onTrackEvent?.('brand_export', `Copied brandbook for ${concept.name}`);
  };

  return (
    <section id="brand-lab-section" className="relative py-24 px-4 sm:px-6 lg:px-12 bg-zinc-950/80 border-t border-b border-white/10">
      {/* Background ambient lighting */}
      <div
        className="absolute top-1/3 right-10 w-96 h-96 rounded-full blur-[120px] pointer-events-none opacity-20"
        style={{ background: activeTheme.primary }}
      />
      <div
        className="absolute bottom-10 left-10 w-96 h-96 rounded-full blur-[140px] pointer-events-none opacity-20"
        style={{ background: activeTheme.accent }}
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono-code bg-orange-500/10 border border-orange-500/30 text-orange-400 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              {locale === 'ru' ? 'ИИ-Лаборатория Брендинга & Айдентики' : 'AI Brand Identity & Naming Engine'}
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display tracking-tight text-white">
              {locale === 'ru' ? 'Создай Свое Уникальное Имя и Стиль' : 'Craft Your Signature Studio Identity'}
            </h2>
            <p className="mt-3 text-zinc-400 max-w-2xl text-base sm:text-lg">
              {locale === 'ru'
                ? 'Генерируйте сильные концепты названий для CG & AI студий, настраивайте 3D-логотипы и мгновенно примеряйте уникальные палитры прямо на сайт.'
                : 'Generate award-winning studio names for CG & AI video production, customize 3D logo emblems, and preview custom color palettes on the fly.'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="generate-names-btn"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="px-6 py-3.5 rounded-xl font-bold text-sm sm:text-base text-white flex items-center gap-2.5 transition-all shadow-lg hover:shadow-orange-500/20 active:scale-95 disabled:opacity-50 cursor-pointer"
              style={{ background: activeTheme.primary }}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  {locale === 'ru' ? 'Генерация концептов...' : 'Generating Concepts...'}
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  {locale === 'ru' ? 'Сгенерировать Новые Идеи' : 'Generate Brand Concepts'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Input Parameters Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5 rounded-2xl bg-zinc-900/60 border border-white/10 mb-12 backdrop-blur-md">
          <div>
            <label className="block text-xs font-mono-code text-zinc-400 mb-1.5">
              {locale === 'ru' ? 'Ключевые направления студии' : 'Studio Focus & Core Pillars'}
            </label>
            <input
              type="text"
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="e.g. CG, AI, Commercials, Houdini, International"
              className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-mono-code text-zinc-400 mb-1.5">
              {locale === 'ru' ? 'Атмосфера и позиционирование' : 'Vibe & Aesthetic Tone'}
            </label>
            <select
              value={vibe}
              onChange={(e) => setVibe(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-black/50 border border-white/15 text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
            >
              <option value="Luxury Dark & High-Tech CG">Luxury Dark & High-Tech CG (Tier-1 Agency)</option>
              <option value="Cybernetic AI & Generative Lab">Cybernetic AI & Generative Lab</option>
              <option value="Cinematic Commercials & Film Directing">Cinematic Commercials & Film Directing</option>
              <option value="Avant-Garde 3D Fashion & Metaverse">Avant-Garde 3D Fashion & Metaverse</option>
              <option value="Monolithic Minimalist Design House">Monolithic Minimalist Design House</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono-code text-zinc-400 mb-1.5">
              {locale === 'ru' ? 'Активная цветовая палитра сайта' : 'Active Site Color Theme'}
            </label>
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {THEME_PALETTES.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => onSelectTheme(theme)}
                  title={theme.name}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${activeTheme.id === theme.id ? 'scale-110 border-white shadow-lg' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  style={{ background: `linear-gradient(135deg, ${theme.primary} 0%, ${theme.accent} 100%)` }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Featured Approved Studio Identity (synthèse) from User's Brand Assets */}
        <div className="mb-16 p-7 sm:p-9 rounded-3xl bg-gradient-to-br from-zinc-900/90 via-zinc-950/95 to-black border border-orange-500/30 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 pb-8 border-b border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono-code bg-orange-500/20 text-orange-400 border border-orange-500/30 mb-3">
                <Star className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                {locale === 'ru' ? 'Утвержденный Бренд & Официальный Логотип' : 'Approved Official Brand Identity Kit'}
              </div>
              <h3 className="text-3xl sm:text-4xl font-extrabold font-display text-white">
                synthèse <span className="text-xs font-mono-code text-zinc-400 ml-2 tracking-widest font-normal uppercase">CG • AI • VIDEO PRODUCTION</span>
              </h3>
              <p className="mt-2 text-zinc-300 text-sm sm:text-base max-w-2xl leading-relaxed">
                {locale === 'ru'
                  ? 'Фирменный стиль на базе премиального темного фона обсидиана, магматического янтарного свечения и геометрии монограммы S̀ с гравис-акцентом.'
                  : 'Signature high-contrast dark aesthetic with obsidian black tones, volcanic amber illumination, and geometric S̀ monogram.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  applyConcept(generatedConcepts[0]);
                }}
                className="px-6 py-3.5 rounded-xl font-bold text-sm text-white flex items-center gap-2 shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                style={{ background: 'linear-gradient(135deg, #FF5722 0%, #EA580C 100%)' }}
              >
                <Check className="w-4 h-4" />
                <span>{locale === 'ru' ? 'Установить как Основной Бренд' : 'Set as Master Studio Brand'}</span>
              </button>

              <button
                onClick={() => {
                  const svgAsset = `<!-- synthèse Master Logo Kit -->\n<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg">\n  <polygon points="32,10 50,28 66,28 48,10" fill="#FFFFFF"/>\n  <path d="M 68 38 C 40 38, 20 48, 20 64 C 20 77, 34 82, 54 85 C 72 88, 80 92, 80 101 C 80 110, 68 116, 50 116 C 30 116, 18 108, 18 97 L 4 97 C 4 116, 24 126, 50 126 C 78 126, 96 115, 96 99 C 96 84, 82 78, 62 75 C 44 72, 36 68, 36 60 C 36 51, 48 46, 64 46 C 80 46, 90 53, 91 63 L 104 63 C 103 47, 88 38, 68 38 Z" fill="#FFFFFF"/>\n</svg>`;
                  navigator.clipboard.writeText(svgAsset);
                  setCopiedKit(true);
                  setTimeout(() => setCopiedKit(false), 2500);
                }}
                className="px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-mono-code text-zinc-300 hover:text-white flex items-center gap-2 transition-colors cursor-pointer"
              >
                {copiedKit ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKit ? (locale === 'ru' ? 'SVG скопирован!' : 'SVG Copied!') : (locale === 'ru' ? 'Копировать SVG Логотипа' : 'Copy Vector SVG')}</span>
              </button>
            </div>
          </div>

          {/* 3 Formats Preview Row (Matching Images 3 & 4) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
            {/* Format 1: Standalone Monogram (Image 4 Left) */}
            <div className="p-6 rounded-2xl bg-black/70 border border-white/10 flex flex-col items-center justify-center text-center group hover:border-orange-500/40 transition-colors">
              <span className="text-[11px] font-mono-code text-zinc-500 uppercase mb-4 tracking-wider">
                {locale === 'ru' ? 'Формат 1: Монограмма S̀' : 'Variant 1: Standalone Monogram'}
              </span>
              <div className="py-4">
                <SyntheseLogo variant="monogram" size={56} glowColor={activeTheme.primary} />
              </div>
              <span className="text-xs text-zinc-400 font-mono-code mt-3">
                {locale === 'ru' ? 'Для фавиконов, водяных знаков и бейджей' : 'For Favicons, Watermarks & Badges'}
              </span>
            </div>

            {/* Format 2: Full Horizontal Lockup (Image 4 Center) */}
            <div className="p-6 rounded-2xl bg-black/70 border border-white/10 flex flex-col items-center justify-center text-center group hover:border-orange-500/40 transition-colors">
              <span className="text-[11px] font-mono-code text-zinc-500 uppercase mb-4 tracking-wider">
                {locale === 'ru' ? 'Формат 2: Полный Локап' : 'Variant 2: Master Horizontal Lockup'}
              </span>
              <div className="py-5">
                <SyntheseLogo variant="full" glowColor={activeTheme.primary} />
              </div>
              <span className="text-xs text-zinc-400 font-mono-code mt-3">
                {locale === 'ru' ? 'Для шапки сайта, титров и бланков' : 'For Navigation, Title Sequences & Pitch Deck'}
              </span>
            </div>

            {/* Format 3: App Icon Badge (Image 4 Right) */}
            <div className="p-6 rounded-2xl bg-black/70 border border-white/10 flex flex-col items-center justify-center text-center group hover:border-orange-500/40 transition-colors">
              <span className="text-[11px] font-mono-code text-zinc-500 uppercase mb-4 tracking-wider">
                {locale === 'ru' ? 'Формат 3: Апп Бейдж' : 'Variant 3: Dark App Icon Badge'}
              </span>
              <div className="py-3">
                <SyntheseLogo variant="badge" size={64} glowColor={activeTheme.primary} />
              </div>
              <span className="text-xs text-zinc-400 font-mono-code mt-3">
                {locale === 'ru' ? 'Для мобильных иконок и аватаров' : 'For Mobile Apps, Platforms & Avatars'}
              </span>
            </div>
          </div>
        </div>

        {/* 3D Logo Customizer Sandbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16 items-center bg-zinc-900/40 p-6 sm:p-8 rounded-3xl border border-white/10">
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-6 bg-black/60 rounded-2xl border border-white/10 relative overflow-hidden">
            <div className="absolute top-3 left-3 text-[11px] font-mono-code text-zinc-400 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full animate-ping" style={{ background: activeTheme.primary }} />
              {locale === 'ru' ? '3D Интерактивный Превьюер' : 'Interactive 3D Emblem'}
            </div>

            <StudioEmblem
              geometry={config.logoGeometry}
              finish={config.logoFinish}
              size={240}
              glowColor={activeTheme.primary}
              interactive={true}
            />

            <p className="mt-4 text-xs font-mono-code text-zinc-400 text-center">
              {config.studioName} • {config.logoGeometry.toUpperCase()} ({config.logoFinish})
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                {locale === 'ru' ? 'Конструктор 3D-Логотипа & Эмблемы' : '3D Logo & Emblem Architecture'}
              </h3>
              <p className="text-sm text-zinc-400">
                {locale === 'ru'
                  ? 'Выберите процедурную геометрию и материал шейдера для эмблемы вашей студии.'
                  : 'Select parametric geometry and shader material for your studio mark.'}
              </p>
            </div>

            {/* Geometry Selectors */}
            <div>
              <label className="block text-xs font-mono-code text-zinc-400 mb-2">
                {locale === 'ru' ? '1. Форма геометрии:' : '1. Geometry Mesh:'}
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {(['torus', 'prism', 'sphere', 'monolith', 'vortex'] as const).map((geom) => (
                  <button
                    key={geom}
                    onClick={() => onUpdateConfig({ logoGeometry: geom })}
                    className={`py-2 px-3 rounded-lg text-xs font-mono-code transition-all capitalize ${config.logoGeometry === geom ? 'bg-white text-black font-bold shadow-lg' : 'bg-black/50 text-zinc-300 border border-white/10 hover:border-white/30'}`}
                  >
                    {geom}
                  </button>
                ))}
              </div>
            </div>

            {/* Material Finish Selectors */}
            <div>
              <label className="block text-xs font-mono-code text-zinc-400 mb-2">
                {locale === 'ru' ? '2. Материал и шейдер:' : '2. Shader Finish:'}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['obsidian', 'chrome', 'gold', 'neon'] as const).map((fin) => (
                  <button
                    key={fin}
                    onClick={() => onUpdateConfig({ logoFinish: fin })}
                    className={`py-2 px-3 rounded-lg text-xs font-mono-code transition-all capitalize ${config.logoFinish === fin ? 'bg-orange-500 text-white font-bold shadow-lg' : 'bg-black/50 text-zinc-300 border border-white/10 hover:border-white/30'}`}
                  >
                    {fin}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  onUpdateConfig({
                    studioName: config.studioName || 'OMNI',
                    tagline: config.tagline
                  });
                  confetti({ particleCount: 50, spread: 60 });
                }}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-mono-code flex items-center gap-2 border border-white/15 transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-green-400" />
                {locale === 'ru' ? 'Применить к сайту' : 'Apply Emblem to Site'}
              </button>
            </div>
          </div>
        </div>

        {/* Generated Concepts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {generatedConcepts.map((concept, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-7 rounded-2xl bg-zinc-900/70 border border-white/10 flex flex-col justify-between hover:border-white/25 transition-all duration-300 group hover:shadow-2xl relative overflow-hidden"
            >
              {/* Card ambient glow corner */}
              <div
                className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none transition-opacity group-hover:opacity-40"
                style={{ background: concept.primaryColor }}
              />

              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-mono-code bg-white/5 border border-white/10 text-zinc-300">
                    CONCEPT #{idx + 1}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full" style={{ background: concept.primaryColor }} />
                    <span className="w-3 h-3 rounded-full" style={{ background: concept.accentColor }} />
                    <span className="w-3 h-3 rounded-full border border-white/30" style={{ background: concept.darkBg }} />
                  </div>
                </div>

                <h3 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-wide group-hover:text-orange-400 transition-colors">
                  {concept.name}
                </h3>
                <p className="text-sm font-mono-code text-orange-400/90 mt-1 mb-3">
                  "{concept.tagline}"
                </p>

                <p className="text-sm text-zinc-300 leading-relaxed mb-4">
                  {concept.philosophy}
                </p>

                {/* Specs Box */}
                <div className="p-3.5 rounded-xl bg-black/50 border border-white/10 space-y-1.5 text-xs font-mono-code text-zinc-400 mb-6">
                  <div className="flex justify-between">
                    <span>Typography:</span>
                    <span className="text-white font-medium">{concept.fontPairing}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>3D Mark:</span>
                    <span className="text-white font-medium truncate max-w-[200px]">{concept.logoConcept}</span>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {concept.recommendedProjects.map((proj, pIdx) => (
                      <span key={pIdx} className="px-2 py-0.5 rounded bg-white/5 text-[11px] text-zinc-300 border border-white/10">
                        {proj}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  id={`apply-concept-${idx}-btn`}
                  onClick={() => applyConcept(concept)}
                  className="flex-1 py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm text-white flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-95 cursor-pointer shadow-md"
                  style={{ background: concept.primaryColor }}
                >
                  <ArrowRight className="w-4 h-4" />
                  {locale === 'ru' ? 'Применить этот Бренд' : 'Apply This Identity'}
                </button>
                <button
                  id={`copy-concept-${idx}-btn`}
                  onClick={() => copyBrandBook(concept, idx)}
                  className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-zinc-200 hover:text-white transition-colors flex items-center justify-center"
                  title="Copy Brand Specifications"
                >
                  {copiedIndex === idx ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
