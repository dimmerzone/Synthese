import React, { useState } from 'react';
import {
  ButtonConfig,
  ContactChannel,
  LeadPayload,
  Locale,
  SiteBrandingConfig,
  SiteButtonsConfig,
  SiteContactsConfig,
  ThemePalette
} from '../types';
import { SyntheseLogo } from './SyntheseLogo';
import { LiquidGlassButton } from './LiquidGlassButton';
import { ArrowRight, Check, Send, MessageSquare, Mail, Phone, Lock } from 'lucide-react';
import { ChapterMarker } from './ChapterMarker';
import { DEFAULT_CTA_ART_IMAGE } from '../data/defaultAssets';
import { sanitizeHref } from '../utils/urlSafety';

interface KineticScaleCtaProps {
  locale: Locale;
  branding: SiteBrandingConfig;
  contacts: SiteContactsConfig;
  buttons: SiteButtonsConfig;
  showFormCard: boolean;
  activeTheme: ThemePalette;
  onTriggerButtonAction: (btn: ButtonConfig) => void;
  onOpenAdmin: () => void;
}

export const KineticScaleCtaSection: React.FC<KineticScaleCtaProps> = ({
  locale,
  branding,
  contacts,
  buttons,
  showFormCard,
  activeTheme,
  onTriggerButtonAction,
  onOpenAdmin
}) => {
  const [brandName, setBrandName] = useState('');
  const [channel, setChannel] = useState<ContactChannel>('telegram');
  const [contactValue, setContactValue] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactValue.trim()) return;

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const payload: LeadPayload = {
        id: 'lead-' + Date.now(),
        createdAt: new Date().toISOString(),
        source: 'footer_express',
        name: brandName.trim() || (locale === 'ru' ? 'Прямой контакт' : 'Direct Inquiry'),
        contactType: channel,
        contactValue: contactValue.trim(),
        service: 'Экспресс-запрос продюсеру',
        budget: 'Обсуждается',
        timeline: 'Стандарт',
        details: `Канал связи: ${channel.toUpperCase()}`,
        locale
      };

      const resp = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!resp.ok) {
        throw new Error('Failed to send message');
      }

      setIsSubmitted(true);
    } catch {
      setErrorMsg(
        locale === 'ru' ? 'Ошибка отправки. Попробуйте ещё раз.' : 'Submission failed. Please retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactCta = buttons.contactCta;
  const contactCtaHref =
    contactCta.action === 'external_url' && contactCta.target
      ? sanitizeHref(contactCta.target)
      : undefined;
  const contactFormSubmit = buttons.contactFormSubmit;

  const visibleSocials = (contacts.socialLinks || []).filter((s) => s.enabled);
  const locationLines = (locale === 'ru' ? contacts.locationRu : contacts.locationEn).split('\n');
  const safeTelegramUrl = sanitizeHref(contacts.telegramUrl, 'https://t.me/synthese_studio');

  return (
    <section
      id="contacts"
      className="relative bg-[#050505] text-[#F5F5F2] pt-24 sm:pt-32 pb-20 px-4 sm:px-8 lg:px-16 overflow-hidden select-none scroll-mt-20"
    >
      {/* Giant Watermark */}
      <div className="absolute top-0 left-0 right-0 h-[650px] sm:h-[720px] flex items-center justify-center pointer-events-none z-0 overflow-hidden">
        <h1 className="text-[19vw] leading-[0.75] font-black tracking-tighter text-white/[0.055] select-none font-display whitespace-nowrap drop-shadow-sm translate-y-12">
          {branding.studioName}
        </h1>
      </div>

      {/* Kinetic Silk Art */}
      <div className="absolute top-0 left-0 right-0 w-full h-[620px] sm:h-[720px] pointer-events-none z-0 overflow-hidden flex items-center justify-center">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[1400px] h-[400px] blur-[160px] rounded-full pointer-events-none opacity-15"
          style={{ backgroundColor: activeTheme.primary }}
        />

        <div
          className="relative w-full h-full flex items-center justify-center"
          style={{
            maskImage:
              'linear-gradient(to bottom, black 0%, black 50%, transparent 95%), radial-gradient(ellipse 95% 85% at 50% 50%, black 40%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, black 0%, black 50%, transparent 95%), radial-gradient(ellipse 95% 85% at 50% 50%, black 40%, transparent 100%)',
            maskComposite: 'intersect',
            WebkitMaskComposite: 'destination-in'
          }}
        >
          <img
            src={DEFAULT_CTA_ART_IMAGE}
            alt="Kinetic laser light streams"
            className="w-full h-full object-cover object-center mix-blend-screen opacity-[0.11] filter contrast-125 brightness-95 scale-100 pointer-events-none"
          />
        </div>
      </div>

      <div className="max-w-7xl w-full mx-auto relative z-10">
        <div className="mb-12 sm:mb-16">
          <ChapterMarker number="06" title={contacts.markerTitle || 'CONTACT'} theme="light" />
        </div>

        {/* Main CTA Split Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center min-h-[380px]">
          <div className={`${showFormCard ? 'lg:col-span-6' : 'lg:col-span-9'} space-y-7 relative`}>
            <div className="absolute -inset-6 -z-10 bg-gradient-to-r from-[#050505]/95 via-[#050505]/80 to-transparent blur-2xl rounded-3xl pointer-events-none" />

            <div className="w-8 h-8">
              <SyntheseLogo
                variant="monogram"
                size={30}
                glowColor={activeTheme.primary}
                studioName={branding.studioName}
                logoMode={branding.logoMode}
                customLogoUrl={branding.customLogoUrl}
              />
            </div>

            <div className="space-y-5">
              <h2 className="text-4xl sm:text-6xl lg:text-[72px] font-bold font-display tracking-[-0.035em] leading-[1.02] drop-shadow-[0_4px_24px_rgba(0,0,0,0.9)]">
                <span className="text-white block font-black">
                  {locale === 'ru' ? contacts.headline1Ru : contacts.headline1En}
                </span>
                <span className="text-white block font-black">
                  {locale === 'ru' ? contacts.headline2Ru : contacts.headline2En}
                </span>
                <span
                  className="block font-black"
                  style={{
                    color: activeTheme.primary,
                    textShadow: `0 0 35px ${activeTheme.primary}55`
                  }}
                >
                  {locale === 'ru' ? contacts.headlineAccent1Ru : contacts.headlineAccent1En}
                </span>
                <span
                  className="block font-black"
                  style={{
                    color: activeTheme.primary,
                    textShadow: `0 0 35px ${activeTheme.primary}55`
                  }}
                >
                  {locale === 'ru' ? contacts.headlineAccent2Ru : contacts.headlineAccent2En}
                </span>
              </h2>

              <p className="text-base sm:text-lg text-[#D0D0CC] font-sans max-w-lg leading-relaxed font-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                {locale === 'ru' ? contacts.subtitleRu : contacts.subtitleEn}
              </p>
            </div>

            {contactCta.enabled && (
              <div className="pt-2">
                <LiquidGlassButton
                  id="cta-discuss-project-btn"
                  href={contactCtaHref}
                  onClick={contactCtaHref ? undefined : () => onTriggerButtonAction(contactCta)}
                  size="md"
                  glowColor={activeTheme.primary}
                  icon={ArrowRight}
                  iconPosition="right"
                  showIndicator
                >
                  <span>{locale === 'ru' ? contactCta.labelRu : contactCta.labelEn}</span>
                </LiquidGlassButton>
              </div>
            )}
          </div>

          {showFormCard && (
            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <div className="w-full max-w-md p-7 sm:p-9 rounded-2xl bg-[#141416]/90 border border-white/10 shadow-2xl backdrop-blur-md">
                <div className="text-left mb-6">
                  <span
                    className="text-xs font-mono-code font-bold uppercase tracking-wider block"
                    style={{ color: activeTheme.primary }}
                  >
                    {locale === 'ru' ? contacts.formSubtitleRu : contacts.formSubtitleEn}
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold font-display text-white mt-1">
                    {locale === 'ru' ? contacts.formTitleRu : contacts.formTitleEn}
                  </h3>
                </div>

                {isSubmitted ? (
                  <div
                    className="p-6 rounded-xl text-center space-y-2 border"
                    style={{
                      backgroundColor: `${activeTheme.primary}18`,
                      borderColor: `${activeTheme.primary}44`
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-full mx-auto flex items-center justify-center"
                      style={{
                        backgroundColor: `${activeTheme.primary}30`,
                        color: activeTheme.primary
                      }}
                    >
                      <Check className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-white">
                      {locale === 'ru' ? 'Сообщение отправлено' : 'Message received'}
                    </h4>
                    <p className="text-xs text-[#A5A5A2]">
                      {locale === 'ru'
                        ? 'Продюсер студии ответит вам в течение рабочего дня.'
                        : 'Our studio producer will reply within one business day.'}
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-mono-code text-[#A5A5A2] uppercase tracking-wider">
                        {locale === 'ru' ? 'Удобный канал связи:' : 'Preferred contact channel:'}
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-black/60 border border-white/10">
                        {(['telegram', 'email', 'phone'] as ContactChannel[]).map((ch) => {
                          const active = channel === ch;
                          return (
                            <button
                              key={ch}
                              type="button"
                              onClick={() => setChannel(ch)}
                              className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-mono-code transition-all cursor-pointer ${
                                active ? 'text-white font-bold' : 'text-[#A5A5A2] hover:text-white hover:bg-white/5'
                              }`}
                              style={
                                active
                                  ? {
                                      backgroundColor: activeTheme.primary,
                                      boxShadow: `0 0 12px ${activeTheme.primary}66`
                                    }
                                  : undefined
                              }
                            >
                              {ch === 'telegram' && <MessageSquare className="w-3.5 h-3.5" />}
                              {ch === 'email' && <Mail className="w-3.5 h-3.5" />}
                              {ch === 'phone' && <Phone className="w-3.5 h-3.5" />}
                              <span>
                                {ch === 'telegram'
                                  ? 'Telegram'
                                  : ch === 'email'
                                  ? 'Email'
                                  : locale === 'ru'
                                  ? 'Тел'
                                  : 'Phone'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <input
                        type="text"
                        placeholder={locale === 'ru' ? 'Ваше имя или бренд' : 'Your name or brand'}
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/15 focus:border-white/40 focus:outline-none text-xs sm:text-sm text-white placeholder-zinc-500 transition-colors font-sans"
                      />
                    </div>

                    <div>
                      <input
                        type={channel === 'email' ? 'email' : channel === 'phone' ? 'tel' : 'text'}
                        required
                        placeholder={
                          channel === 'telegram'
                            ? locale === 'ru'
                              ? '@username или ссылка t.me *'
                              : '@username or t.me link *'
                            : channel === 'email'
                            ? locale === 'ru'
                              ? 'Контактный email *'
                              : 'Contact email *'
                            : locale === 'ru'
                            ? '+375 29 123-45-67 *'
                            : '+1 555 123-4567 *'
                        }
                        value={contactValue}
                        onChange={(e) => setContactValue(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/15 focus:border-white/40 focus:outline-none text-xs sm:text-sm text-white placeholder-zinc-500 transition-colors font-sans"
                      />
                    </div>

                    {errorMsg && (
                      <div className="text-xs font-mono-code text-red-400">{errorMsg}</div>
                    )}

                    {contactFormSubmit.enabled && (
                      <LiquidGlassButton
                        id="form-start-now-btn"
                        type="submit"
                        disabled={isSubmitting}
                        size="md"
                        glowColor={activeTheme.primary}
                        icon={Send}
                        iconPosition="right"
                        className="w-full mt-1 font-medium"
                      >
                        <span>
                          {isSubmitting
                            ? locale === 'ru'
                              ? 'Отправка...'
                              : 'Sending...'
                            : locale === 'ru'
                            ? contactFormSubmit.labelRu
                            : contactFormSubmit.labelEn}
                        </span>
                      </LiquidGlassButton>
                    )}
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Studio Footer */}
        <div className="relative z-20 pt-20 mt-16 border-t border-white/10 bg-[#050505] grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <SyntheseLogo
                variant="full"
                glowColor={activeTheme.primary}
                studioName={branding.studioName}
                descriptor={branding.descriptor}
                logoMode={branding.logoMode}
                customLogoUrl={branding.customLogoUrl}
              />
            </div>
            <p className="text-xs sm:text-sm text-[#A5A5A2] font-sans max-w-sm leading-relaxed">
              {locale === 'ru' ? contacts.footerDescriptionRu : contacts.footerDescriptionEn}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <span className="text-xs font-mono-code text-[#6F6F6B]">{contacts.copyrightText}</span>
              <button
                type="button"
                id="footer-admin-link"
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 text-[11px] font-mono-code text-zinc-600 hover:text-zinc-300 transition-colors cursor-pointer"
                title="Admin CMS"
              >
                <Lock className="w-3 h-3" />
                <span>Admin</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-8 text-xs font-sans">
            {/* Location */}
            <div className="space-y-2.5">
              <span className="font-bold text-white uppercase tracking-wider text-xs block font-mono-code">
                {locale === 'ru' ? 'Локация' : 'Location'}
              </span>
              <p className="text-[#A5A5A2] leading-relaxed text-xs">
                {locationLines.map((line, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <br />}
                    {line}
                  </React.Fragment>
                ))}
              </p>
            </div>

            {/* Social & Portfolio Channels */}
            <div className="space-y-2.5">
              <span className="font-bold text-white uppercase tracking-wider text-xs block font-mono-code">
                {locale === 'ru' ? 'Каналы & Портфолио' : 'Channels & Portfolio'}
              </span>
              <ul className="space-y-2 text-[#A5A5A2] text-xs">
                {visibleSocials.map((soc) => {
                  const safeUrl = sanitizeHref(soc.url, '#');
                  return (
                    <li key={soc.id}>
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white transition-colors flex items-center gap-1.5"
                      >
                        {soc.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Direct Contact */}
            <div className="space-y-2.5">
              <span className="font-bold text-white uppercase tracking-wider text-xs block font-mono-code">
                {locale === 'ru' ? 'Контакты' : 'Contact'}
              </span>
              <div className="space-y-2 text-[#A5A5A2] text-xs">
                {contacts.email && (
                  <div>
                    <a
                      href={sanitizeHref(`mailto:${contacts.email}`, '#')}
                      className="hover:text-white transition-colors font-mono-code break-all"
                    >
                      {contacts.email}
                    </a>
                  </div>
                )}
                {contacts.phone && (
                  <div>
                    <a
                      href={sanitizeHref(`tel:${contacts.phone.replace(/[^\d+]/g, '')}`, '#')}
                      className="hover:text-white transition-colors font-mono-code"
                    >
                      {contacts.phone}
                    </a>
                  </div>
                )}
                {contacts.telegramHandle && (
                  <div>
                    <a
                      href={safeTelegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      {contacts.telegramHandle}
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
