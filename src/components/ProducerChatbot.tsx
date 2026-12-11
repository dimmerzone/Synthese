import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User, Sparkles, Film, DollarSign, Wand2, ChevronDown, CheckCircle2 } from 'lucide-react';
import { Locale, StudioIdentityConfig, ThemePalette } from '../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface ProducerChatbotProps {
  locale: Locale;
  config: StudioIdentityConfig;
  activeTheme: ThemePalette;
  onOpenBriefModal?: () => void;
  onTrackEvent?: (type: string, label: string) => void;
}

export const ProducerChatbot: React.FC<ProducerChatbotProps> = ({
  locale,
  config,
  activeTheme,
  onOpenBriefModal,
  onTrackEvent
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'init-1',
      role: 'assistant',
      content: locale === 'ru'
        ? `Здравствуйте! Я ИИ-арт-директор и генеральный продюсер студии **${config.studioName}**.\n\nМы создаем рекламу мирового уровня: от натурных киносъемок с топовыми агентствами до сложнейшего Houdini 3D и генеративного нейро-VFX.\n\nКак я могу помочь вашему проекту сегодня?`
        : `Welcome! I am the AI Creative Director & Executive Producer at **${config.studioName}**.\n\nWe produce broadcast-caliber commercials: live-action film shoots, complex Houdini CGI, and cutting-edge neural AI cinematography.\n\nHow can I assist your production today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const quickPrompts = locale === 'ru' ? [
    { label: '📊 Оценить бюджет 30-сек рекламы', text: 'Посчитай ориентировочный бюджет и сроки для 30-секундного рекламного ролика премиум-уровня (съемки + CG).' },
    { label: '💡 Названия для моей студии', text: 'Предложи 5 креативных и мощных названий для дизайн-студии с упором на CG и нейросети.' },
    { label: '🎬 Пайплайн: Съёмки + AI + Houdini', text: 'Как совместить натурные съемки на кинокамеру с 3D-симуляциями в Houdini и нейросетевыми фонами?' },
    { label: '⚡ Тритмент для авто-бренда', text: 'Напиши короткий креативный тритмент для рекламного ролика люксового электромобиля.' }
  ] : [
    { label: '📊 Estimate 30s Commercial Budget', text: 'Give me an estimated budget breakdown and timeline for a 30-second broadcast commercial with high-end CGI and live shoot.' },
    { label: '💡 Studio Naming Ideas', text: 'Suggest 5 powerful studio names for an AI & CG creative production studio.' },
    { label: '🎬 Pipeline: Live Shoot + AI + Houdini', text: 'How do you integrate live ARRI footage with Houdini fluid sims and generative AI backgrounds?' },
    { label: '⚡ Hypercar Commercial Treatment', text: 'Draft a short creative director treatment for a luxury electric hypercar launch film.' }
  ];

  const handleSend = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    onTrackEvent?.('chat_sent', textToSend.slice(0, 40));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          locale,
          studioContext: {
            studioName: config.studioName,
            tagline: config.tagline,
            specialties: ['Commercial Shoots', 'CG Houdini', 'Generative AI Cinematography', 'Brand Systems']
          }
        })
      });

      const data = await res.json();
      const replyContent = data.reply || (locale === 'ru' ? 'Спасибо за сообщение! Готовы обсудить детали.' : 'Thank you for your inquiry! Let us discuss the details.');

      const assistantMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: replyContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: locale === 'ru'
          ? 'Спасибо за ваш запрос! Наша продюсерская группа готова разработать детальный расчет сметы и режиссерский тритмент. Оставьте контакт в форме брифа, и мы свяжемся в течение часа.'
          : 'Thank you for your message! Our executive production team is ready to draft a custom pitch deck and budget estimate. Please submit a brief for an instant callback.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          id="open-chatbot-btn"
          onClick={() => {
            setIsOpen(true);
            onTrackEvent?.('chat_open', 'Opened Producer Chat');
          }}
          className="fixed bottom-6 right-6 z-40 px-4 py-3.5 rounded-2xl text-white font-bold text-sm shadow-2xl flex items-center gap-3 transition-all hover:scale-105 active:scale-95 border border-white/20 backdrop-blur-xl group cursor-pointer"
          style={{
            background: `linear-gradient(135deg, ${activeTheme.primary} 0%, #18181b 100%)`,
            boxShadow: `0 10px 30px -5px ${activeTheme.primary}66`
          }}
        >
          <div className="relative">
            <Bot className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-500" />
          </div>
          <div className="text-left leading-tight hidden sm:block">
            <span className="text-[11px] block font-mono-code text-zinc-300">
              {locale === 'ru' ? 'ИИ-Арт Директор' : 'AI Executive Producer'}
            </span>
            <span className="text-xs font-bold text-white">
              {locale === 'ru' ? 'Консультация & Смета' : 'Instant Shoot Quote'}
            </span>
          </div>
        </button>
      )}

      {/* Expanded Chat Drawer / Window */}
      {isOpen && (
        <div
          id="producer-chat-window"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[440px] h-[580px] max-h-[85vh] bg-zinc-950/95 border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-2xl animate-fade-in"
        >
          {/* Header */}
          <div
            className="p-4 flex items-center justify-between border-b border-white/10"
            style={{
              background: `linear-gradient(90deg, #121216 0%, ${activeTheme.primary}22 100%)`
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/15 shadow-inner"
                style={{ background: activeTheme.primary }}
              >
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  {config.studioName} AI Producer
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-mono-code bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Online
                  </span>
                </h4>
                <p className="text-[11px] text-zinc-400 font-mono-code">
                  {locale === 'ru' ? 'Арт-дирекшн, смета съемок и CG' : 'Art Direction & Shoot Estimator'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                id="close-chat-btn"
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm font-sans">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 mt-0.5 border border-white/10 text-xs font-bold"
                    style={{ background: activeTheme.primary }}
                  >
                    AI
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-orange-600 text-white rounded-br-none shadow-md'
                      : 'bg-zinc-900 border border-white/10 text-zinc-200 rounded-bl-none'
                  }`}
                  style={msg.role === 'user' ? { background: activeTheme.primary } : {}}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  <span className="block text-[10px] opacity-50 mt-1.5 text-right font-mono-code">
                    {msg.timestamp}
                  </span>
                </div>

                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-zinc-800 text-zinc-300 shrink-0 mt-0.5 border border-white/10 text-xs">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 items-center">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 text-xs font-bold"
                  style={{ background: activeTheme.primary }}
                >
                  AI
                </div>
                <div className="p-3 rounded-2xl bg-zinc-900 border border-white/10 text-xs text-zinc-400 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-bounce delay-100" />
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-bounce delay-200" />
                  <span>{locale === 'ru' ? 'ИИ анализирует бриф...' : 'Calculating pipeline & treatment...'}</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-3 py-2 bg-black/40 border-t border-white/5 overflow-x-auto flex gap-1.5 no-scrollbar">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(qp.text)}
                disabled={loading}
                className="whitespace-nowrap px-2.5 py-1 rounded-full text-[11px] font-mono-code bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white transition-colors shrink-0"
              >
                {qp.label}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-3 bg-zinc-900 border-t border-white/10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={locale === 'ru' ? 'Спросите о съемках, CG, бюджете или идеях...' : 'Ask about commercial shoots, VFX budget, treatment...'}
                className="flex-1 px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500"
              />
              <button
                id="send-chat-msg-btn"
                type="submit"
                disabled={!input.trim() || loading}
                className="p-2.5 rounded-xl text-white disabled:opacity-40 transition-all hover:scale-105 active:scale-95 shrink-0"
                style={{ background: activeTheme.primary }}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
