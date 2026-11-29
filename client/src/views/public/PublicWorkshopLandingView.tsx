import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Sparkles,
  Truck,
  CheckCircle2,
  Clock,
  Phone,
  MessageCircle,
  MapPin,
  ExternalLink,
  ArrowRight,
  X,
  Eye,
  AlertCircle,
} from 'lucide-react';
import { fetchCompanyBySlugOrId } from '@/services/companyService';
import {
  fetchWorkshopLandingConfig,
  fetchWorkshopParts,
  createWorkshopQuote,
} from '@/services/workshopService';
import { TransformationShowcase } from '@/components/workshop/TransformationShowcase';
import { TruckTrackerModal } from '@/components/workshop/TruckTrackerModal';
import { QuickQuoteModal } from '@/components/workshop/QuickQuoteModal';
import { ProductDetailModal } from '@/components/workshop/ProductDetailModal';
import { Spinner } from '@/components/ui/Spinner';
import type { Company } from '@/types/company';
import type { WorkshopLandingConfig, WorkshopPart } from '@/types/workshop';
import { DEFAULT_WORKSHOP_LANDING_CONFIG } from '@/types/workshop';

export const PublicWorkshopLandingView: React.FC = () => {
  const { companyTag } = useParams<{ companyTag: string }>();

  const [company, setCompany] = useState<Company | null>(null);
  const [config, setConfig] = useState<WorkshopLandingConfig | null>(null);
  const [parts, setParts] = useState<WorkshopPart[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedPartForDetail, setSelectedPartForDetail] = useState<WorkshopPart | null>(null);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);

  // In-page quote form
  const [quoteName, setQuoteName] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteVehicle, setQuoteVehicle] = useState('Kenworth T800');
  const [quoteService, setQuoteService] = useState('Bomper de Acero Inoxidable 20"');
  const [quoteCity, setQuoteCity] = useState('');
  const [submittingQuote, setSubmittingQuote] = useState(false);
  const [quoteSubmitted, setQuoteSubmitted] = useState(false);

  useEffect(() => {
    async function loadData() {
      if (!companyTag) {
        setError('No se especificó la empresa.');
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

        const [cfg, pts] = await Promise.all([
          fetchWorkshopLandingConfig(comp.id),
          fetchWorkshopParts(comp.id),
        ]);

        setConfig(cfg || ({ ...DEFAULT_WORKSHOP_LANDING_CONFIG, companyId: comp.id } as WorkshopLandingConfig));
        setParts(pts);
      } catch (err: any) {
        setError(err.message || 'Error cargando datos del taller.');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [companyTag]);

  const handleInPageQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company || !quoteName || !quotePhone) return;
    setSubmittingQuote(true);
    try {
      await createWorkshopQuote(company.id, {
        client_name: quoteName,
        phone: quotePhone,
        city: quoteCity,
        vehicle_type: quoteVehicle,
        service: quoteService,
        status: 'nueva',
      });
      setQuoteSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingQuote(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-amber-500">
        <div className="text-center space-y-3">
          <Spinner className="w-10 h-10 border-amber-500 border-t-transparent mx-auto" />
          <p className="font-mono text-xs tracking-widest text-slate-400">CARGANDO TALLER 4K...</p>
        </div>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-center">
        <div className="max-w-md p-8 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100">
          <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold">Taller No Disponible</h2>
          <p className="text-xs text-slate-400 mt-2">{error || 'No se encontró la empresa solicitada.'}</p>
          <Link
            to="/"
            className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider"
          >
            Ir al Inicio
          </Link>
        </div>
      </div>
    );
  }

  const landing = config || (DEFAULT_WORKSHOP_LANDING_CONFIG as any);
  const cleanWaNumber = String(landing.whatsappNumber || '573104567890').replace(/\D/g, '');

  return (
    <div className="min-h-screen bg-[#07080b] text-[#f1f5f9] font-sans antialiased selection:bg-amber-500 selection:text-black">
      {/* 1. Announcement Bar */}
      {landing.announcementBar?.enabled && !announcementDismissed && (
        <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-slate-950 py-2 px-4 text-xs font-bold flex items-center justify-between sticky top-0 z-50 shadow-md">
          <div className="flex items-center gap-2 mx-auto truncate">
            <span className="px-2 py-0.5 rounded bg-black/20 text-[10px] font-black uppercase tracking-wider">
              {landing.announcementBar.badgeText}
            </span>
            <span className="truncate">{landing.announcementBar.message}</span>
            <button
              onClick={() => setIsQuoteModalOpen(true)}
              className="underline ml-2 hover:opacity-80 hidden sm:inline cursor-pointer"
            >
              {landing.announcementBar.buttonText}
            </button>
          </div>
          <button
            onClick={() => setAnnouncementDismissed(true)}
            className="text-black/60 hover:text-black p-1 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. Dark Industrial Header */}
      <header className="border-b border-white/5 bg-[#0c0e14]/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          {/* Logo & Brand */}
          <Link to={`/${companyTag}/taller`} className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 p-0.5 shadow-lg shadow-amber-500/20">
              <div className="w-full h-full bg-[#07080b] rounded-[10px] flex items-center justify-center overflow-hidden">
                {company.logoUrl ? (
                  <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
                ) : (
                  <Truck className="w-6 h-6 text-amber-500" />
                )}
              </div>
            </div>
            <div>
              <span className="text-base font-black tracking-tight text-white block uppercase">
                {company.name}
              </span>
              <span className="text-[10px] font-mono tracking-widest text-amber-500 font-bold uppercase block">
                Taller Pesados & Container
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-slate-300">
            <a href="#showroom" className="hover:text-amber-400 transition">
              Showroom 4K
            </a>
            <a href="#container" className="hover:text-amber-400 transition">
              Container Repuestos
            </a>
            <a href="#cotizar" className="hover:text-amber-400 transition">
              Cotizar Nave
            </a>
            <a href="#ubicacion" className="hover:text-amber-400 transition">
              Patio & Taller
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsTrackerOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 border border-amber-500/30 text-xs font-bold flex items-center gap-1.5 shadow-md transition cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Rastrear Mula</span>
            </button>

            <a
              href={`https://wa.me/${cleanWaNumber}?text=Hola,%20quiero%20cotizar%20accesorios%20y%20trabajo%20de%20taller`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-amber-500/25 flex items-center gap-1.5 transition cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">WhatsApp Taller</span>
            </a>
          </div>
        </div>
      </header>

      {/* 3. Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-24 border-b border-white/5">
        <div className="absolute inset-0 bg-radial from-amber-500/5 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column (Copy) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-black tracking-widest uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{landing.hero?.badgeText || '★ TALLER DE MODIFICACIONES ARTESANALES'}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08] uppercase">
                {landing.hero?.headline || 'TRANSFORMAMOS TU MULA EN UNA LEYENDA DEL ASFALTO'}
              </h1>

              <p className="text-sm sm:text-base text-slate-400 max-w-xl leading-relaxed">
                {landing.hero?.subtitle ||
                  'Especialistas en acero inoxidable calidad 304, corte láser computarizado, viseras tipo espejo, bompers de lujo y tienda física en container.'}
              </p>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => setIsQuoteModalOpen(true)}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-xl shadow-amber-500/25 flex items-center gap-2 cursor-pointer"
                >
                  <span>Cotizar Mi Nave Ahora</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href="#showroom"
                  className="px-6 py-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-bold text-xs uppercase tracking-wider border border-slate-700/80 flex items-center gap-2 transition"
                >
                  <Eye className="w-4 h-4 text-amber-400" />
                  <span>Explorar Showroom</span>
                </a>
              </div>

              {/* Metrics Counter Pills */}
              <div className="grid grid-cols-3 gap-3 pt-6 border-t border-white/10">
                {landing.metrics?.map((m: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-white/5">
                    <p className="text-lg sm:text-xl font-black text-amber-400 font-mono">{m.value}</p>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-0.5">
                      {m.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column (Hero Featured Truck Card) */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-amber-500/40 bg-slate-950 shadow-2xl p-1 group">
                <div className="relative h-96 sm:h-[420px] rounded-xl overflow-hidden">
                  <img
                    src={landing.hero?.featuredTruck?.imageUrl || '/images/showroom/kenworth_after.jpg'}
                    alt="Proyecto Insignia"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-md bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-widest shadow-md">
                    {landing.hero?.featuredTruck?.tag || 'PROYECTO INSIGNIA'}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-xl font-black text-white">
                      {landing.hero?.featuredTruck?.title || 'Kenworth T800 Aerocab'}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1">
                      {landing.hero?.featuredTruck?.specs || 'Bomper 20" corte láser • Visera espejo'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Live Transformation Studio (Showroom) */}
      <section id="showroom" className="py-20 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="text-xs font-black tracking-widest text-amber-500 uppercase">
              {landing.beforeAfter?.subheading || 'EL CAMBIO HABLA POR SÍ SOLO'}
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight">
              {landing.beforeAfter?.title || 'Estudio Cinemático de Transformaciones'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              {landing.beforeAfter?.description ||
                'Compara en alta definición el estado de llegada al taller contra la entrega final en acero inoxidable 304 calidad espejo.'}
            </p>
          </div>

          <TransformationShowcase
            config={landing}
            whatsappNumber={cleanWaNumber}
            companyTag={companyTag}
            onOpenQuote={() => setIsQuoteModalOpen(true)}
          />
        </div>
      </section>

      {/* 5. Container Inventory Catalog Preview */}
      <section id="container" className="py-20 border-b border-white/5 bg-[#0a0c12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-black tracking-widest text-amber-500 uppercase">
                TIENDA EN CONTAINER
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-white uppercase tracking-tight mt-1">
                Repuestos & Lujos en Stock Físico
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Piezas de entrega inmediata listas para montar en patio o despachar a nivel nacional.
              </p>
            </div>

            <button
              onClick={() => setIsQuoteModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-amber-500 text-slate-200 text-xs font-bold flex items-center gap-2 transition"
            >
              <span>Consultar Catálogo Completo</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {parts.slice(0, 6).map((part) => (
              <div
                key={part.id}
                className="rounded-2xl bg-slate-900/60 border border-white/5 overflow-hidden shadow-lg flex flex-col justify-between hover:border-amber-500/40 transition group"
              >
                <div
                  onClick={() => setSelectedPartForDetail(part)}
                  className="cursor-pointer"
                >
                  <div className="relative h-48 bg-slate-950 overflow-hidden">
                    <img
                      src={part.imagen_url || '/images/showroom/detail_bumper_chrome.jpg'}
                      alt={part.nombre}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded bg-black/85 text-amber-400 font-mono font-bold text-xs">
                      {part.sku}
                    </div>
                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-amber-500/90 text-slate-950 font-black text-[10px] uppercase">
                      {part.categoria}
                    </div>
                  </div>

                  <div className="p-5">
                    <h3 className="text-base font-bold text-white group-hover:text-amber-400 transition">
                      {part.nombre}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
                      {part.descripcion}
                    </p>

                    <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
                      <span className="text-xs text-slate-400">Precio Taller:</span>
                      <span className="font-mono text-base font-black text-amber-400">
                        ${part.precio.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 pt-0">
                  <button
                    onClick={() => setSelectedPartForDetail(part)}
                    className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-amber-400 group-hover:text-slate-950" />
                    <span>Ver Ficha & Pedir</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Quote Form Section */}
      <section id="cotizar" className="py-20 border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-slate-900 border border-amber-500/30 p-8 sm:p-12 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="text-center max-w-xl mx-auto mb-8 space-y-2">
              <span className="text-xs font-black tracking-widest text-amber-500 uppercase">
                AGENDA TU CUPO EN PATIO
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
                Cotiza Tu Proyecto en 2 Minutos
              </h2>
              <p className="text-xs text-slate-400">
                Dinos qué mula tienes y te responderemos con presupuesto y fecha garantizada de entrega.
              </p>
            </div>

            {!quoteSubmitted ? (
              <form onSubmit={handleInPageQuoteSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Nombre Completo *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Don Gustavo Ramírez"
                      value={quoteName}
                      onChange={(e) => setQuoteName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Teléfono / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="310 123 4567"
                      value={quotePhone}
                      onChange={(e) => setQuotePhone(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Modelo / Marca
                    </label>
                    <input
                      type="text"
                      placeholder="Kenworth T800"
                      value={quoteVehicle}
                      onChange={(e) => setQuoteVehicle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Ciudad
                    </label>
                    <input
                      type="text"
                      placeholder="Medellín"
                      value={quoteCity}
                      onChange={(e) => setQuoteCity(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Trabajo Requerido
                    </label>
                    <select
                      value={quoteService}
                      onChange={(e) => setQuoteService(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value='Bomper de Acero Inoxidable 20"'>Bomper de Acero Inoxidable 20"</option>
                      <option value="Visera Americana Drop Visor & Cornetas">Visera Drop Visor & Cornetas</option>
                      <option value="Rines Alcoa & Copas Spikes">Rines Alcoa & Copas Spikes</option>
                      <option value="Iluminación LED Completa">Iluminación LED Completa</option>
                      <option value="Transformación Integral Stage 3">Transformación Integral Stage 3</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 text-center">
                  <button
                    type="submit"
                    disabled={submittingQuote}
                    className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 shadow-xl shadow-amber-500/25 cursor-pointer disabled:opacity-50"
                  >
                    {submittingQuote ? 'Enviando Solicitud...' : 'Solicitar Presupuesto por WhatsApp'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <h3 className="text-xl font-bold text-white">¡Solicitud Enviada con Éxito!</h3>
                <p className="text-xs text-slate-400">
                  Pronto te contactaremos. Si deseas agilizar la cotización, puedes pulsar el botón a continuación.
                </p>
                <div className="pt-3">
                  <a
                    href={`https://wa.me/${cleanWaNumber}?text=Hola,%20acabo%20de%20solicitar%20cotizaci%C3%B3n%20para%20${encodeURIComponent(
                      quoteVehicle
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-lg"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Hablar Ya por WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. Location & Patio Hours */}
      <section id="ubicacion" className="py-20 border-b border-white/5 bg-[#0a0c12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-4">
              <span className="text-xs font-black tracking-widest text-amber-500 uppercase">
                UBICACIÓN & PATIO DE MANIOBRAS
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
                Visítanos en Nuestro Patio de Taller
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                {landing.workshopNotice ||
                  'Patio amplio con capacidad para tractomulas doble troque, tres ejes y plataformas.'}
              </p>

              <div className="space-y-2.5 pt-2 text-xs text-slate-300">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{landing.locationText || company.address || 'Fontibón Zona Industrial, Bogotá D.C.'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{landing.openingHours || 'Lunes a Sábado: 7:30 AM - 6:00 PM'}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="font-mono">{company.phone || landing.whatsappNumber}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-4">
                {landing.googleMapsUrl && (
                  <a
                    href={landing.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-700"
                  >
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span>Google Maps</span>
                  </a>
                )}
                {landing.wazeUrl && (
                  <a
                    href={landing.wazeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 border border-slate-700"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-sky-400" />
                    <span>Waze</span>
                  </a>
                )}
              </div>
            </div>

            {/* Map Frame or Placeholder */}
            <div className="rounded-2xl overflow-hidden border border-white/10 h-72 bg-slate-900 flex items-center justify-center p-6 text-center text-slate-500">
              {company.googleMapsEmbedUrl ? (
                <iframe
                  src={company.googleMapsEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                />
              ) : (
                <div className="space-y-2">
                  <MapPin className="w-8 h-8 text-amber-500/60 mx-auto" />
                  <p className="font-bold text-white text-xs">{landing.locationText || company.name}</p>
                  <p className="text-[11px] text-slate-400">Patio de maniobras habilitado para tractomulas</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="py-8 border-t border-white/5 bg-[#07080b] text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} {company.name}. Todos los derechos reservados.</p>
          <p className="font-mono text-[11px]">
            SaaS Core Platform • Vertical Pesados & Taller
          </p>
        </div>
      </footer>

      {/* Floating Modals */}
      <TruckTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        companyId={company.id}
        whatsappNumber={cleanWaNumber}
      />

      <QuickQuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        companyId={company.id}
        whatsappNumber={cleanWaNumber}
      />

      <ProductDetailModal
        part={selectedPartForDetail}
        onClose={() => setSelectedPartForDetail(null)}
        whatsappNumber={cleanWaNumber}
        relatedParts={parts}
        onSelectPart={(p) => setSelectedPartForDetail(p)}
      />
    </div>
  );
};

export default PublicWorkshopLandingView;
