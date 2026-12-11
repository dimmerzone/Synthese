import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Send,
  CheckCircle2,
  Upload,
  Paperclip,
  X,
  FileText,
  Image as ImageIcon,
  ShieldCheck,
  Clock,
  FileCheck2,
  Check,
  RotateCcw,
  Calculator
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  CalculatorSettings,
  CurrencyCode,
  LeadPayload,
  Locale,
  SiteBriefHeaderConfig,
  SiteButtonsConfig,
  ThemePalette
} from '../types';
import { LiquidGlassButton } from './LiquidGlassButton';
import { ChapterMarker } from './ChapterMarker';
import { BynSign } from './BynSign';

interface AttachedFile {
  id: string;
  name: string;
  size: string;
  type: string;
}

interface InteractiveCalculatorProps {
  locale: Locale;
  activeTheme: ThemePalette;
  briefHeader: SiteBriefHeaderConfig;
  calculator: CalculatorSettings;
  buttons: SiteButtonsConfig;
  onTrackEvent?: (type: string, label: string) => void;
}

const CALC_DRAFT_KEY = 'synthese_calculator_draft_v1';

function formatNumberSpaced(val: number): string {
  return val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export const InteractiveCalculator: React.FC<InteractiveCalculatorProps> = ({
  locale,
  activeTheme,
  briefHeader,
  calculator,
  buttons,
  onTrackEvent
}) => {
  const enabledCurrencies: CurrencyCode[] =
    calculator.enabledCurrencies && calculator.enabledCurrencies.length > 0
      ? calculator.enabledCurrencies
      : ['BYN', 'USD', 'RUB'];

  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(CALC_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved).currency as CurrencyCode;
        if (enabledCurrencies.includes(parsed)) return parsed;
      }
    } catch {}
    return enabledCurrencies.includes(calculator.defaultCurrency)
      ? calculator.defaultCurrency
      : enabledCurrencies[0];
  });

  useEffect(() => {
    if (!enabledCurrencies.includes(currency)) {
      setCurrency(enabledCurrencies[0]);
    }
  }, [enabledCurrencies, currency]);

  const formatsList = useMemo(
    () => (calculator.formats || []).filter((f) => f.enabled !== false),
    [calculator.formats]
  );

  const [format, setFormat] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CALC_DRAFT_KEY);
      if (saved) return JSON.parse(saved).format || formatsList[0]?.labelRu || 'Рекламный / имиджевый фильм';
    } catch {}
    return formatsList[0]?.labelRu || 'Рекламный / имиджевый фильм';
  });

  const [timeline, setTimeline] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CALC_DRAFT_KEY);
      if (saved) return JSON.parse(saved).timeline || '3–4 недели (оптимально)';
    } catch {}
    return '3–4 недели (оптимально)';
  });

  const [budgetTierId, setBudgetTierId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CALC_DRAFT_KEY);
      if (saved) return JSON.parse(saved).budgetTierId || '';
    } catch {}
    return '';
  });

  const [details, setDetails] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CALC_DRAFT_KEY);
      if (saved) return JSON.parse(saved).details || '';
    } catch {}
    return '';
  });

  const [name, setName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CALC_DRAFT_KEY);
      if (saved) return JSON.parse(saved).name || '';
    } catch {}
    return '';
  });

  const [email, setEmail] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CALC_DRAFT_KEY);
      if (saved) return JSON.parse(saved).email || '';
    } catch {}
    return '';
  });

  const [telegram, setTelegram] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CALC_DRAFT_KEY);
      if (saved) return JSON.parse(saved).telegram || '';
    } catch {}
    return '';
  });

  const [phone, setPhone] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(CALC_DRAFT_KEY);
      if (saved) return JSON.parse(saved).phone || '';
    } catch {}
    return '';
  });

  const [hasSavedDraft, setHasSavedDraft] = useState<boolean>(() => {
    try {
      return Boolean(localStorage.getItem(CALC_DRAFT_KEY));
    } catch {
      return false;
    }
  });

  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const timelinesList = [
    { id: 'urgent', labelRu: '1.5–2 недели (срочно)', labelEn: '1.5–2 weeks (urgent)', multiplier: 1.25, noteRu: 'Срочный продакшн (+25%)', noteEn: 'Rush production (+25%)' },
    { id: 'standard', labelRu: '3–4 недели (оптимально)', labelEn: '3–4 weeks (optimal)', multiplier: 1.0, noteRu: 'Оптимальный график', noteEn: 'Optimal schedule' },
    { id: 'expanded', labelRu: '1–2 месяца', labelEn: '1–2 months', multiplier: 1.1, noteRu: 'Расширенный пакет и версии (+10%)', noteEn: 'Extended deliverables (+10%)' },
    { id: 'flexible', labelRu: 'Сроки гибкие', labelEn: 'Flexible timeline', multiplier: 0.95, noteRu: 'Гибкое планирование (−5%)', noteEn: 'Flexible scheduling (−5%)' }
  ];

  const budgetsByCurrency: Record<CurrencyCode, { id: string; labelRu: string; labelEn: string; hasByn?: boolean }[]> = {
    BYN: [
      { id: 'tier1', labelRu: 'До 10 тыс.', labelEn: '< 10k', hasByn: true },
      { id: 'tier2', labelRu: '10 – 25 тыс.', labelEn: '10k – 25k', hasByn: true },
      { id: 'tier3', labelRu: '25 – 60 тыс.', labelEn: '25k – 60k', hasByn: true },
      { id: 'tier4', labelRu: '60 тыс.+', labelEn: '60k+', hasByn: true },
      { id: 'tbd', labelRu: 'Обсуждается / не определён', labelEn: 'To be discussed', hasByn: false }
    ],
    USD: [
      { id: 'tier1', labelRu: 'До $3 000', labelEn: '< $3,000' },
      { id: 'tier2', labelRu: '$3 000 – $8 000', labelEn: '$3k – $8k' },
      { id: 'tier3', labelRu: '$8 000 – $18 000', labelEn: '$8k – $18k' },
      { id: 'tier4', labelRu: '$18 000+', labelEn: '$18,000+' },
      { id: 'tbd', labelRu: 'Обсуждается / не определён', labelEn: 'To be discussed' }
    ],
    RUB: [
      { id: 'tier1', labelRu: 'До 300 тыс. ₽', labelEn: '< 300k ₽' },
      { id: 'tier2', labelRu: '300 – 750 тыс. ₽', labelEn: '300k – 750k ₽' },
      { id: 'tier3', labelRu: '750 тыс. – 1.8 млн ₽', labelEn: '750k – 1.8M ₽' },
      { id: 'tier4', labelRu: '1.8 млн+ ₽', labelEn: '1.8M+ ₽' },
      { id: 'tbd', labelRu: 'Обсуждается / не определён', labelEn: 'To be discussed' }
    ]
  };

  const budgetsList = budgetsByCurrency[currency];
  const selectedBudgetObj = budgetsList.find((b) => b.id === budgetTierId);
  const budget = selectedBudgetObj
    ? `${locale === 'ru' ? selectedBudgetObj.labelRu : selectedBudgetObj.labelEn}${selectedBudgetObj.hasByn ? ' BYN' : ''}`
    : '';

  const convertFromUsd = (usdAmount: number, targetCurrency: CurrencyCode): number => {
    const rate =
      targetCurrency === 'BYN'
        ? calculator.rates?.BYN || 3.25
        : targetCurrency === 'RUB'
        ? calculator.rates?.RUB || 95
        : 1;
    const roundStep = targetCurrency === 'RUB' ? 10000 : 500;
    return Math.round((usdAmount * rate) / roundStep) * roundStep;
  };

  const formatRangeText = (minUsd: number, maxUsd: number, targetCurrency: CurrencyCode): string => {
    const minVal = convertFromUsd(minUsd, targetCurrency);
    const maxVal = convertFromUsd(maxUsd, targetCurrency);
    if (targetCurrency === 'USD') {
      return `$${formatNumberSpaced(minVal)} – $${formatNumberSpaced(maxVal)}`;
    }
    if (targetCurrency === 'RUB') {
      return `${formatNumberSpaced(minVal)} – ${formatNumberSpaced(maxVal)} ₽`;
    }
    return `${formatNumberSpaced(minVal)} – ${formatNumberSpaced(maxVal)} BYN`;
  };

  const liveEstimate = useMemo(() => {
    const fallbackFormat = formatsList[0] || {
      id: 'commercial_film',
      labelRu: 'Рекламный / имиджевый фильм',
      labelEn: 'Commercial / Brand film',
      minUsd: 8000,
      maxUsd: 18000,
      enabled: true
    };
    const matchedFormat =
      formatsList.find((f) => f.labelRu === format || f.labelEn === format) || fallbackFormat;
    const matchedTimeline =
      timelinesList.find(
        (t) =>
          t.labelRu === timeline ||
          t.labelEn === timeline ||
          (timeline === '3–4 недели' && t.id === 'standard')
      ) || timelinesList[1];

    const minUsd = Math.round(matchedFormat.minUsd * matchedTimeline.multiplier);
    const maxUsd = Math.round(matchedFormat.maxUsd * matchedTimeline.multiplier);

    return {
      formatObj: matchedFormat,
      timelineObj: matchedTimeline,
      minUsd,
      maxUsd,
      bynMin: convertFromUsd(minUsd, 'BYN'),
      bynMax: convertFromUsd(maxUsd, 'BYN'),
      usdText: formatRangeText(minUsd, maxUsd, 'USD'),
      rubText: formatRangeText(minUsd, maxUsd, 'RUB'),
      bynText: formatRangeText(minUsd, maxUsd, 'BYN')
    };
  }, [format, timeline, formatsList, calculator.rates]);

  useEffect(() => {
    const hasAnyContent = Boolean(name || email || telegram || phone || details || budgetTierId);
    if (hasAnyContent) {
      try {
        localStorage.setItem(
          CALC_DRAFT_KEY,
          JSON.stringify({
            currency,
            format,
            timeline,
            budgetTierId,
            details,
            name,
            email,
            telegram,
            phone,
            updatedAt: new Date().toISOString()
          })
        );
        setHasSavedDraft(true);
      } catch {}
    }
  }, [currency, format, timeline, budgetTierId, details, name, email, telegram, phone]);

  const handleClearDraft = () => {
    try {
      localStorage.removeItem(CALC_DRAFT_KEY);
      setName('');
      setEmail('');
      setTelegram('');
      setPhone('');
      setDetails('');
      setBudgetTierId('');
      setFormat(formatsList[0]?.labelRu || 'Рекламный / имиджевый фильм');
      setTimeline('3–4 недели (оптимально)');
      setHasSavedDraft(false);
    } catch {}
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const newFiles: AttachedFile[] = Array.from(files).map((file) => {
      const sizeInMB = file.size / (1024 * 1024);
      const sizeStr = sizeInMB >= 1 ? `${sizeInMB.toFixed(1)} MB` : `${Math.round(file.size / 1024)} KB`;
      return {
        id: 'file-' + Math.random().toString(36).substring(2, 9),
        name: file.name,
        size: sizeStr,
        type: file.type
      };
    });

    setAttachedFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg(locale === 'ru' ? 'Пожалуйста, укажите ваше имя' : 'Please provide your name');
      return;
    }

    const hasAnyContact = email.trim() || telegram.trim() || phone.trim();
    if (!hasAnyContact) {
      setErrorMsg(
        locale === 'ru'
          ? 'Пожалуйста, укажите хотя бы один способ связи (Email, Telegram или телефон)'
          : 'Please provide at least one contact method (Email, Telegram, or Phone)'
      );
      return;
    }

    const contactSummary = [
      email.trim() ? `Email: ${email.trim()}` : '',
      telegram.trim() ? `TG: ${telegram.trim()}` : '',
      phone.trim() ? `Tel: ${phone.trim()}` : ''
    ]
      .filter(Boolean)
      .join(' | ');

    const activeEstimateText =
      currency === 'USD'
        ? liveEstimate.usdText
        : currency === 'RUB'
        ? liveEstimate.rubText
        : liveEstimate.bynText;

    const resolvedBudget = budget || `${locale === 'ru' ? 'Расчёт' : 'Estimate'}: ${activeEstimateText}`;
    const primaryContactType = telegram.trim() ? 'telegram' : email.trim() ? 'email' : 'phone';
    const primaryContactVal = telegram.trim() || email.trim() || phone.trim();

    const leadPayload: LeadPayload = {
      id: 'lead-' + Date.now(),
      createdAt: new Date().toISOString(),
      source: 'calculator',
      name: name.trim(),
      contactType: primaryContactType,
      contactValue: primaryContactVal,
      additionalContacts: contactSummary,
      service: format,
      budget: resolvedBudget,
      timeline,
      details,
      attachedFileNames: attachedFiles.map((f) => f.name),
      locale
    };

    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const resp = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(leadPayload)
      });

      if (!resp.ok) {
        const data = await resp.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to save inquiry');
      }

      try {
        localStorage.removeItem(CALC_DRAFT_KEY);
        setHasSavedDraft(false);
      } catch {}

      onTrackEvent?.('brief_submitted', `Format: ${format}, Contact: ${contactSummary}`);
      confetti({ particleCount: 50, spread: 60 });
      setIsSubmitted(true);
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          (locale === 'ru'
            ? 'Не удалось отправить бриф. Попробуйте ещё раз.'
            : 'Failed to submit brief. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasFormat = Boolean(format);
  const hasTimeline = Boolean(timeline);
  const hasBudget = Boolean(budget);
  const hasContact = Boolean(name.trim() && (email.trim() || telegram.trim() || phone.trim()));
  const completedCount = [hasFormat, hasTimeline, hasBudget, hasContact].filter(Boolean).length;
  const progressPercent = Math.round((completedCount / 4) * 100);

  const getProgressLabel = () => {
    if (progressPercent === 100) {
      return locale === 'ru' ? 'Бриф готов к отправке (100%)' : 'Brief is ready to submit (100%)';
    }
    if (hasFormat && hasTimeline && hasBudget) {
      return locale === 'ru' ? 'Параметры сметы выбраны (75%) · Осталось указать контакт' : 'Scope configured (75%) · Add contact info';
    }
    if (hasFormat && hasTimeline) {
      return locale === 'ru' ? 'Формат и сроки выбраны (50%) · Укажите ориентир бюджета' : 'Format & timeline selected (50%) · Choose budget tier';
    }
    return locale === 'ru' ? 'Шаг 1 из 4: Выберите формат проекта (25%)' : 'Step 1 of 4: Select project format (25%)';
  };

  const submitBtnCfg = buttons.briefSubmit;

  return (
    <section
      id="brief"
      className="relative py-16 sm:py-28 lg:py-36 px-4 sm:px-8 lg:px-16 bg-[#0E0E11] text-[#F5F5F2] overflow-hidden scroll-mt-20"
    >
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[500px] blur-[170px] rounded-full pointer-events-none opacity-10"
        style={{ backgroundColor: activeTheme.primary }}
      />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="mb-12 sm:mb-16">
          <ChapterMarker number="05" title={briefHeader.markerTitle || 'BRIEF'} theme="light" className="mb-6" />
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display tracking-tight text-white">
              {locale === 'ru' ? briefHeader.titleRu : briefHeader.titleEn}
            </h2>
            <p className="mt-3 text-[#A5A5A2] text-base sm:text-lg font-normal leading-relaxed max-w-2xl">
              {locale === 'ru' ? briefHeader.subtitleRu : briefHeader.subtitleEn}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:p-12 rounded-[2rem] bg-[#141418]/95 border border-white/12 shadow-[0_24px_80px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          {isSubmitted ? (
            <div className="text-center py-14 space-y-5 animate-fade-in">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center mx-auto"
                style={{
                  backgroundColor: `${activeTheme.primary}25`,
                  border: `1px solid ${activeTheme.primary}66`,
                  color: activeTheme.primary,
                  boxShadow: `0 0 30px ${activeTheme.primary}44`
                }}
              >
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold font-display text-white">
                {locale === 'ru' ? 'Бриф успешно отправлен' : 'Brief successfully sent'}
              </h3>
              <p className="text-sm sm:text-base text-[#A5A5A2] max-w-md mx-auto leading-relaxed">
                {locale === 'ru'
                  ? 'Спасибо за обращение! Мы изучим вводные и свяжемся с вами в течение одного рабочего дня для предметного обсуждения.'
                  : 'Thank you! We will analyze your requirements and get in touch within one business day.'}
              </p>
              <div className="pt-4">
                <button
                  onClick={() => {
                    setIsSubmitted(false);
                    setAttachedFiles([]);
                    setDetails('');
                  }}
                  className="text-xs font-mono-code hover:text-white underline cursor-pointer transition-colors"
                  style={{ color: activeTheme.primary }}
                >
                  {locale === 'ru' ? 'Заполнить ещё один бриф' : 'Submit another project'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Progress Indicator & Draft */}
              <div className="p-4 sm:p-5 rounded-2xl bg-black/40 border border-white/8 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono-code">
                  <div className="flex items-center gap-2.5 text-[#D0D0CC]">
                    <span
                      className="w-2 h-2 rounded-full animate-pulse"
                      style={{ backgroundColor: activeTheme.primary }}
                    />
                    <span className="font-medium">{getProgressLabel()}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {hasSavedDraft && (
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
                        <span>{locale === 'ru' ? 'Черновик сохранён' : 'Draft auto-saved'}</span>
                      </div>
                    )}
                    {hasSavedDraft && (
                      <button
                        type="button"
                        onClick={handleClearDraft}
                        className="flex items-center gap-1 text-[11px] text-[#A5A5A2] hover:text-white transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{locale === 'ru' ? 'Сбросить' : 'Reset'}</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${progressPercent}%`,
                      background: `linear-gradient(90deg, ${activeTheme.primary}, ${activeTheme.accent})`
                    }}
                  />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* 1. Format Selection */}
                <div>
                  <label className="block text-xs font-mono-code text-[#A5A5A2] mb-3 uppercase tracking-wider">
                    {locale === 'ru' ? '1. Формат проекта:' : '1. Project format:'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {formatsList.map((item) => {
                      const label = locale === 'ru' ? item.labelRu : item.labelEn;
                      const isSelected = format === label || format === item.labelRu;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setFormat(label)}
                          className={`p-3.5 rounded-xl text-left border text-xs font-mono-code transition-all cursor-pointer ${
                            isSelected
                              ? 'text-white font-bold'
                              : 'border-white/10 bg-black/40 text-[#D0D0CC] hover:border-white/30 hover:bg-black/60'
                          }`}
                          style={
                            isSelected
                              ? {
                                  borderColor: activeTheme.primary,
                                  backgroundColor: `${activeTheme.primary}18`,
                                  boxShadow: `0 0 20px ${activeTheme.primary}33`
                                }
                              : undefined
                          }
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="leading-snug">{label}</span>
                            {isSelected && (
                              <span
                                className="w-2 h-2 rounded-full flex-shrink-0"
                                style={{
                                  backgroundColor: activeTheme.primary,
                                  boxShadow: `0 0 8px ${activeTheme.primary}`
                                }}
                              />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Timeline */}
                <div>
                  <label className="block text-xs font-mono-code text-[#A5A5A2] mb-3 uppercase tracking-wider">
                    {locale === 'ru' ? '2. Предполагаемые сроки:' : '2. Estimated timeline:'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {timelinesList.map((item) => {
                      const label = locale === 'ru' ? item.labelRu : item.labelEn;
                      const isSelected = timeline === label || timeline === item.labelRu;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setTimeline(label)}
                          className={`p-3 rounded-xl text-center border text-xs font-mono-code transition-all cursor-pointer ${
                            isSelected
                              ? 'text-white font-bold'
                              : 'border-white/10 bg-black/40 text-[#D0D0CC] hover:border-white/30 hover:bg-black/60'
                          }`}
                          style={
                            isSelected
                              ? {
                                  borderColor: activeTheme.primary,
                                  backgroundColor: `${activeTheme.primary}18`,
                                  boxShadow: `0 0 15px ${activeTheme.primary}33`
                                }
                              : undefined
                          }
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Multi-Currency Calculator */}
                <div
                  className="p-4 sm:p-6 rounded-2xl bg-gradient-to-b from-[#1C1612]/95 to-[#100D0B]/95 border space-y-4"
                  style={{
                    borderColor: `${activeTheme.primary}55`,
                    boxShadow: `0 12px 36px -8px ${activeTheme.primary}2E`
                  }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div
                      className="flex items-center gap-2 text-xs font-mono-code uppercase tracking-wider font-bold"
                      style={{ color: activeTheme.primary }}
                    >
                      <Calculator className="w-4 h-4 shrink-0" />
                      <span>{locale === 'ru' ? 'Предварительный расчёт' : 'Live Estimate'}</span>
                    </div>

                    <div
                      role="group"
                      aria-label={locale === 'ru' ? 'Выбор валюты' : 'Select currency'}
                      className="inline-flex self-start sm:self-auto p-1 rounded-xl bg-black/60 border border-white/10 gap-1"
                    >
                      {enabledCurrencies.map((curr) => {
                        const isActive = currency === curr;
                        return (
                          <button
                            key={curr}
                            type="button"
                            onClick={() => setCurrency(curr)}
                            className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] font-mono-code font-bold transition-all cursor-pointer inline-flex items-center gap-1 ${
                              isActive ? 'text-white' : 'text-zinc-400 hover:text-white hover:bg-white/5'
                            }`}
                            style={
                              isActive
                                ? {
                                    backgroundColor: activeTheme.primary,
                                    boxShadow: `0 0 12px ${activeTheme.primary}70`
                                  }
                                : undefined
                            }
                          >
                            {curr === 'BYN' && <BynSign className="text-[11px]" />}
                            {curr === 'USD' && <span>$</span>}
                            {curr === 'RUB' && <span>₽</span>}
                            <span>{curr}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display tracking-tight text-white flex flex-wrap items-baseline gap-2">
                      {currency === 'BYN' ? (
                        <>
                          <span>
                            {formatNumberSpaced(liveEstimate.bynMin)} – {formatNumberSpaced(liveEstimate.bynMax)}
                          </span>
                          <span
                            className="inline-flex items-center text-xl sm:text-2xl"
                            style={{ color: activeTheme.primary }}
                          >
                            <BynSign className="text-xl sm:text-2xl" />
                          </span>
                        </>
                      ) : currency === 'USD' ? (
                        <span>{liveEstimate.usdText}</span>
                      ) : (
                        <span>{liveEstimate.rubText}</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-code text-zinc-400">
                      {enabledCurrencies.includes('USD') && currency !== 'USD' && (
                        <button
                          type="button"
                          onClick={() => setCurrency('USD')}
                          className="hover:text-white transition-colors cursor-pointer"
                        >
                          ≈ <span className="text-zinc-200 font-semibold">{liveEstimate.usdText}</span>
                        </button>
                      )}
                      {enabledCurrencies.includes('RUB') && currency !== 'RUB' && (
                        <button
                          type="button"
                          onClick={() => setCurrency('RUB')}
                          className="hover:text-white transition-colors cursor-pointer"
                        >
                          ≈ <span className="text-zinc-200 font-semibold">{liveEstimate.rubText}</span>
                        </button>
                      )}
                      {enabledCurrencies.includes('BYN') && currency !== 'BYN' && (
                        <button
                          type="button"
                          onClick={() => setCurrency('BYN')}
                          className="hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <span>≈</span>
                          <span className="text-zinc-200 font-semibold">{liveEstimate.bynText}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-code text-zinc-400">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/10 text-zinc-200">
                        {locale === 'ru' ? liveEstimate.formatObj.labelRu : liveEstimate.formatObj.labelEn}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-lg border ${
                          liveEstimate.timelineObj.multiplier > 1
                            ? 'bg-orange-500/15 border-orange-500/30 text-orange-300'
                            : liveEstimate.timelineObj.multiplier < 1
                            ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                            : 'bg-white/[0.05] border-white/10 text-zinc-300'
                        }`}
                      >
                        {locale === 'ru' ? liveEstimate.timelineObj.noteRu : liveEstimate.timelineObj.noteEn}
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-500">
                      {locale === 'ru' ? '* Точная смета после брифа' : '* Exact quote after brief review'}
                    </span>
                  </div>
                </div>

                {/* 3. Budget Tier */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <label className="text-xs font-mono-code text-[#A5A5A2] uppercase tracking-wider flex items-center gap-1.5">
                      <span>{locale === 'ru' ? '3. Ориентир по бюджету:' : '3. Budget guidance:'}</span>
                      <span className="inline-flex items-center" style={{ color: activeTheme.primary }}>
                        {currency === 'BYN' ? (
                          <>
                            (<BynSign className="text-xs" /> / BYN)
                          </>
                        ) : currency === 'USD' ? (
                          '($ / USD)'
                        ) : (
                          '(₽ / RUB)'
                        )}
                      </span>
                    </label>
                    <span className="text-[11px] font-mono-code text-[#7A7A75]">
                      {locale === 'ru' ? 'опционально' : 'optional'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                    {budgetsList.map((item) => {
                      const label = locale === 'ru' ? item.labelRu : item.labelEn;
                      const isSelected = budgetTierId === item.id;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => setBudgetTierId(isSelected ? '' : item.id)}
                          className={`p-3 rounded-xl text-center border text-xs font-mono-code transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            isSelected
                              ? 'text-white font-bold'
                              : 'border-white/10 bg-black/40 text-[#D0D0CC] hover:border-white/30 hover:bg-black/60'
                          }`}
                          style={
                            isSelected
                              ? {
                                  borderColor: activeTheme.primary,
                                  backgroundColor: `${activeTheme.primary}18`,
                                  boxShadow: `0 0 15px ${activeTheme.primary}33`
                                }
                              : undefined
                          }
                        >
                          <span>{label}</span>
                          {item.hasByn && <BynSign className="text-xs" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4. Task Description */}
                <div>
                  <label className="block text-xs font-mono-code text-[#A5A5A2] mb-2 uppercase tracking-wider">
                    {locale === 'ru' ? '4. Краткое описание задачи:' : '4. Brief task description:'}
                  </label>
                  <textarea
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder={
                      locale === 'ru'
                        ? 'Опишите продукт, контекст задачи, целевую аудиторию или ключевые пожелания по визуальному миру...'
                        : 'Describe the product, core task, brand goals, or visual preferences...'
                    }
                    className="w-full p-4 rounded-xl bg-black/50 border border-white/12 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40 transition-colors font-sans"
                  />
                </div>

                {/* 5. Attachments */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-mono-code text-[#A5A5A2] uppercase tracking-wider flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5" style={{ color: activeTheme.primary }} />
                      <span>{locale === 'ru' ? '5. Прикрепить референсы и материалы:' : '5. Attach references & files:'}</span>
                    </label>
                    <span className="text-[11px] font-mono-code text-[#7A7A75]">PDF, DOC, JPG, PNG, MP4, ZIP</span>
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    multiple
                    onChange={(e) => handleFileUpload(e.target.files)}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,.mp4,.zip"
                  />

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      handleFileUpload(e.dataTransfer.files);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`p-5 rounded-xl border border-dashed text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2 ${
                      isDragging
                        ? 'border-orange-500 bg-orange-500/10 text-white'
                        : 'border-white/15 bg-black/30 hover:border-white/30 hover:bg-black/50 text-[#A5A5A2]'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center" style={{ color: activeTheme.primary }}>
                      <Upload className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-sans">
                      <span className="text-white font-medium">
                        {locale === 'ru' ? 'Нажмите для выбора файлов' : 'Click to select files'}
                      </span>{' '}
                      <span className="text-[#7A7A75]">
                        {locale === 'ru' ? 'или перетащите их сюда' : 'or drag & drop here'}
                      </span>
                    </div>
                  </div>

                  {attachedFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {attachedFiles.map((file) => (
                        <div
                          key={file.id}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs font-mono-code text-white"
                        >
                          {file.type.includes('image') ? (
                            <ImageIcon className="w-3.5 h-3.5" style={{ color: activeTheme.primary }} />
                          ) : (
                            <FileText className="w-3.5 h-3.5" style={{ color: activeTheme.primary }} />
                          )}
                          <span className="max-w-[180px] truncate">{file.name}</span>
                          <span className="text-[10px] text-[#A5A5A2]">({file.size})</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFile(file.id);
                            }}
                            className="text-[#A5A5A2] hover:text-white p-0.5 rounded cursor-pointer transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 6. Contact Inputs */}
                <div className="space-y-3 pt-2 border-t border-white/10">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <label className="text-xs font-mono-code text-[#A5A5A2] uppercase tracking-wider">
                      {locale === 'ru' ? '6. Контактные данные:' : '6. Contact details:'}
                    </label>
                    <span className="text-[11px] font-mono-code" style={{ color: activeTheme.primary }}>
                      {locale === 'ru'
                        ? '* Укажите имя и хотя бы один контакт'
                        : '* Name + at least one contact method required'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-mono-code text-[#7A7A75] mb-1.5">
                        {locale === 'ru' ? 'Ваше имя *' : 'Your name *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={locale === 'ru' ? 'Александр' : 'Alexander'}
                        className="w-full p-3 rounded-xl bg-black/50 border border-white/12 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/40 transition-colors font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-code text-[#7A7A75] mb-1.5">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@brand.com"
                        className="w-full p-3 rounded-xl bg-black/50 border border-white/12 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/40 transition-colors font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-code text-[#7A7A75] mb-1.5">Telegram</label>
                      <input
                        type="text"
                        value={telegram}
                        onChange={(e) => setTelegram(e.target.value)}
                        placeholder="@username"
                        className="w-full p-3 rounded-xl bg-black/50 border border-white/12 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/40 transition-colors font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-mono-code text-[#7A7A75] mb-1.5">
                        {locale === 'ru' ? 'Телефон' : 'Phone'}
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+375 29 123-45-67"
                        className="w-full p-3 rounded-xl bg-black/50 border border-white/12 text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/40 transition-colors font-sans"
                      />
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 font-mono-code">
                    {errorMsg}
                  </div>
                )}

                {submitBtnCfg.enabled && (
                  <div className="pt-2 space-y-4">
                    <LiquidGlassButton
                      id="submit-brief-section-btn"
                      type="submit"
                      disabled={isSubmitting}
                      size="lg"
                      glowColor={activeTheme.primary}
                      icon={Send}
                      iconPosition="right"
                      showIndicator
                      className="w-full !py-4 font-medium text-base"
                    >
                      <span>
                        {isSubmitting
                          ? locale === 'ru'
                            ? 'Отправка...'
                            : 'Sending...'
                          : locale === 'ru'
                          ? submitBtnCfg.labelRu
                          : submitBtnCfg.labelEn}
                      </span>
                    </LiquidGlassButton>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                      <div className="flex items-center gap-2 p-2.5 rounded-xl bg-black/40 border border-white/5 text-[11px] font-mono-code text-[#A5A5A2]">
                        <ShieldCheck className="w-4 h-4 flex-shrink-0" style={{ color: activeTheme.primary }} />
                        <span>{locale === 'ru' ? 'NDA до обсуждения деталей' : 'Mutual NDA by default'}</span>
                      </div>
                      <div className="flex items-center gap-2 p-2.5 rounded-xl bg-black/40 border border-white/5 text-[11px] font-mono-code text-[#A5A5A2]">
                        <Clock className="w-4 h-4 flex-shrink-0" style={{ color: activeTheme.primary }} />
                        <span>{locale === 'ru' ? 'Ответ продюсера за 2 часа' : 'Producer reply within 2h'}</span>
                      </div>
                      <div className="flex items-center gap-2 p-2.5 rounded-xl bg-black/40 border border-white/5 text-[11px] font-mono-code text-[#A5A5A2]">
                        <FileCheck2 className="w-4 h-4 flex-shrink-0" style={{ color: activeTheme.primary }} />
                        <span>{locale === 'ru' ? 'Официальный договор' : 'Official contract'}</span>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
