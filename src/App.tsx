import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  ButtonConfig,
  CaseStudy,
  Locale,
  SiteStateBundle,
  ThemePalette
} from './types';
import { DEFAULT_SITE_STATE, DEFAULT_THEME_PALETTES } from './data/defaultSiteContent';
import { sanitizeHexColor, sanitizeHref } from './utils/urlSafety';
import { Navbar } from './components/Navbar';
import { KineticHeroSection } from './components/KineticHeroSection';
import { StudioManifestoSection } from './components/StudioManifestoSection';
import { ServicesSection } from './components/ServicesSection';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { ProcessPipelineSection } from './components/ProcessPipelineSection';
import { InteractiveCalculator } from './components/InteractiveCalculator';
import { KineticScaleCtaSection } from './components/KineticScaleCtaSection';
import { BriefModal } from './components/BriefModal';
import { VideoModal } from './components/VideoModal';
import { CaseDetailModal } from './components/CaseDetailModal';
import { ScrollProgressIndicator } from './components/ScrollProgressIndicator';
import { AdminPanel } from './components/AdminPanel';

export function App() {
  const [locale, setLocale] = useState<Locale>('ru');
  const [siteState, setSiteState] = useState<SiteStateBundle>(DEFAULT_SITE_STATE);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
  );
  // Stored strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const [briefModalOpen, setBriefModalOpen] = useState(false);
  const [briefPrefill, setBriefPrefill] = useState<
    { service: string; budget: string; timeline: string } | undefined
  >(undefined);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [activeVideoCase, setActiveVideoCase] = useState<{
    title: string;
    client: string;
    videoUrl: string;
  } | null>(null);
  const [activeDetailCase, setActiveDetailCase] = useState<CaseStudy | null>(null);

  const navigateTo = useCallback((path: '/' | '/admin') => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setIsAdminRoute(path === '/admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setIsAdminRoute(window.location.pathname.startsWith('/admin'));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadSiteState = useCallback(async () => {
    try {
      const res = await fetch('/api/site');
      if (res.ok) {
        const data = (await res.json()) as SiteStateBundle;
        if (data?.content && Array.isArray(data.services) && Array.isArray(data.caseStudies)) {
          setSiteState(data);
        }
      }
    } catch {
      // Fall back smoothly to DEFAULT_SITE_STATE if offline
    }
  }, []);

  useEffect(() => {
    loadSiteState();
  }, [loadSiteState]);

  const trackEvent = useCallback((type: string, label: string) => {
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, label })
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isAdminRoute) {
      trackEvent('page_view', `Visited ${siteState.content.branding.studioName}`);
    }
  }, [isAdminRoute, siteState.content.branding.studioName, trackEvent]);

  const activeTheme: ThemePalette = useMemo(() => {
    const b = siteState.content.branding;
    const preset =
      DEFAULT_THEME_PALETTES.find((p) => p.id === b.activeThemeId) || DEFAULT_THEME_PALETTES[0];
    return {
      ...preset,
      primary: sanitizeHexColor(b.primaryColor, preset.primary),
      accent: sanitizeHexColor(b.accentColor, preset.accent),
      darkBg: sanitizeHexColor(b.darkBgColor, preset.darkBg)
    };
  }, [siteState.content.branding]);

  useEffect(() => {
    const seo = siteState.content.seo;
    const fallbackTitle = `${siteState.content.branding.studioName} | ${siteState.content.branding.descriptor}`;
    const resolvedTitle =
      locale === 'ru' ? seo?.titleRu || fallbackTitle : seo?.titleEn || fallbackTitle;
    const resolvedDesc =
      locale === 'ru' ? seo?.descriptionRu : seo?.descriptionEn;

    document.documentElement.lang = locale;
    document.title = resolvedTitle;

    if (resolvedDesc) {
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta) {
        descMeta.setAttribute('content', resolvedDesc);
      }
    }
  }, [
    locale,
    siteState.content.branding.studioName,
    siteState.content.branding.descriptor,
    siteState.content.seo
  ]);

  const handleToggleLocale = () => {
    const next = locale === 'ru' ? 'en' : 'ru';
    setLocale(next);
    trackEvent('locale_change', `Switched language to ${next.toUpperCase()}`);
  };

  const handleOpenVideo = (study: CaseStudy) => {
    setActiveVideoCase({
      title: locale === 'ru' ? study.titleRu : study.title,
      client: study.client,
      videoUrl: sanitizeHref(study.videoReelUrl, '')
    });
    setVideoModalOpen(true);
    trackEvent('video_reel_watch', `Watched 4K Reel: ${study.title}`);
  };

  const handleWatchHeroShowreel = () => {
    const customUrl = siteState.content.hero.showreelUrl
      ? sanitizeHref(siteState.content.hero.showreelUrl, '')
      : '';
    if (customUrl) {
      setActiveVideoCase({
        title: `${siteState.content.branding.studioName} Showreel`,
        client: siteState.content.branding.descriptor,
        videoUrl: customUrl
      });
      setVideoModalOpen(true);
      trackEvent('video_reel_watch', 'Watched Main Showreel');
      return;
    }
    const firstActiveCase =
      siteState.caseStudies.find((c) => c.enabled !== false && c.videoReelUrl) ||
      siteState.caseStudies[0];
    if (firstActiveCase) {
      handleOpenVideo(firstActiveCase);
    }
  };

  const handleTriggerButtonAction = (btn: ButtonConfig) => {
    if (btn.action === 'watch_reel') {
      handleWatchHeroShowreel();
      return;
    }
    if (btn.action === 'scroll_to') {
      const rawId = (btn.target || '#brief').replace(/^#/, '');
      const el = document.getElementById(rawId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    setBriefPrefill(undefined);
    setBriefModalOpen(true);
    trackEvent('brief_modal_opened', `Button: ${btn.labelRu}`);
  };

  const handleSelectServiceForBrief = (serviceTitle: string) => {
    setBriefPrefill({
      service: serviceTitle,
      budget: '',
      timeline: '3–4 недели'
    });
    setBriefModalOpen(true);
    trackEvent('service_inquiry_opened', `Inquired service: ${serviceTitle}`);
  };

  const handleSelectCaseForBrief = (study: CaseStudy) => {
    setBriefPrefill({
      service: `${study.agencyPartner} (${locale === 'ru' ? study.titleRu : study.title})`,
      budget: '',
      timeline: '3–4 недели'
    });
    setBriefModalOpen(true);
    trackEvent('case_brief_opened', `Inquired case study: ${study.title}`);
  };

  if (isAdminRoute) {
    return (
      <AdminPanel
        siteState={siteState}
        onSiteStateUpdated={(next) => setSiteState(next)}
        onNavigateHome={() => navigateTo('/')}
        adminToken={adminToken}
        onSetAdminToken={setAdminToken}
      />
    );
  }

  const { content, services, caseStudies } = siteState;
  const { sections } = content;

  return (
    <div
      className="min-h-screen bg-black text-white selection:bg-orange-500 selection:text-white font-sans antialiased overflow-x-hidden"
      style={
        {
          '--theme-primary': activeTheme.primary,
          '--theme-accent': activeTheme.accent,
          '--signal-orange': activeTheme.primary
        } as React.CSSProperties
      }
    >
      {/* Top Floating Glow Ambient Aura */}
      <div
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[350px] rounded-full blur-[180px] pointer-events-none opacity-20 z-0 transition-all duration-700"
        style={{ background: activeTheme.primary }}
      />

      {/* Top Fixed Scroll Progress Indicator */}
      {sections.scrollIndicator && (
        <ScrollProgressIndicator
          locale={locale}
          activeThemeColor={activeTheme.primary}
          sectionsVisibility={sections}
        />
      )}

      {/* Navigation Header */}
      <Navbar
        locale={locale}
        onToggleLocale={handleToggleLocale}
        branding={content.branding}
        sections={sections}
        buttons={content.buttons}
        activeTheme={activeTheme}
        onTriggerButtonAction={handleTriggerButtonAction}
      />

      {/* Main Studio Landing Experience */}
      <main className="relative z-10">
        {sections.hero && (
          <KineticHeroSection
            locale={locale}
            hero={content.hero}
            branding={content.branding}
            buttons={content.buttons}
            activeTheme={activeTheme}
            onTriggerButtonAction={handleTriggerButtonAction}
          />
        )}

        {sections.studio && (
          <StudioManifestoSection
            locale={locale}
            studio={content.studio}
            activeTheme={activeTheme}
          />
        )}

        {sections.services && (
          <ServicesSection
            locale={locale}
            services={services}
            formats={content.formats}
            servicesHeader={content.servicesHeader}
            buttons={content.buttons}
            activeTheme={activeTheme}
            onSelectServiceForBrief={handleSelectServiceForBrief}
            onTriggerButtonAction={handleTriggerButtonAction}
          />
        )}

        {sections.projects && (
          <CaseStudiesSection
            locale={locale}
            caseStudies={caseStudies}
            projectsHeader={content.projectsHeader}
            buttons={content.buttons}
            showOnMobile={sections.projectsMobile}
            activeTheme={activeTheme}
            onOpenVideoModal={handleOpenVideo}
            onOpenCaseDetail={(study) => {
              setActiveDetailCase(study);
              trackEvent('case_detail_view', `Opened case details: ${study.title}`);
            }}
            onSelectCaseForBrief={handleSelectCaseForBrief}
          />
        )}

        {sections.process && (
          <ProcessPipelineSection
            locale={locale}
            process={content.process}
            buttons={content.buttons}
            activeTheme={activeTheme}
            onTriggerButtonAction={handleTriggerButtonAction}
          />
        )}

        {sections.brief && (
          <InteractiveCalculator
            locale={locale}
            activeTheme={activeTheme}
            briefHeader={content.briefHeader}
            calculator={content.calculator}
            buttons={content.buttons}
            onTrackEvent={trackEvent}
          />
        )}

        {sections.contacts && (
          <KineticScaleCtaSection
            locale={locale}
            branding={content.branding}
            contacts={content.contacts}
            buttons={content.buttons}
            showFormCard={sections.contactFormCard}
            activeTheme={activeTheme}
            onTriggerButtonAction={handleTriggerButtonAction}
            onOpenAdmin={() => navigateTo('/admin')}
          />
        )}
      </main>

      {/* 4K Reel Video Player Modal */}
      {activeVideoCase && (
        <VideoModal
          isOpen={videoModalOpen}
          onClose={() => setVideoModalOpen(false)}
          title={activeVideoCase.title}
          client={activeVideoCase.client}
          videoUrl={activeVideoCase.videoUrl}
          glowColor={activeTheme.primary}
        />
      )}

      {/* Rich Detailed Case Study Modal */}
      <CaseDetailModal
        isOpen={Boolean(activeDetailCase)}
        onClose={() => setActiveDetailCase(null)}
        study={activeDetailCase}
        locale={locale}
        activeTheme={activeTheme}
        onDiscussCase={handleSelectCaseForBrief}
      />

      {/* Project Brief Submission Modal */}
      <BriefModal
        isOpen={briefModalOpen}
        onClose={() => setBriefModalOpen(false)}
        locale={locale}
        activeTheme={activeTheme}
        services={services}
        formats={content.calculator.formats}
        prefillData={briefPrefill}
        onSuccess={() => {
          trackEvent(
            'lead_submitted',
            `Submitted brief for ${briefPrefill?.service || 'General Inquiry'}`
          );
        }}
      />
    </div>
  );
}

export default App;
