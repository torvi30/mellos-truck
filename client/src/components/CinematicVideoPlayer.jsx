import React, { useState, useRef, useEffect } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Film,
  Sparkles,
  Loader2,
  ExternalLink,
  Truck,
} from "lucide-react";

export default function CinematicVideoPlayer({
  videoUrl = "",
  thumbnailUrl = "",
  title = "Vuelo Aéreo Dron DJI 4K • Prueba Cinemática",
  subtitle = "Tomas panorámicas de chasis, pulido espejo e iluminación nocturna",
  className = "",
  autoPlay = false,
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  // Helper para detectar YouTube
  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11
      ? `https://www.youtube-nocookie.com/embed/${match[2]}?rel=0&modestbranding=1&playsinline=1`
      : null;
  };

  // Helper para detectar Vimeo
  const getVimeoEmbedUrl = (url) => {
    if (!url) return null;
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
      className={`glass-card rounded-3xl overflow-hidden border border-white/15 bg-carbon-950 shadow-2xl space-y-3 p-4 sm:p-6 relative group ${className}`}
    >
      {/* 1. Header del Reproductor */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3.5">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1">
              <Film className="w-3 h-3 text-amber-500" />
              <span>Cinemática 4K Ultra HD</span>
            </span>
            <span className="text-[10px] font-mono text-slate-500 hidden sm:inline-block">
              Streaming HTTP 206 / Multi-Frame
            </span>
          </div>
          <h3 className="text-sm sm:text-base font-black text-white">{title}</h3>
          {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-mono text-[11px]">Calidad Máxima</span>
        </div>
      </div>

      {/* 2. Área de Video */}
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-white/10 shadow-inner">
        {/* Caso A: Embed de YouTube o Vimeo */}
        {isEmbed ? (
          <iframe
            src={youtubeUrl || vimeoUrl}
            title={title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          ></iframe>
        ) : videoUrl ? (
          /* Caso B: Video Nativo MP4 / WebM / Streaming 206 */
          <div
            className="relative w-full h-full flex items-center justify-center cursor-pointer"
            onClick={togglePlay}
            onMouseEnter={() => setShowControls(true)}
            onMouseLeave={() => setShowControls(false)}
          >
            <video
              ref={videoRef}
              src={videoUrl}
              poster={thumbnailUrl || "/images/showroom/kenworth_after.jpg"}
              playsInline
              loop
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onWaiting={() => setLoading(true)}
              onPlaying={() => setLoading(false)}
              className="w-full h-full object-cover"
            />

            {/* Spinner si está cargando buffer */}
            {loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-xs">
                <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
              </div>
            )}

            {/* Botón Central de Play/Pause Flotante */}
            {!isPlaying && !loading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs transition-all">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-amber-500 to-amber-400 text-carbon-950 flex items-center justify-center shadow-2xl shadow-amber-500/50 hover:scale-110 transition-transform">
                  <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-current ml-1" />
                </div>
              </div>
            )}

            {/* Barra de Controles Inferior Flotante */}
            <div
              onClick={(e) => e.stopPropagation()}
              className={`absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-carbon-950 via-carbon-950/80 to-transparent flex items-center justify-between transition-opacity duration-300 ${
                showControls || !isPlaying ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            >
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className="p-2 rounded-xl bg-carbon-800/80 text-white hover:bg-carbon-700 transition-colors"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  className="p-2 rounded-xl bg-carbon-800/80 text-white hover:bg-carbon-700 transition-colors"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-slate-400 hidden sm:inline-block">
                  Mellos Truck 4K Cinematic
                </span>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="p-2 rounded-xl bg-carbon-800/80 text-white hover:bg-carbon-700 transition-colors"
                  title="Pantalla Completa"
                >
                  <Maximize className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Caso C: Fallback amigable si aún no han asignado video */
          <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 bg-gradient-to-b from-carbon-900 to-carbon-950">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-inner">
              <Film className="w-7 h-7" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-200">Video Cinemático Disponible en Taller</p>
              <p className="text-xs text-slate-400 mt-1 max-w-md">
                Las tomas aéreas con dron y pruebas de escape se graban al momento de concluir la fase final de pintura y montaje.
              </p>
            </div>
            <span className="text-[10px] font-mono px-3 py-1 rounded-full bg-carbon-800 text-amber-400/90 border border-white/5">
              4K ProRes Ready
            </span>
          </div>
        )}
      </div>

      {/* 3. Footer Informativo */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Grabación profesional realizada en instalaciones de Mellos Truck</span>
        </span>
        <span className="font-mono text-slate-500">60 FPS • Audio Hi-Fi</span>
      </div>
    </div>
  );
}
