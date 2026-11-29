import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldCheck,
  MessageCircle,
  ChevronLeft,
  Share2,
  Check,
  AlertCircle,
  X,
} from 'lucide-react';
import { fetchCompanyBySlugOrId } from '@/services/companyService';
import {
  fetchShowroomProjectBySlug,
  fetchWorkOrderByPlateOrSlug,
} from '@/services/workshopService';
import { BeforeAfterSlider } from '@/components/workshop/BeforeAfterSlider';
import { CinematicVideoPlayer } from '@/components/workshop/CinematicVideoPlayer';
import { Spinner } from '@/components/ui/Spinner';
import type { Company } from '@/types/company';
import type { ShowroomProject, ShowroomHotspot, WorkOrder } from '@/types/workshop';

export const PublicWorkshopShowroomView: React.FC = () => {
  const { companyTag, slug } = useParams<{ companyTag: string; slug: string }>();

  const [company, setCompany] = useState<Company | null>(null);
  const [project, setProject] = useState<ShowroomProject | null>(null);
  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [selectedHotspot, setSelectedHotspot] = useState<ShowroomHotspot | null>(null);

  useEffect(() => {
    async function loadData() {
      if (!companyTag || !slug) {
        setError('Enlace incompleto.');
        setLoading(false);
        return;
      }
      try {
        const comp = await fetchCompanyBySlugOrId(companyTag);
        if (!comp) {
          setError('Empresa o taller no encontrado.');
          setLoading(false);
          return;
        }
        setCompany(comp);

        // Try finding showroom project first
        const sr = await fetchShowroomProjectBySlug(comp.id, slug);
        if (sr) {
          setProject(sr);
        } else {
          // Fallback to work order by slug
          const wo = await fetchWorkOrderByPlateOrSlug(comp.id, slug);
          if (wo) {
            setOrder(wo);
          } else {
            setError('Proyecto o ficha de vehículo no encontrada.');
          }
        }
      } catch (err: any) {
        setError(err.message || 'Error cargando datos del showroom.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [companyTag, slug]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-amber-500">
        <div className="text-center space-y-3">
          <Spinner className="w-10 h-10 border-amber-500 border-t-transparent mx-auto" />
          <p className="font-mono text-xs tracking-widest text-slate-400">CARGANDO FICHA TÉCNICA 4K...</p>
        </div>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-center">
        <div className="max-w-md p-8 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold">Ficha No Encontrada</h2>
          <p className="text-xs text-slate-400 mt-2">{error || 'El vehículo solicitado no está disponible.'}</p>
          <Link
            to={`/${companyTag}/taller`}
            className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider"
          >
            Volver al Taller
          </Link>
        </div>
      </div>
    );
  }

  // Normalize project info from either ShowroomProject or WorkOrder
  const vehicleTitle = project
    ? `${project.brand} ${project.line}`
    : order
    ? `${order.marca} ${order.linea}`
    : 'Vehículo Pesado';

  const plate = project?.plate || order?.placa || '';
  const clientName = project?.clientName || order?.cliente || 'Propietario Transportador';
  const description = project?.description || order?.descripcion || '';
  const beforeImg = project?.before_url || order?.before_url || '/images/showroom/kenworth_before.jpg';
  const afterImg = project?.after_url || order?.after_url || '/images/showroom/kenworth_after.jpg';

  const defaultSpecs = [
    { icon: '⏱️', label: 'Tiempo en Taller', value: '8 Días Hábiles' },
    { icon: '🛡️', label: 'Garantía Soldadura', value: 'De por Vida (TIG)' },
    { icon: '💎', label: 'Acabado Principal', value: 'Inox 304 Espejo' },
    { icon: '⚡', label: 'Nivel Modificación', value: 'Stage 3 (Full Custom)' },
  ];

  const specs = project?.specs || defaultSpecs;
  const hotspots: ShowroomHotspot[] = project?.hotspots || [
    {
      id: 'bumper',
      tag: 'BOMPER ARTESANAL',
      title: 'Bomper de Acero Inox 20" Corte Láser',
      subtitle: 'Corte láser computarizado con acabado espejo y platinas reforzadas.',
      image: '/images/showroom/detail_bumper_chrome.jpg',
      x: 28,
      y: 78,
    },
    {
      id: 'visera',
      tag: 'VISERA & CORNETAS',
      title: 'Visera Americana Espejo & Cornetas',
      subtitle: 'Drop visor con cornetas Hadley neumáticas de 24V.',
      image: '/images/showroom/detail_visera_cornetas.jpg',
      x: 68,
      y: 20,
    },
  ];

  const cleanWaNumber = String(company.phone || '573104567890').replace(/\D/g, '');

  return (
    <div className="min-h-screen bg-[#07080b] text-[#f1f5f9] font-sans antialiased selection:bg-amber-500 selection:text-black">
      {/* Top Header */}
      <header className="border-b border-white/5 bg-[#0c0e14]/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
          <Link
            to={`/${companyTag}/taller`}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white transition"
          >
            <ChevronLeft className="w-4 h-4 text-amber-500" />
            <span>Volver al Taller</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-500 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? '¡Copiado!' : 'Compartir'}</span>
            </button>

            <a
              href={`https://wa.me/${cleanWaNumber}?text=Hola,%20vi%20la%20mula%20${encodeURIComponent(
                vehicleTitle
              )}%20(Placa%20${plate})%20y%20quiero%20cotizar%20un%20trabajo%20similar`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 hover:brightness-110 flex items-center gap-1.5 transition cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Cotizar Trabajo Similar</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-10">
        {/* Title & Badge */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded bg-black/80 text-amber-400 font-mono font-black text-xs border border-amber-500/40">
              {plate}
            </span>
            <span className="px-2.5 py-1 rounded bg-amber-500/10 text-amber-400 text-[10px] font-black uppercase tracking-widest border border-amber-500/30">
              PROYECTO OFICIAL • 4K
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white uppercase tracking-tight">
            {vehicleTitle}
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Propietario: <strong className="text-white">{clientName}</strong> • {description}
          </p>
        </div>

        {/* Before/After Interactive Slider */}
        <div className="rounded-2xl overflow-hidden border border-amber-500/30 bg-slate-950 shadow-2xl p-2">
          <BeforeAfterSlider
            beforeImage={beforeImg}
            afterImage={afterImg}
            aspectRatio="16/9"
          />
        </div>

        {/* Cinematic Video Showcase (if available) */}
        {project?.video_url && (
          <CinematicVideoPlayer
            videoUrl={project.video_url}
            title={`Toma Cinemática • ${vehicleTitle}`}
            subtitle="Inspección visual de acabados, chasis e iluminación en ruta"
          />
        )}

        {/* Technical Specs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {specs.map((sp: any, idx: number) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 flex items-center gap-3">
              <span className="text-2xl">{sp.icon}</span>
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">{sp.label}</p>
                <p className="text-xs sm:text-sm font-bold text-white mt-0.5">{sp.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Hotspots Detail Inspection */}
        {hotspots.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Puntos de Inspección Detalle Artesanal</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {hotspots.map((spot) => (
                <div
                  key={spot.id}
                  onClick={() => setSelectedHotspot(spot)}
                  className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden p-4 flex gap-4 items-center hover:border-amber-500/40 transition cursor-pointer group"
                >
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 shrink-0">
                    <img
                      src={spot.image}
                      alt={spot.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-amber-500 tracking-widest uppercase">
                      {spot.tag}
                    </span>
                    <h4 className="text-sm font-bold text-white group-hover:text-amber-400 transition mt-0.5">
                      {spot.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{spot.subtitle}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Workshop Guarantee Stamp */}
        <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-[#0c0e14] border border-amber-500/30 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Garantía de Obra y Pailería en Acero 304</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Soldadura TIG de precisión con garantía de por vida contra desprendimientos en carretera.
              </p>
            </div>
          </div>

          <a
            href={`https://wa.me/${cleanWaNumber}?text=Hola,%20quisiera%20cotizar%20un%20proyecto%20para%20mi%20mula`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-500/20 shrink-0 flex items-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Hablar con el Taller</span>
          </a>
        </div>
      </main>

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

            <div className="w-full h-60 rounded-xl overflow-hidden mb-4 border border-slate-800">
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

export default PublicWorkshopShowroomView;
