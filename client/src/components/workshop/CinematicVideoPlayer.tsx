import React, { useState, useRef } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Film,
} from 'lucide-react';

interface CinematicVideoPlayerProps {
  videoUrl?: string;
  thumbnailUrl?: string;
  title?: string;
  subtitle?: string;
  className?: string;
  autoPlay?: boolean;
}

export const CinematicVideoPlayer: React.FC<CinematicVideoPlayerProps> = ({
  videoUrl = '',
  title = 'Vuelo Aéreo Dron DJI 4K • Prueba Cinemática',
  subtitle = 'Tomas panorámicas de chasis, pulido espejo e iluminación nocturna',
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  if (!videoUrl) return null;

  // Helper to detect YouTube URL
  const getYouTubeEmbedUrl = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11
      ? `https://www.youtube-nocookie.com/embed/${match[2]}?rel=0&modestbranding=1&playsinline=1`
      : null;
  };

  // Helper to detect Vimeo URL
  const getVimeoEmbedUrl = (url: string) => {
    const match = url.match(/vimeo.*\/(\d+)/i);
    return match ? `https://player.vimeo.com/video/${match[1]}?title=0&byline=0&portrait=0` : null;
  };

  const youtubeUrl = getYouTubeEmbedUrl(videoUrl);
  const vimeoUrl = getVimeoEmbedUrl(videoUrl);
  const isEmbed = Boolean(youtubeUrl || vimeoUrl);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      className={`rounded-3xl overflow-hidden border border-white/15 bg-carbon-950 shadow-2xl space-y-3 p-4 sm:p-6 relative group ${className}`}
    >
      {/* 1. Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1">
              <Film className="w-3 h-3 text-amber-500" />
              <span>Cinemática 4K Ultra HD</span>
            </span>
            <span className="text-[10px] font-mono text-slate-500 hidden sm:inline-block">
              Streaming Multi-Frame
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-black text-white">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-[11px]">Calidad Máxima</span>
        </div>
      </div>

      {/* 2. Video Player Frame */}
      <div className="relative rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center border border-white/10 group">
        {isEmbed ? (
          <iframe
            src={youtubeUrl || vimeoUrl || ''}
            title={title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <>
            <video
              ref={videoRef}
              src={videoUrl}
              className="w-full h-full object-cover"
              playsInline
              onEnded={() => setIsPlaying(false)}
            />

            {/* Custom Control Bar Overlay for Direct Video */}
            <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/80 via-transparent to-transparent flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={togglePlay}
                    className="p-2 rounded-xl bg-amber-500 text-carbon-950 hover:bg-amber-400 font-bold transition"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={toggleMute}
                    className="p-2 rounded-xl bg-carbon-800 text-slate-200 hover:text-white transition"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>

                <button
                  onClick={toggleFullscreen}
                  className="p-2 rounded-xl bg-carbon-800 text-slate-200 hover:text-white transition"
                >
                  <Maximize className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
