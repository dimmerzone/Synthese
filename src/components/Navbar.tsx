import React, { useState, useEffect, useMemo } from 'react';
import { Menu, X, Globe, ArrowRight, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ButtonConfig,
  Locale,
  SiteBrandingConfig,
  SiteButtonsConfig,
  SiteSectionsVisibility,
  ThemePalette
} from '../types';
import { SyntheseLogo } from './SyntheseLogo';
import { LiquidGlassNav } from './LiquidGlassNav';
import { LiquidGlassButton } from './LiquidGlassButton';
import { sanitizeHref } from '../utils/urlSafety';

interface NavbarProps {
  locale: Locale;
  onToggleLocale: () => void;
  branding: SiteBrandingConfig;
  sections: SiteSectionsVisibility;
  buttons: SiteButtonsConfig;
  activeTheme: ThemePalette;
  onTriggerButtonAction: (btn: ButtonConfig) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  locale,
  onToggleLocale,
  branding,
  sections,
  buttons,
  activeTheme,
  onTriggerButtonAction
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mobileNavItems = useMemo(() => {
    const items = [
      {
        id: 'studio',
        num: '01',
        href: '#studio',
        labelRu: 'О студии',
        labelEn: 'Studio',
        hintRu: 'Подход и философия',
        hintEn: 'Approach & philosophy',
        visible: sections.studio
      },
      {
        id: 'services',
        num: '02',
        href: '#services',
        labelRu: 'Услуги и форматы',
        labelEn: 'Services & Formats',
        hintRu: 'Съёмка, CG, AI',
        hintEn: 'Live shoot, CG & AI',
        visible: sections.services
      },
      {
        id: 'projects',
        num: '03',
        href: '#projects',
        labelRu: 'Проекты',
        labelEn: 'Projects',
        hintRu: 'Портфолио студии',
        hintEn: 'Studio portfolio',
        visible: sections.projects && sections.projectsMobile
      },
      {
        id: 'process',
        num: '04',
        href: '#process',
        labelRu: 'Процесс',
        labelEn: 'Process',
        hintRu: '5 этапов производства',
        hintEn: '5 production stages',
        visible: sections.process
      },
      {
        id: 'brief',
        num: '05',
        href: '#brief',
        labelRu: 'Бриф и смета',
        labelEn: 'Brief & Scope',
        hintRu: 'Калькулятор проекта',
        hintEn: 'Project calculator',
        visible: sections.brief
      },
      {
        id: 'contacts',
        num: '06',
        href: '#contacts',
        labelRu: 'Контакты',
        labelEn: 'Contacts',
        hintRu: 'Связь с продюсером',
        hintEn: 'Direct producer contact',
        visible: sections.contacts
      }
    ];
    return items.filter((item) => item.visible);
  }, [sections]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleMobileNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const id = href.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navCta = buttons.navbarBrief;
  const navCtaLabel = locale === 'ru' ? navCta.labelRu : navCta.labelEn;
  const navCtaHref = navCta.action === 'external_url' && navCta.target ? sanitizeHref(navCta.target) : undefined;

  return (
    <header className="sticky top-0 z-40 w-full bg-zinc-950/90 backdrop-blur-2xl border-b border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 h-[68px] md:h-20 flex items-center justify-between gap-3">
        {/* Left: Studio Logo & Name */}
        <div className="flex items-center shrink-0">
          <a href="#" className="flex items-center gap-3 group origin-left scale-[0.88] sm:scale-100">
            <SyntheseLogo
              variant="full"
              glowColor={activeTheme.primary}
              studioName={branding.studioName}
              descriptor={branding.descriptor}
              logoMode={branding.logoMode}
              customLogoUrl={branding.customLogoUrl}
            />
          </a>
        </div>

        {/* Center: Apple Liquid Glass Navigation Pill Container (Desktop only) */}
        <LiquidGlassNav
          locale={locale}
          activeThemeColor={activeTheme.primary}
          sections={sections}
        />

        {/* Right: Desktop Actions */}
        <div className="hidden md:flex items-center gap-3">
          {buttons.navbarLang.enabled && (
            <button
              id="lang-toggle-btn"
              type="button"
              onClick={onToggleLocale}
              className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono-code text-zinc-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Toggle Language (RU / EN)"
            >
              <Globe className="w-3.5 h-3.5" style={{ color: activeTheme.primary }} />
              <span>{locale.toUpperCase()}</span>
            </button>
          )}

          {navCta.enabled && (
            <LiquidGlassButton
              id="navbar-brief-btn"
              href={navCtaHref}
              onClick={navCtaHref ? undefined : () => onTriggerButtonAction(navCta)}
              size="sm"
              glowColor={activeTheme.primary}
              icon={ArrowRight}
              iconPosition="right"
              showIndicator
            >
              <span>{navCtaLabel}</span>
            </LiquidGlassButton>
          )}
        </div>

        {/* Right: Mobile Controls */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          {buttons.navbarLang.enabled && (
            <button
              id="mobile-lang-toggle-btn"
              type="button"
              onClick={onToggleLocale}
              aria-label={locale === 'ru' ? 'Switch language to English' : 'Переключить язык на русский'}
              className="h-10 px-1 rounded-xl bg-white/[0.06] border border-white/10 inline-flex items-center gap-0.5 text-[11px] font-mono-code font-semibold transition-colors hover:border-white/20 cursor-pointer select-none"
            >
              <span
                className={`px-2 py-1.5 rounded-lg leading-none transition-all ${
                  locale === 'ru' ? 'bg-white/15 text-white shadow-sm' : 'text-zinc-500'
                }`}
              >
                RU
              </span>
              <span
                className={`px-2 py-1.5 rounded-lg leading-none transition-all ${
                  locale === 'en' ? 'bg-white/15 text-white shadow-sm' : 'text-zinc-500'
                }`}
              >
                EN
              </span>
            </button>
          )}

          <button
            id="mobile-menu-btn"
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={locale === 'ru' ? 'Меню навигации' : 'Navigation menu'}
            className={`h-10 px-3.5 rounded-xl border inline-flex items-center gap-2 text-xs font-semibold tracking-tight transition-all duration-200 cursor-pointer select-none ${
              mobileMenuOpen
                ? 'bg-[#FF5A00]/15 border-[#FF5A00]/50 text-white shadow-[0_0_16px_rgba(255,90,0,0.2)]'
                : 'bg-white/[0.08] border-white/15 text-white hover:bg-white/[0.12]'
            }`}
          >
            <span>
              {mobileMenuOpen
                ? locale === 'ru' ? 'Закрыть' : 'Close'
                : locale === 'ru' ? 'Меню' : 'Menu'}
            </span>
            {mobileMenuOpen ? (
              <X className="w-4 h-4" style={{ color: activeTheme.primary }} />
            ) : (
              <Menu className="w-4 h-4 text-zinc-300" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer + Backdrop */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden fixed inset-0 top-[68px] bg-black/65 backdrop-blur-sm z-30"
              aria-hidden="true"
            />

            <motion.nav
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              aria-label={locale === 'ru' ? 'Мобильная навигация' : 'Mobile navigation'}
              className="md:hidden absolute left-0 right-0 top-full z-40 bg-zinc-950/98 backdrop-blur-2xl border-b border-white/10 shadow-[0_24px_48px_rgba(0,0,0,0.85)] px-4 pt-3 pb-5"
            >
              {mobileNavItems.length > 0 && (
                <div className="divide-y divide-white/[0.06] rounded-2xl bg-white/[0.03] border border-white/[0.08] overflow-hidden">
                  {mobileNavItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => handleMobileNavClick(e, item.href)}
                      className="flex items-center justify-between px-4 py-3.5 active:bg-white/[0.06] hover:bg-white/[0.04] transition-colors group"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className="text-[11px] font-mono-code font-bold shrink-0"
                          style={{ color: activeTheme.primary }}
                        >
                          {item.num}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white font-display tracking-tight leading-tight">
                            {locale === 'ru' ? item.labelRu : item.labelEn}
                          </div>
                          <div className="text-[11px] text-zinc-400 font-sans mt-0.5 truncate">
                            {locale === 'ru' ? item.hintRu : item.hintEn}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-white shrink-0 transition-colors" />
                    </a>
                  ))}
                </div>
              )}

              {navCta.enabled && (
                <div className="mt-4">
                  <LiquidGlassButton
                    id="mobile-drawer-brief-btn"
                    href={navCtaHref}
                    onClick={
                      navCtaHref
                        ? () => setMobileMenuOpen(false)
                        : () => {
                            setMobileMenuOpen(false);
                            onTriggerButtonAction(navCta);
                          }
                    }
                    size="md"
                    glowColor={activeTheme.primary}
                    icon={ArrowUpRight}
                    iconPosition="right"
                    showIndicator
                    className="w-full h-[48px] !py-0 text-sm"
                  >
                    <span>{navCtaLabel}</span>
                  </LiquidGlassButton>
                </div>
              )}
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
