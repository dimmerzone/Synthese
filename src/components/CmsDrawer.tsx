import React, { useState } from 'react';
import { X, Save, Edit3, Plus, Trash2, CheckCircle2, Sparkles, SlidersHorizontal } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Locale, StudioIdentityConfig, CaseStudy, ServiceItem } from '../types';

interface CmsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  config: StudioIdentityConfig;
  onUpdateConfig: (newConfig: Partial<StudioIdentityConfig>) => void;
  caseStudies: CaseStudy[];
  onUpdateCaseStudies: (newCases: CaseStudy[]) => void;
  services: ServiceItem[];
  onUpdateServices: (newServices: ServiceItem[]) => void;
  onTrackEvent?: (type: string, label: string) => void;
}

export const CmsDrawer: React.FC<CmsDrawerProps> = ({
  isOpen,
  onClose,
  locale,
  config,
  onUpdateConfig,
  caseStudies,
  onUpdateCaseStudies,
  services,
  onUpdateServices,
  onTrackEvent
}) => {
  const [activeTab, setActiveTab] = useState<'studio' | 'cases' | 'services'>('studio');
  const [studioName, setStudioName] = useState(config.studioName);
  const [tagline, setTagline] = useState(config.tagline);
  const [taglineRu, setTaglineRu] = useState(config.taglineRu);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSaveStudio = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      studioName,
      tagline,
      taglineRu,
      heroHeadline: `WE'RE ${studioName} — CREATIVE CG & AI PRODUCTION STUDIO`,
      heroHeadlineRu: `МЫ ${studioName} — ВЕДУЩАЯ СТУДИЯ КРЕАТИВНОГО CG И ИИ-ПРОДАКШНА`
    });
    setSavedSuccess(true);
    confetti({ particleCount: 40, spread: 60 });
    setTimeout(() => setSavedSuccess(false), 2500);
    onTrackEvent?.('cms_save', 'Updated Studio Identity via CMS');
  };

  const handleUpdateCaseTitle = (id: string, newTitle: string) => {
    const updated = caseStudies.map((c) => (c.id === id ? { ...c, title: newTitle, titleRu: newTitle } : c));
    onUpdateCaseStudies(updated);
  };

  return (
    <div
      id="cms-editor-drawer"
      className="fixed inset-0 z-50 flex justify-end bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-zinc-950 border-l border-white/15 h-full flex flex-col p-6 shadow-2xl overflow-hidden animate-slide-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-display">
                {locale === 'ru' ? 'Студийная CMS (Редактор)' : 'Studio Live CMS'}
              </h3>
              <p className="text-[11px] text-zinc-400 font-mono-code">
                {locale === 'ru' ? 'Мгновенное редактирование контента' : 'Intuitive Instant Content Management'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-2 py-3 border-b border-white/10 shrink-0 font-mono-code text-xs">
          {[
            { id: 'studio', label: locale === 'ru' ? 'Бренд Студии' : 'Studio Brand' },
            { id: 'cases', label: locale === 'ru' ? 'Кейсы Портфолио' : 'Portfolio Cases' },
            { id: 'services', label: locale === 'ru' ? 'Услуги' : 'Services' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === tab.id
                  ? 'bg-orange-500 text-white font-bold'
                  : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form area */}
        <div className="flex-1 overflow-y-auto py-4 space-y-6 text-xs sm:text-sm">
          {savedSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-mono-code flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {locale === 'ru' ? 'Изменения сохранены на лету!' : 'Changes applied live!'}
            </div>
          )}

          {activeTab === 'studio' && (
            <form onSubmit={handleSaveStudio} className="space-y-4">
              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                  {locale === 'ru' ? 'Название вашей студии:' : 'Studio Name:'}
                </label>
                <input
                  type="text"
                  value={studioName}
                  onChange={(e) => setStudioName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white font-display font-bold text-base focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                  {locale === 'ru' ? 'Главный слоган (RU):' : 'Studio Tagline (RU):'}
                </label>
                <textarea
                  rows={2}
                  value={taglineRu}
                  onChange={(e) => setTaglineRu(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:border-orange-500 focus:outline-none text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-code text-zinc-400 mb-1">
                  {locale === 'ru' ? 'Главный слоган (EN):' : 'Studio Tagline (EN):'}
                </label>
                <textarea
                  rows={2}
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-white focus:border-orange-500 focus:outline-none text-xs"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 font-bold text-white flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <Save className="w-4 h-4" />
                {locale === 'ru' ? 'Применить изменения' : 'Save Live Content'}
              </button>
            </form>
          )}

          {activeTab === 'cases' && (
            <div className="space-y-4">
              <p className="text-xs text-zinc-400">
                {locale === 'ru'
                  ? 'Редактируйте заголовки кейсов прямо в списке. Изменения видны на сайте немедленно.'
                  : 'Edit case titles and metrics live. Changes appear on site in real time.'}
              </p>
              {caseStudies.map((cs) => (
                <div key={cs.id} className="p-4 rounded-xl bg-zinc-900/60 border border-white/10 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[11px] font-mono-code text-orange-400 uppercase">{cs.category}</span>
                    <span className="text-xs text-zinc-400">{cs.client}</span>
                  </div>
                  <input
                    type="text"
                    value={locale === 'ru' ? cs.titleRu : cs.title}
                    onChange={(e) => handleUpdateCaseTitle(cs.id, e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs text-white focus:border-orange-500 focus:outline-none"
                  />
                  <div className="text-[11px] text-zinc-500 font-mono-code">
                    {cs.pipelineTools.join(' • ')}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'services' && (
            <div className="space-y-4">
              {services.map((srv) => (
                <div key={srv.id} className="p-4 rounded-xl bg-zinc-900/60 border border-white/10 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono-code text-orange-400 font-bold">{srv.num}</span>
                    <h5 className="text-xs font-bold text-white">{locale === 'ru' ? srv.titleRu : srv.title}</h5>
                  </div>
                  <p className="text-xs text-zinc-400">{locale === 'ru' ? srv.descriptionRu : srv.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
