import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ExternalLink,
  MessageCircle,
  Truck,
  X,
} from 'lucide-react';
import type { ShowroomHotspot } from '@/types/workshop';

export interface TransformationProject {
  id: string;
  name: string;
  plate: string;
  badge: string;
  beforeImage: string;
  afterImage: string;
  magicLink?: string;
  summary: string;
  specs?: { icon: string; label: string; value: string }[];
  hotspots?: ShowroomHotspot[];
}

export interface TransformationShowcaseProps {
  config?: any;
  whatsappNumber?: string;
  companyTag?: string;
  onOpenQuote?: () => void;
}

export const TransformationShowcase: React.FC<TransformationShowcaseProps> = ({
  config = {},
  whatsappNumber = '573104567890',
  companyTag = '',
  onOpenQuote,
}) => {
  const beforeAfter = config?.beforeAfter || {};
  const cleanWaNumber = String(whatsappNumber).replace(/\D/g, '') || '573104567890';

  const defaultProjects: TransformationProject[] = [
    {
      id: 'kw-wtl892',
      name: 'Kenworth T800',
      plate: 'WTL-892',
      badge: 'ACERO ESPEJO 304',
      beforeImage: '/images/showroom/kenworth_before.jpg',
      afterImage: '/images/showroom/kenworth_after.jpg',
      magicLink: companyTag ? `/${companyTag}/galeria/Kenworth-T800-Placa-WTL892` : '#',
      summary: 'Bomper artesanal de 20", visera tipo espejo y doble corneta Hadley neumática.',
    },
    {
      id: 'mack-vision',
      name: 'Mack Vision Elite',
      plate: 'MKV-404',
      badge: 'CUSTOM BLACK & GOLD',
      beforeImage: '/images/showroom/kenworth_before.jpg',
      afterImage: '/images/showroom/mack_truck_custom.jpg',
      magicLink: companyTag ? `/${companyTag}/galeria/Mack-Vision-Placa-MKV404` : '#',
      summary: 'Pintura tricapa negro profundo, visera aerodinámica e iluminación LED perimetral.',
    },
    {
      id: 'peterbilt-389',
      name: 'Peterbilt 389 Classic',
      plate: 'PET-389',
      badge: 'SHOW TRUCK AMERICANO',
      beforeImage: '/images/showroom/kenworth_before.jpg',
      afterImage: '/images/showroom/peterbilt_truck_custom.jpg',
      magicLink: companyTag ? `/${companyTag}/galeria/Peterbilt-389-Placa-PET389` : '#',
      summary: 'Trompa extendida clásica, chimeneas monstruo de 8" y visera estilo americano.',
    },
  ];

  const projects: TransformationProject[] =
    beforeAfter.projects && beforeAfter.projects.length > 0
      ? beforeAfter.projects
      : defaultProjects;

  const [activeProjectId, setActiveProjectId] = useState(projects[0]?.id || 'kw-wtl892');
  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || defaultProjects[0];

  useEffect(() => {
    if (projects.length > 0 && !projects.find((p) => p.id === activeProjectId)) {
      setActiveProjectId(projects[0].id);
    }
  }, [projects, activeProjectId]);

  const [viewMode, setViewMode] = useState<'after' | 'before' | 'side' | 'slider'>('after');
  const [showHotspots, setShowHotspots] = useState(true);
  const [selectedHotspot, setSelectedHotspot] = useState<ShowroomHotspot | null>(null);

  const [sliderPos, setSliderPos] = useState(50);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  const defaultHotspots: ShowroomHotspot[] = [
    {
      id: 'bumper',
      tag: 'BOMPER ARTESANAL',
      title: 'Bomper de Acero Inoxidable de 20" con Luces LED & Soldadura TIG',
      subtitle: 'Corte láser de precisión con acabado tipo espejo y acoples de aire ocultos.',
      image: '/images/showroom/detail_bumper_chrome.jpg',
      x: 28,
      y: 78,
    },
    {
      id: 'visera',
      tag: 'VISERA & CORNETAS',
      title: 'Visera Americana en Acero Espejo & Doble Corneta Hadley',
      subtitle: 'Acero inoxidable calidad 304 acompañada de cornetas Hadley neumáticas de 24V.',
      image: '/images/showroom/detail_visera_cornetas.jpg',
      x: 68,
      y: 20,
    },
    {
      id: 'rines',
      tag: 'RINES & COPAS SPIKES',
      title: 'Rines Pulidos Alcoa, Spikes en Punta & Luces Ámbar de Bajo Chasis',
      subtitle: 'Tratamiento de pulido artesanal a espejo con tuercas cónicas de seguridad.',
      image: '/images/showroom/detail_rines_spikes.jpg',
      x: 48,
      y: 74,
    },
  ];

  const defaultSpecs = [
    { icon: '⏱️', label: 'Tiempo en Taller', value: '8 Días Hábiles' },
    { icon: '🛡️', label: 'Garantía Soldadura', value: 'De por Vida (TIG)' },
    { icon: '💎', label: 'Acabado Principal', value: 'Inox 304 Espejo' },
    { icon: '⚡', label: 'Nivel Modificación', value: 'Stage 3 (Full Custom)' },
  ];

  const hotspots: ShowroomHotspot[] =
    activeProject?.hotspots && activeProject.hotspots.length > 0
      ? activeProject.hotspots
      : beforeAfter.hotspots && beforeAfter.hotspots.length > 0
      ? beforeAfter.hotspots
      : defaultHotspots;

  const specs =
    activeProject?.specs && activeProject.specs.length > 0
      ? activeProject.specs
      : beforeAfter.specs && beforeAfter.specs.length > 0
      ? beforeAfter.specs
      : defaultSpecs;

  const updateSlider = useCallback((clientX: number) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    let pct = (x / rect.width) * 100;
    pct = Math.max(0, Math.min(100, pct));
    setSliderPos(pct);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDraggingSlider(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    updateSlider(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSlider) return;
    updateSlider(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDraggingSlider(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  return (
    <div className="space-y-6">
      {/* Project Selector Bar */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto pb-2 scrollbar-none">
        <div className="flex items-center gap-2">
          {projects.map((proj) => {
            const isActive = proj.id === activeProjectId;
            return (
              <button
                key={proj.id}
                onClick={() => setActiveProjectId(proj.id)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-amber-500/10 border-amber-500 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <Truck className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                <span>{proj.name}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/40 text-slate-300 font-mono">
                  {proj.plate}
                </span>
              </button>
            );
          })}
        </div>

        {/* View mode toggle */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 shrink-0">
          <button
            onClick={() => setViewMode('after')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === 'after' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            ⚡ Después
          </button>
          <button
            onClick={() => setViewMode('before')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === 'before' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            🛠️ Antes
          </button>
          <button
            onClick={() => setViewMode('slider')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === 'slider' ? 'bg-slate-800 text-amber-400' : 'text-slate-400 hover:text-white'
            }`}
          >
            🔄 Deslizador
          </button>
          <button
            onClick={() => setShowHotspots(!showHotspots)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
              showHotspots
                ? 'border-amber-500/40 text-amber-400 bg-amber-500/10'
                : 'border-slate-800 text-slate-500 hover:text-slate-300'
            }`}
            title="Activar / Desactivar puntos de inspección"
          >
            <Sparkles className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Showcase Stage */}
      <div className="relative rounded-2xl overflow-hidden border border-amber-500/30 bg-slate-950 shadow-2xl">
        <div
          ref={sliderContainerRef}
          onPointerDown={viewMode === 'slider' ? handlePointerDown : undefined}
          onPointerMove={viewMode === 'slider' ? handlePointerMove : undefined}
          onPointerUp={viewMode === 'slider' ? handlePointerUp : undefined}
          onPointerCancel={viewMode === 'slider' ? handlePointerUp : undefined}
          className="relative w-full aspect-16/9 max-h-[560px] overflow-hidden select-none touch-none"
        >
          {/* Base Image (Before) */}
          <img
            src={activeProject.beforeImage}
            alt="Estado inicial"
            className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
              viewMode === 'after' ? 'hidden' : 'block'
            }`}
          />
          {viewMode !== 'after' && (
            <div className="absolute top-4 left-4 z-10 px-3 py-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-slate-700 text-slate-300 text-xs font-bold tracking-wider uppercase pointer-events-none">
              Antes (Ingreso a Patio)
            </div>
          )}

          {/* Top Layer (After) */}
          <div
            className={`absolute inset-0 w-full h-full pointer-events-none ${
              viewMode === 'before' ? 'hidden' : 'block'
            }`}
            style={{
              clipPath:
                viewMode === 'slider'
                  ? `inset(0 calc(100% - ${sliderPos}%) 0 0)`
                  : 'none',
              WebkitClipPath:
                viewMode === 'slider'
                  ? `inset(0 calc(100% - ${sliderPos}%) 0 0)`
                  : 'none',
            }}
          >
            <img
              src={activeProject.afterImage}
              alt="Personalizado"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-lg bg-amber-500/90 backdrop-blur-md text-slate-950 text-xs font-extrabold tracking-wider uppercase pointer-events-none shadow-lg shadow-amber-500/20">
              Después (Custom)
            </div>
          </div>

          {/* Slider bar */}
          {viewMode === 'slider' && (
            <div
              className="absolute top-0 bottom-0 z-20 pointer-events-none flex flex-col items-center"
              style={{ left: `${sliderPos}%`, transform: 'translateX(-50%)' }}
            >
              <div className="flex-1 w-[3px] bg-gradient-to-b from-amber-400 via-amber-500 to-amber-600 shadow-[0_0_12px_rgba(245,158,11,0.9)]" />
              <div
                className={`w-10 h-10 rounded-full bg-slate-950 border-2 border-amber-500 flex items-center justify-center shadow-xl transition-transform ${
                  isDraggingSlider ? 'scale-115' : 'scale-100'
                }`}
              >
                <div className="flex gap-0.5">
                  <div className="w-1 h-3 bg-amber-400 rounded-full" />
                  <div className="w-1 h-3 bg-amber-400 rounded-full" />
                </div>
              </div>
              <div className="flex-1 w-[3px] bg-gradient-to-t from-amber-400 via-amber-500 to-amber-600 shadow-[0_0_12px_rgba(245,158,11,0.9)]" />
            </div>
          )}

          {/* Hotspots Interactive Pins */}
          {showHotspots && (viewMode === 'after' || viewMode === 'slider') && (
            <>
              {hotspots.map((spot) => (
                <button
                  key={spot.id}
                  onClick={() => setSelectedHotspot(spot)}
                  style={{ top: `${spot.y}%`, left: `${spot.x}%` }}
                  className="absolute z-20 -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none"
                  title={spot.title}
                >
                  <div className="relative flex items-center justify-center">
                    <span className="absolute w-8 h-8 rounded-full bg-amber-500/30 animate-ping pointer-events-none" />
                    <span className="w-7 h-7 rounded-full bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.9)] border-2 border-slate-950 group-hover:scale-125 transition-transform">
                      +
                    </span>
                    <span className="absolute bottom-full mb-2 hidden group-hover:block whitespace-nowrap bg-slate-950/95 border border-amber-500/40 text-amber-300 font-bold text-[11px] px-2.5 py-1 rounded-md shadow-xl backdrop-blur-md">
                      {spot.tag}
                    </span>
                  </div>
                </button>
              ))}
            </>
          )}
        </div>

        {/* Bottom Details Drawer inside card */}
        <div className="p-6 bg-slate-900/90 border-t border-slate-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] font-black tracking-widest uppercase">
                  {activeProject.badge}
                </span>
                <h3 className="text-xl font-bold text-white tracking-tight">
                  {activeProject.name}
                </h3>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 font-mono text-slate-300 font-bold">
                  {activeProject.plate}
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                {activeProject.summary}
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {onOpenQuote && (
                <button
                  onClick={onOpenQuote}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Cotizar Proyecto</span>
                </button>
              )}
              {activeProject.magicLink && activeProject.magicLink !== '#' && (
                <Link
                  to={activeProject.magicLink}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 border border-slate-700 transition cursor-pointer"
                >
                  <span>Ver Ficha 4K</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-800/80">
            {specs.map((spec: any, idx: number) => (
              <div key={idx} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-3">
                <span className="text-xl">{spec.icon}</span>
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-slate-500">{spec.label}</p>
                  <p className="text-xs font-bold text-slate-200">{spec.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hotspot Inspection Modal */}
      {selectedHotspot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-amber-500/40 p-6 shadow-2xl">
            <button
              onClick={() => setSelectedHotspot(null)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-full h-56 rounded-xl overflow-hidden mb-4 border border-slate-800">
              <img
                src={selectedHotspot.image}
                alt={selectedHotspot.title}
                className="w-full h-full object-cover"
              />
            </div>

            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[10px] font-bold tracking-widest uppercase border border-amber-500/30">
              {selectedHotspot.tag}
            </span>
            <h4 className="text-base font-bold text-white mt-1.5">{selectedHotspot.title}</h4>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">{selectedHotspot.subtitle}</p>

            <div className="mt-5 pt-4 border-t border-slate-800 flex justify-end">
              <a
                href={`https://wa.me/${cleanWaNumber}?text=Hola,%20me%20interesa%20el%20acabado%20${encodeURIComponent(
                  selectedHotspot.title
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Consultar por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransformationShowcase;
