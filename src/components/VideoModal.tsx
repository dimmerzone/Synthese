import React, { useState, useRef, useEffect } from 'react';
import { X, Play, Pause, Volume2, VolumeX, Maximize, Film } from 'lucide-react';
import { sanitizeHref } from '../utils/urlSafety';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  client: string;
  videoUrl: string;
  glowColor?: string;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const mins = Math.floor(sec / 60);
  const secs = Math.floor(sec % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  onClose,
  title,
  client,
  videoUrl,
  glowColor = '#FF5722'
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIsPlaying(true);
    setProgress(0);
    setCurrentTime(0);
    setDuration(0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, videoUrl, onClose]);

  if (!isOpen) return null;

  const safeVideoSrc = sanitizeHref(videoUrl, '');

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const current = videoRef.current.currentTime;
    const dur = videoRef.current.duration || 0;
    setCurrentTime(current);
    setDuration(dur);
    setProgress(dur > 0 ? (current / dur) * 100 : 0);
  };

  const handleScrubClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current || !videoRef.current.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const nextTime = ratio * videoRef.current.duration;
    videoRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
    setProgress(ratio * 100);
  };

  const handleFullscreen = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  };

  return (
    <div
      id="video-reel-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-xl animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl bg-zinc-950 border border-white/15 rounded-2xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 bg-zinc-900/90 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 border border-white/10 shrink-0">
              <Film className="w-4 h-4" style={{ color: glowColor }} />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-white tracking-wide truncate">{title}</h3>
              <p className="text-xs text-zinc-400 font-mono-code truncate">{client} • 4K Master Cine Reel</p>
            </div>
          </div>
          <button
            id="close-video-modal-btn"
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Video Player */}
        <div className="relative aspect-video bg-black flex items-center justify-center group">
          {safeVideoSrc ? (
            <>
              <video
                ref={videoRef}
                src={safeVideoSrc}
                autoPlay
                loop
                playsInline
                muted={isMuted}
                onLoadedMetadata={handleTimeUpdate}
                onTimeUpdate={handleTimeUpdate}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                className="w-full h-full object-contain bg-black"
                onClick={togglePlay}
              />

              {/* Center Play/Pause Overlay */}
              {!isPlaying && (
                <div
                  onClick={togglePlay}
                  className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer"
                >
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-transform transform scale-100 hover:scale-110"
                    style={{ background: glowColor }}
                  >
                    <Play className="w-7 h-7 text-white fill-current ml-1" />
                  </div>
                </div>
              )}

              {/* Controls Bar */}
              <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent flex flex-col gap-2.5 opacity-95 group-hover:opacity-100 transition-opacity">
                {/* Interactive Scrubber */}
                <div
                  role="slider"
                  aria-label="Timeline scrubber"
                  aria-valuenow={Math.round(progress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  tabIndex={0}
                  onClick={handleScrubClick}
                  className="w-full h-2 bg-white/20 rounded-full overflow-hidden cursor-pointer hover:h-2.5 transition-all"
                >
                  <div
                    className="h-full transition-all duration-75 rounded-full"
                    style={{ width: `${progress}%`, background: glowColor }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-300 font-mono-code">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="hover:text-white transition-colors cursor-pointer"
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="hover:text-white transition-colors cursor-pointer"
                      aria-label={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <span className="text-[11px] text-zinc-300">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-white/10 text-[10px] text-orange-300 border border-orange-500/30">
                      MASTER SERVER STREAM
                    </span>
                    <button
                      type="button"
                      onClick={handleFullscreen}
                      className="hover:text-white transition-colors cursor-pointer p-1"
                      aria-label="Fullscreen"
                    >
                      <Maximize className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center p-8 space-y-2">
              <Film className="w-10 h-10 text-zinc-600 mx-auto" />
              <p className="text-sm font-mono-code text-zinc-400">
                Видеофайл для этого кейса пока не загружен на сервер.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
