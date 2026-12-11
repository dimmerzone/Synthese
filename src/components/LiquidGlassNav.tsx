import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'motion/react';
import { Locale, SiteSectionsVisibility } from '../types';

interface NavLink {
  id: string;
  href: string;
  label: string;
}

interface MicroParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  life: number;
  maxLife: number;
}

interface LiquidGlassNavProps {
  locale: Locale;
  activeThemeColor?: string;
  sections?: SiteSectionsVisibility;
}

export const LiquidGlassNav: React.FC<LiquidGlassNavProps> = ({
  locale,
  activeThemeColor = '#ff5500',
  sections
}) => {
  const navLinks: NavLink[] = useMemo(() => {
    const all: NavLink[] = [
      { id: 'services', href: '#services', label: locale === 'ru' ? 'Услуги' : 'Services' },
      { id: 'projects', href: '#projects', label: locale === 'ru' ? 'Проекты' : 'Projects' },
      { id: 'process', href: '#process', label: locale === 'ru' ? 'Процесс' : 'Process' },
      { id: 'brief', href: '#brief', label: locale === 'ru' ? 'Бриф' : 'Brief' },
      { id: 'contacts', href: '#contacts', label: locale === 'ru' ? 'Контакты' : 'Contacts' }
    ];
    if (!sections) return all;
    return all.filter((link) => {
      if (link.id === 'services') return sections.services;
      if (link.id === 'projects') return sections.projects;
      if (link.id === 'process') return sections.process;
      if (link.id === 'brief') return sections.brief;
      if (link.id === 'contacts') return sections.contacts;
      return true;
    });
  }, [locale, sections]);

  const [activeId, setActiveId] = useState<string>('services');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<MicroParticle[]>([]);
  const animFrameRef = useRef<number | null>(null);
  const prevCenterRef = useRef<{ x: number; y: number } | null>(null);

  const effectiveActive = navLinks.some((l) => l.id === activeId)
    ? activeId
    : navLinks[0]?.id || 'services';
  const currentHighlightId = hoveredId || effectiveActive;

  const emitMicroStardust = useCallback(
    (fromX: number, toX: number, y: number, count: number = 24) => {
      const colors = ['#ffffff', '#fffbeb', '#fef3c7', '#fde68a', '#fbbf24', activeThemeColor];
      const dx = toX - fromX;
      const distance = Math.abs(dx);
      const dir = dx >= 0 ? 1 : -1;

      for (let i = 0; i < count; i++) {
        const progress = Math.random();
        const spawnX = fromX + dx * (progress * 0.6);
        const speed = (distance * 0.04 + 1.2) * (0.6 + Math.random() * 0.8) * dir;

        particlesRef.current.push({
          x: spawnX + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: speed + (Math.random() - 0.5) * 0.8,
          vy: -Math.random() * 0.7 - 0.1,
          size: Math.random() * 1.2 + 0.5,
          alpha: Math.random() * 0.5 + 0.45,
          decay: Math.random() * 0.016 + 0.012,
          color: colors[Math.floor(Math.random() * colors.length)],
          life: 0,
          maxLife: Math.random() * 45 + 30
        });
      }
    },
    [activeThemeColor]
  );

  const emitAmbientDust = useCallback(
    (centerX: number, y: number) => {
      if (Math.random() > 0.3) return;
      const colors = ['#fffbeb', '#fef3c7', '#fbbf24', activeThemeColor];
      particlesRef.current.push({
        x: centerX + (Math.random() - 0.5) * 36,
        y: y + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -Math.random() * 0.5 - 0.2,
        size: Math.random() * 1.0 + 0.4,
        alpha: Math.random() * 0.4 + 0.3,
        decay: Math.random() * 0.018 + 0.01,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0,
        maxLife: Math.random() * 40 + 20
      });
    },
    [activeThemeColor]
  );

  const updateCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = (rect.width + 40) * dpr;
    canvas.height = (rect.height + 24) * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }
  }, []);

  useEffect(() => {
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;

    const render = () => {
      if (!isRunning) return;

      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();

      ctx.clearRect(0, 0, rect.width + 40, rect.height + 24);

      const targetEl = document.getElementById(`nav-item-${currentHighlightId}`);
      if (targetEl && container) {
        const tRect = targetEl.getBoundingClientRect();
        const centerX = tRect.left - rect.left + tRect.width / 2 + 20;
        const bottomY = rect.height + 6;
        emitAmbientDust(centerX, bottomY);
      }

      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.98;
        p.life++;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.size * 3;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [currentHighlightId, emitAmbientDust, updateCanvasSize]);

  const handleItemHover = (id: string) => {
    setHoveredId(id);

    const container = containerRef.current;
    const targetEl = document.getElementById(`nav-item-${id}`);
    if (!container || !targetEl) return;

    const cRect = container.getBoundingClientRect();
    const tRect = targetEl.getBoundingClientRect();

    const targetX = tRect.left - cRect.left + tRect.width / 2 + 20;
    const centerY = cRect.height / 2 + 12;

    if (prevCenterRef.current) {
      const prevX = prevCenterRef.current.x;
      if (Math.abs(targetX - prevX) > 8) {
        emitMicroStardust(prevX, targetX, centerY, 22);
      }
    }

    prevCenterRef.current = { x: targetX, y: centerY };
  };

  if (navLinks.length === 0) return null;

  return (
    <nav
      ref={containerRef}
      onMouseLeave={() => setHoveredId(null)}
      className="hidden md:flex relative items-center gap-1 sm:gap-1.5 py-1 select-none"
    >
      <canvas
        ref={canvasRef}
        className="absolute -top-3 -left-5 -right-5 -bottom-3 pointer-events-none z-20 w-[calc(100%+40px)] h-[calc(100%+24px)]"
      />

      {navLinks.map((link) => {
        const isCurrent = currentHighlightId === link.id;

        return (
          <a
            key={link.id}
            id={`nav-item-${link.id}`}
            href={link.href}
            onMouseEnter={() => handleItemHover(link.id)}
            onClick={() => setActiveId(link.id)}
            className="relative px-3.5 sm:px-4 lg:px-4.5 py-2 text-xs xl:text-[13px] font-semibold rounded-xl cursor-pointer flex items-center justify-center transition-all duration-200"
          >
            {isCurrent && (
              <motion.div
                layoutId="apple-design-active-tile"
                transition={{
                  type: 'spring',
                  stiffness: 440,
                  damping: 32,
                  mass: 0.65
                }}
                className="absolute inset-0 rounded-xl z-0 pointer-events-none"
              >
                <div
                  className="absolute inset-0 rounded-xl overflow-hidden border border-white/15"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(255, 255, 255, 0.05) 0%, rgba(26, 26, 29, 0.7) 40%, rgba(12, 12, 14, 0.9) 100%)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.7), inset 0 1px 1px 0 rgba(255, 255, 255, 0.25)'
                  }}
                >
                  <div className="absolute inset-x-3 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-90" />
                  <div
                    className="absolute inset-x-0 bottom-0 h-2/3 pointer-events-none opacity-40"
                    style={{
                      background: `linear-gradient(to top, ${activeThemeColor}55 0%, transparent 100%)`
                    }}
                  />
                </div>

                <div
                  className="absolute inset-x-2.5 -bottom-[1px] h-[2px] rounded-full opacity-95"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${activeThemeColor}, transparent)`,
                    boxShadow: `0 0 12px ${activeThemeColor}`
                  }}
                />
                <div
                  className="absolute -bottom-2 inset-x-1 h-6 blur-sm pointer-events-none opacity-60"
                  style={{
                    background: `radial-gradient(ellipse at bottom center, ${activeThemeColor} 0%, transparent 80%)`
                  }}
                />
              </motion.div>
            )}

            <span
              className={`relative z-10 font-bold tracking-tight transition-all duration-200 ${
                isCurrent ? 'text-white scale-[1.02]' : 'text-zinc-400 hover:text-zinc-200'
              }`}
              style={isCurrent ? { textShadow: `0 0 12px ${activeThemeColor}88` } : undefined}
            >
              {link.label}
            </span>
          </a>
        );
      })}
    </nav>
  );
};
