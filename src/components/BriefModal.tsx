import React, { useState, useEffect, useMemo } from 'react';
import { X, Send, CheckCircle2, ShieldCheck, Sparkles, Clock, FileCheck2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  CalculatorFormatConfig,
  LeadPayload,
  Locale,
  ServiceItem,
  ThemePalette
} from '../types';
import { LiquidGlassButton } from './LiquidGlassButton';

interface BriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  activeTheme: ThemePalette;
  services?: ServiceItem[];
  formats?: CalculatorFormatConfig[];
  prefillData?: { service: string; budget: string; timeline: string };
  onSuccess?: () => void;
}

const BRIEF_DRAFT_KEY = 'synthese_brief_draft_v1';

export const BriefModal: React.FC<BriefModalProps> = ({
  isOpen,
  onClose,
  locale,
  activeTheme,
  services = [],
  formats = [],
  prefillData,
  onSuccess
}) => {
  const [name, setName] = useState(() => {
    try {
      const saved = localStorage.getItem(BRIEF_DRAFT_KEY);
      if (saved) return JSON.parse(saved).name || '';
    } catch {}
    return '';
  });

  const [contact, setContact] = useState(() => {
    try {
      const saved = localStorage.getItem(BRIEF_DRAFT_KEY);
      if (saved) return JSON.parse(saved).contact || '';
    } catch {}
    return '';
  });

  const [company, setCompany] = useState(() => {
    try {
      const saved = localStorage.getItem(BRIEF_DRAFT_KEY);
      if (saved) return JSON.parse(saved).company || '';
    } catch {}
    return '';
  });

  const [service, setService] = useState(() => {
    try {
      const saved = localStorage.getItem(BRIEF_DRAFT_KEY);
      if (saved) return JSON.parse(saved).service || 'Рекламный / имиджевый фильм';
    } catch {}
    return 'Рекламный / имиджевый фильм';
  });

  const [budget, setBudget] = useState(() => {
    try {
      const saved = localStorage.getItem(BRIEF_DRAFT_KEY);
      if (saved) return JSON.parse(saved).budget || '';
    } catch {}
    return '';
  });

  const [timeline, setTimeline] = useState(() => {
    try {
      const saved = localStorage.getItem(BRIEF_DRAFT_KEY);
      if (saved) return JSON.parse(saved).timeline || '3–4 недели';
    } catch {}
    return '3–4 недели';
  });

  const [details, setDetails] = useState(() => {
    try {
      const saved = localStorage.getItem(BRIEF_DRAFT_KEY);
      if (saved) return JSON.parse(saved).details || '';
    } catch {}
    return '';
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectOptions = useMemo(() => {
    const opts: string[] = [];
    for (const s of services) {
      if (s.enabled === false) continue;
      const lbl = locale === 'ru' ? s.titleRu : s.title;
      if (lbl && !opts.includes(lbl)) opts.push(lbl);
    }
    for (const f of formats) {
      if (f.enabled === false) continue;
      const lbl = locale === 'ru' ? f.labelRu : f.labelEn;
      if (lbl && !opts.includes(lbl)) opts.push(lbl);
    }
    if (service && !opts.includes(service)) {
      opts.unshift(service);
    }
    return opts;
  }, [services, formats, service, locale]);

  useEffect(() => {
    if (name || contact || company || details || budget) {
      try {
        localStorage.setItem(
          BRIEF_DRAFT_KEY,
          JSON.stringify({ name, contact, company, service, budget, timeline, details })
        );
      } catch {}
    }
  }, [name, contact, company, service, budget, timeline, details]);

  useEffect(() => {
    if (prefillData?.service) setService(prefillData.service);
    if (prefillData?.timeline) setTimeline(prefillData.timeline);
    if (prefillData?.budget !== undefined) setBudget(prefillData.budget);
  }, [prefillData]);

  useEffect(() => {
    if (isOpen) {
      setIsSubmitted(false);
      setErrorMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const trimmedContact = contact.trim();
      const contactType =
        trimmedContact.includes('@') && !trimmedContact.startsWith('@')
          ? 'email'
          : trimmedContact.startsWith('@') || trimmedContact.toLowerCase().includes('t.me')
          ? 'telegram'
          : 'phone';

      const leadPayload: LeadPayload = {
        id: 'lead-' + Date.now(),
        createdAt: new Date().toISOString(),
        source: 'brief_modal',
        name: name.trim(),
        company: company.trim(),
        contactType,
        contactValue: trimmedContact,
        service,
        budget: budget || 'Не указан',
        timeline,
        details,
        locale
      };

      const resp = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadPayload)
      });

      if (!resp.ok) {
        throw new Error('Failed to submit');
      }

      try {
        localStorage.removeItem(BRIEF_DRAFT_KEY);
      } catch {}

      setIsSubmitted(true);
      confetti({ particleCount: 50, spread: 60 });
      onSuccess?.();
    } catch {
      setErrorMsg(
        locale === 'ru'
          ? 'Ошибка при отправке брифа. Попробуйте ещё раз.'
          : 'Failed to submit brief. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="brief-submission-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-zinc-950 border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ background: activeTheme.primary }}
        />

        <div className="flex justify-between items-center pb-6 border-b border-white/10 relative z-10">
          <div>
            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono-code mb-1 border"
              style={{
                backgroundColor: `${activeTheme.primary}18`,
                color: activeTheme.primary,
                borderColor: `${activeTheme.primary}44`
              }}
            >
              <Sparkles className="w-3 h-3" />
              {locale === 'ru' ? 'Бриф проекта' : 'Project brief'}
            </div>
            <h3 className="text-xl sm:text-2xl font-bold font-sans text-white">
              {locale === 'ru' ? 'Расскажите о задаче' : 'Tell us about your project'}
            </h3>
          </div>
          <button
            id="close-brief-modal-btn"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="py-12 text-center space-y-4">
            <div
              className="w-16 h-16 rounded-full mx-auto flex items-center justify-center text-white shadow-xl"
              style={{ background: activeTheme.primary }}
            >
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-2xl font-bold text-white">
              {locale === 'ru' ? 'Бриф успешно отправлен' : 'Brief successfully sent'}
            </h4>
            <p className="text-sm text-zinc-300 max-w-md mx-auto leading-relaxed">
              {locale === 'ru'
                ? 'Спасибо за обращение! Мы изучим задачу и свяжемся с вами в течение рабочего дня для предметного обсуждения.'
                : 'Thank you! We will review your project details and reach out within one business day.'}
            </p>
            <button
              onClick={onClose}
              className="mt-6 px-6 py-2.5 rounded-xl bg-white text-black font-medium text-sm hover:bg-zinc-200 transition-colors cursor-pointer"
            >
              {locale === 'ru' ? 'Закрыть' : 'Close'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4 relative z-10 text-xs sm:text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                  {locale === 'ru' ? 'Ваше имя *' : 'Your name *'}
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={locale === 'ru' ? 'Александр' : 'Alexander'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                  {locale === 'ru' ? 'Email, Telegram или телефон *' : 'Email, Telegram or phone *'}
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="name@brand.com / @username / +375..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500 font-sans"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                  {locale === 'ru' ? 'Бренд / Компания' : 'Brand / Company'}
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={locale === 'ru' ? 'Название бренда' : 'Brand name'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500 font-sans"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                  {locale === 'ru' ? 'Направление' : 'Format'}
                </label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white focus:outline-none focus:border-orange-500 font-mono-code text-xs"
                >
                  {selectOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                  {locale === 'ru' ? 'Ориентир по бюджету (BYN / $ / ₽)' : 'Budget guidance (BYN / $ / ₽)'}
                </label>
                <input
                  type="text"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  placeholder={locale === 'ru' ? '25 – 60 тыс. BYN / $10k / 900 тыс. ₽' : '$10k – $25k / To discuss'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code focus:outline-none focus:border-orange-500 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                  {locale === 'ru' ? 'Предполагаемые сроки' : 'Estimated timeline'}
                </label>
                <input
                  type="text"
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="3–4 недели"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white font-mono-code focus:outline-none focus:border-orange-500 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                {locale === 'ru' ? 'Краткое описание задачи' : 'Project description'}
              </label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder={
                  locale === 'ru'
                    ? 'Опишите продукт, контекст задачи, ключевые пожелания по визуальному стилю...'
                    : 'Describe the product, core task, brand goals, or visual preferences...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/15 text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500 font-sans"
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 font-mono-code">
                {errorMsg}
              </div>
            )}

            <div className="pt-2">
              <LiquidGlassButton
                id="send-final-brief-btn"
                type="submit"
                disabled={isSubmitting}
                size="lg"
                glowColor={activeTheme.primary}
                icon={Send}
                iconPosition="right"
                className="w-full !py-3.5 font-medium"
              >
                <span>
                  {isSubmitting
                    ? locale === 'ru'
                      ? 'Отправка брифа...'
                      : 'Submitting brief...'
                    : locale === 'ru'
                    ? 'Отправить бриф'
                    : 'Submit brief'}
                </span>
              </LiquidGlassButton>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
              <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white/5 text-[11px] font-mono-code text-zinc-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>{locale === 'ru' ? 'NDA по умолчанию' : 'Mutual NDA'}</span>
              </div>
              <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white/5 text-[11px] font-mono-code text-zinc-300">
                <Clock className="w-3.5 h-3.5 flex-shrink-0" style={{ color: activeTheme.primary }} />
                <span>{locale === 'ru' ? 'Ответ за 2 часа' : 'Reply within 2h'}</span>
              </div>
              <div className="flex items-center gap-1.5 p-2 rounded-xl bg-white/5 text-[11px] font-mono-code text-zinc-300">
                <FileCheck2 className="w-3.5 h-3.5 flex-shrink-0" style={{ color: activeTheme.primary }} />
                <span>{locale === 'ru' ? 'Официальный договор' : 'Official contract'}</span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
