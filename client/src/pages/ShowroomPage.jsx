import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import BeforeAfterSlider from "../components/BeforeAfterSlider";
import CinematicVideoPlayer from "../components/CinematicVideoPlayer";
import QuickQuoteModal from "../components/QuickQuoteModal";
import { showroomService } from "../services/firebaseService.js";
import {
  Sparkles,
  Share2,
  Copy,
  Check,
  MessageCircle,
  Truck,
  ShieldCheck,
  Clock,
  ArrowLeft,
  ChevronRight,
  Printer,
  Download,
} from "lucide-react";

export default function ShowroomPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  useEffect(() => {
    const fetchShowroomData = async () => {
      setLoading(true);
      try {
        const res = await showroomService.getBySlug(slug);
        setData(res);
      } catch (err) {
        console.warn("Error cargando showroom:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchShowroomData();
  }, [slug]);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-carbon-950 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">
          Cargando Showroom Cinematográfico 4K...
        </p>
      </div>
    );
  }

  const { workOrder, showcase, sharing } = data || {};

  return (
    <div className="min-h-screen bg-carbon-950 text-slate-100 selection:bg-amber-500 selection:text-carbon-950 print:bg-white print:text-black print:min-h-0 print:p-0">
      {/* 1. Header Fijo / Barra Superior Glassmorphic */}
      <header className="sticky top-0 z-50 bg-carbon-950/85 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-3.5 flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Inicio</span>
          </Link>
          <span className="text-slate-600 hidden sm:inline">/</span>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-black text-carbon-950 text-xs">
              MT
            </div>
            <span className="font-extrabold text-sm text-white tracking-wider">
              MELLOS <span className="text-amber-400">TRUCK</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintCertificate}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-carbon-900 border border-white/10 text-slate-200 hover:text-white hover:bg-carbon-850 flex items-center gap-1.5 cursor-pointer"
            title="Imprimir Certificado de Entrega 4K"
          >
            <Printer className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Certificado 4K</span>
          </button>

          <button
            onClick={handleCopy}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
              copied
                ? "bg-emerald-500 text-carbon-950 border-emerald-400"
                : "bg-carbon-900 text-slate-200 border-white/10 hover:bg-carbon-850"
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? "¡Copiado!" : "Copiar Enlace"}</span>
          </button>

          <a
            href={sharing?.whatsappShareUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 text-carbon-950 shadow-md shadow-emerald-500/20 hover:brightness-110 transition-all flex items-center gap-1.5"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>Compartir WhatsApp</span>
          </a>
        </div>
      </header>

      {/* 2. Cuerpo Central del Showroom (Visible en Web / Oculto en Impresión) */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 print:hidden">
        {/* Encabezado del Vehículo */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-black uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Showroom Oficial Mellos Truck</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight font-display">
            {workOrder?.brand} {workOrder?.line}
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <span className="font-mono font-black text-sm sm:text-base px-3 py-1 rounded-lg bg-carbon-900 border border-white/15 text-amber-400 shadow-md">
              PLACA: {workOrder?.plate}
            </span>
            <span className="px-3 py-1 rounded-lg text-xs font-bold bg-carbon-900 text-slate-300 border border-white/10">
              Transportador: <strong className="text-white">{workOrder?.clientName}</strong>
            </span>
            <span className="px-3 py-1 rounded-lg text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              Estado: {workOrder?.status || "Entregado"}
            </span>
          </div>

          <p className="text-sm sm:text-base text-slate-400 pt-2 leading-relaxed">
            {workOrder?.description}
          </p>
        </div>

        {/* 3. Visor Interactivo de Antes vs Después */}
        <div className="glass-card rounded-3xl p-3 sm:p-5 border border-white/15 shadow-2xl">
          <div className="mb-4 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                Transformación Frontal & Cabina
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                Desliza la barra para comparar el cambio artesanal
              </h2>
            </div>
            <span className="text-xs text-slate-400">Acero 304 Grado Espejo</span>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/10">
            <BeforeAfterSlider
              beforeImage={showcase?.beforeAfter[0]?.before_url || "/images/showroom/kenworth_before.jpg"}
              afterImage={showcase?.beforeAfter[0]?.after_url || "/images/showroom/kenworth_after.jpg"}
              aspectRatio="16/9"
            />
          </div>
        </div>

        {/* 3.1 Video Cinemático 4K (Vuelo de Dron & Pruebas) */}
        {showcase?.cinematicVideo?.url && (
          <CinematicVideoPlayer
            videoUrl={showcase.cinematicVideo.url}
            thumbnailUrl={showcase.cinematicVideo.thumbnail_url || showcase?.beforeAfter?.[0]?.after_url}
            title={showcase.cinematicVideo.title || `Vuelo Aéreo Dron 4K: ${workOrder?.brand || 'Camión'} ${workOrder?.line || ''}`}
            subtitle="Tomas aéreas y prueba de luces / cornetas grabadas en nuestro patio"
          />
        )}

        {/* 4. Especificaciones del Trabajo de Taller */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(showcase?.specs || [
            { icon: "⏱️", label: "Tiempo en Taller", value: "8 Días Hábiles" },
            { icon: "🛡️", label: "Garantía Soldadura", value: "De por Vida (TIG)" },
            { icon: "💎", label: "Acabado Principal", value: "Inox 304 Espejo" },
            { icon: "⚡", label: "Nivel Modificación", value: "Stage 3 (Full Custom)" },
          ]).map((spec, idx) => (
            <div key={idx} className="glass-card p-5 rounded-2xl text-center space-y-1">
              <span className="text-2xl block mb-1">{spec.icon}</span>
              <div className="text-xs text-slate-400 font-medium">{spec.label}</div>
              <div className="text-base font-extrabold text-white">{spec.value}</div>
            </div>
          ))}
        </div>

        {/* 5. Galería Detallada de Piezas Instaladas */}
        {((showcase?.photos && showcase.photos.length > 0) ? showcase.photos : [
          {
            id: 1,
            title: 'Bomper de Acero Inoxidable de 20" con Luces LED & Soldadura TIG',
            url: "/images/showroom/detail_bumper_chrome.jpg",
          },
          {
            id: 2,
            title: "Visera Americana en Acero Espejo & Doble Corneta Hadley",
            url: "/images/showroom/detail_visera_cornetas.jpg",
          },
          {
            id: 3,
            title: "Rines Pulidos Alcoa, Spikes en Punta & Luces Ámbar de Bajo Chasis",
            url: "/images/showroom/detail_rines_spikes.jpg",
          },
        ]).length > 0 && (
          <div className="space-y-4">
            <div className="text-center max-w-lg mx-auto">
              <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                Planos Detalle
              </span>
              <h3 className="text-2xl font-bold text-white">Piezas & Lujos Instalados</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {((showcase?.photos && showcase.photos.length > 0) ? showcase.photos : [
                {
                  id: 1,
                  title: 'Bomper de Acero Inoxidable de 20" con Luces LED & Soldadura TIG',
                  url: "/images/showroom/detail_bumper_chrome.jpg",
                },
                {
                  id: 2,
                  title: "Visera Americana en Acero Espejo & Doble Corneta Hadley",
                  url: "/images/showroom/detail_visera_cornetas.jpg",
                },
                {
                  id: 3,
                  title: "Rines Pulidos Alcoa, Spikes en Punta & Luces Ámbar de Bajo Chasis",
                  url: "/images/showroom/detail_rines_spikes.jpg",
                },
              ]).map((photo, i) => (
                <div
                  key={i}
                  className="glass-card rounded-2xl overflow-hidden border border-white/10 group hover:border-amber-500/40 transition-all duration-300"
                >
                  <div className="h-52 bg-carbon-950 overflow-hidden">
                    <img
                      src={photo.url || photo.image}
                      alt={photo.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.target.src = "/images/showroom/detail_bumper_chrome.jpg";
                      }}
                    />
                  </div>
                  <div className="p-4">
                    <h4 className="font-bold text-sm text-slate-200 line-clamp-2">
                      {photo.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. CTA Final: Cotizar transformación */}
        <div className="glass-card p-8 sm:p-12 rounded-3xl text-center space-y-5 border-amber-500/25 relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-3 relative z-10">
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              ¿Quieres que tu mula luzca así en carretera?
            </h3>
            <p className="text-sm text-slate-300">
              Cotiza la fabricación de tu bomper en acero inoxidable calibre pesado, visera americana tipo espejo y accesorios de lujo directamente con nuestro taller.
            </p>
            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => setShowQuoteModal(true)}
                className="px-6 py-3 rounded-xl text-sm font-black bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-xl shadow-amber-500/25 hover:brightness-110 transition-all flex items-center gap-2"
              >
                <span>Cotizar Mi Nave Ahora</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <a
                href={sharing?.whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 rounded-xl text-sm font-bold bg-carbon-900 text-slate-200 border border-white/10 hover:bg-carbon-800 transition-all flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Hablar con un Maestro</span>
              </a>
            </div>
          </div>
        </div>
      </main>

      {/* ======================================================== */}
      {/* CERTIFICADO OFICIAL DE HOMOLOGACIÓN 4K (SOLO EN IMPRESIÓN) */}
      {/* ======================================================== */}
      <div className="hidden print:block p-6 sm:p-10 bg-white text-slate-900 font-sans min-h-screen">
        <div className="border-4 border-slate-900 p-6 rounded-2xl relative space-y-6">
          {/* Marco interior */}
          <div className="border-2 border-amber-600/60 p-6 rounded-xl space-y-6">
            
            {/* Cabecera del Certificado */}
            <div className="flex items-center justify-between border-b-2 border-slate-900 pb-5">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-slate-950 text-amber-500 font-black text-2xl flex items-center justify-center border-2 border-amber-500">
                  MT
                </div>
                <div>
                  <h1 className="text-2xl font-black tracking-wider text-slate-950 uppercase">
                    MELLOS TRUCK S.A.S.
                  </h1>
                  <p className="text-xs font-semibold text-slate-700 tracking-wide">
                    TALLER DE MODIFICACIÓN ARTESANAL • PAILERÍA PESADA • TIENDA CONTAINER
                  </p>
                  <p className="text-[10px] text-slate-500">
                    NIT: 901.845.230-1 • Bogotá D.C. & Medellín, Colombia • Tel: +57 310 456 7890
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="inline-block px-3 py-1 bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-widest rounded-md mb-1">
                  CERTIFICADO OFICIAL 4K
                </span>
                <div className="text-[11px] font-mono text-slate-700 font-bold">
                  No. MT-{(workOrder?.plate || "MULA").replace(/\s/g, "")}-{(workOrder?.id || "001").toString().slice(-4)}
                </div>
                <div className="text-[10px] text-slate-500">
                  Fecha: {new Date().toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" })}
                </div>
              </div>
            </div>

            {/* Título de Certificación */}
            <div className="text-center space-y-1">
              <h2 className="text-xl font-black uppercase tracking-tight text-slate-950">
                CERTIFICADO DE CONFORMIDAD TÉCNICA & HOMOLOGACIÓN DE TALLER
              </h2>
              <p className="text-xs text-slate-600 max-w-xl mx-auto italic">
                Por medio del presente documento, Mellos Truck S.A.S. certifica que el vehículo automotor descrito a continuación fue intervenido bajo rigurosos estándares de ingeniería artesanal, control de calidad y acabados de grado automotriz.
              </p>
            </div>

            {/* Ficha del Vehículo */}
            <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-300">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Propietario / Empresa:</span>
                <strong className="text-sm text-slate-950 block">{workOrder?.clientName || "Transportador Registrado"}</strong>
              </div>
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Placa Oficial:</span>
                <div className="inline-block px-4 py-1 rounded bg-[#F8C100] text-slate-950 font-black font-mono text-lg border-2 border-slate-900 shadow-sm">
                  {workOrder?.plate || "WTL-892"}
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Tractomula / Línea:</span>
                <strong className="text-sm text-slate-950 block">
                  {workOrder?.brand || "Kenworth"} {workOrder?.line || "T800"} ({workOrder?.model || "2024"})
                </strong>
              </div>
            </div>

            {/* Descripción Técnica de los Trabajos */}
            <div className="space-y-2">
              <h3 className="text-xs font-black uppercase text-slate-900 tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-600" />
                <span>Intervenciones Estructurales y Lujos Instalados:</span>
              </h3>
              <p className="text-xs text-slate-800 leading-relaxed p-3.5 bg-slate-50 border border-slate-200 rounded-lg">
                {workOrder?.description || "Fabricación e instalación de bomper en lámina de acero inoxidable 304 calibre 10 con corte láser CNC, visera americana tipo Gangsta Drop Visor pulida a espejo, cornetas neumáticas de tren y kit de iluminación LED perimetral estanco."}
              </p>
            </div>

            {/* Especificaciones de Homologación */}
            <div className="grid grid-cols-4 gap-2.5 text-center text-[11px]">
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[9px] font-bold text-slate-500 block uppercase">Material Base</span>
                <strong className="text-slate-950 text-xs">Inox 304 Calibre 10</strong>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[9px] font-bold text-slate-500 block uppercase">Tipo Soldadura</span>
                <strong className="text-slate-950 text-xs">TIG Gas Argón 100%</strong>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[9px] font-bold text-slate-500 block uppercase">Acabado Superficie</span>
                <strong className="text-slate-950 text-xs">Brillo Espejo G-800</strong>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-[9px] font-bold text-slate-500 block uppercase">Garantía Estructural</span>
                <strong className="text-amber-700 text-xs">De Por Vida</strong>
              </div>
            </div>

            {/* Fotos Comparativas Impresas */}
            <div className="grid grid-cols-2 gap-4">
              <div className="border border-slate-300 rounded-lg overflow-hidden text-center bg-slate-100">
                <div className="h-44 bg-slate-200 flex items-center justify-center overflow-hidden">
                  <img
                    src={showcase?.beforeAfter?.[0]?.before_url || "/images/showroom/kenworth_before.jpg"}
                    alt="Estado de Ingreso"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="py-1 px-2 text-[10px] font-bold text-slate-700 uppercase bg-slate-200 border-t border-slate-300">
                  Estado Inicial de Ingreso al Patio
                </div>
              </div>

              <div className="border border-slate-300 rounded-lg overflow-hidden text-center bg-slate-100">
                <div className="h-44 bg-slate-200 flex items-center justify-center overflow-hidden">
                  <img
                    src={showcase?.beforeAfter?.[0]?.after_url || "/images/showroom/kenworth_after.jpg"}
                    alt="Entrega Final Mellos Truck"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="py-1 px-2 text-[10px] font-bold text-amber-900 uppercase bg-amber-200 border-t border-amber-300">
                  Entrega Final Homologada • Mellos Truck
                </div>
              </div>
            </div>

            {/* Código QR y Firmas de Legalización */}
            <div className="pt-4 border-t-2 border-slate-900 flex items-end justify-between gap-6">
              <div className="flex items-center gap-3">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=2&data=${encodeURIComponent(
                    typeof window !== "undefined" ? window.location.href : "https://mellos-truck.web.app"
                  )}`}
                  alt="QR Verificación Showroom"
                  className="w-20 h-20 border border-slate-400 p-0.5 rounded bg-white shadow-sm"
                />
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black uppercase text-slate-900 block">
                    VERIFICACIÓN EN LÍNEA 4K
                  </span>
                  <p className="text-[9px] text-slate-600 max-w-xs leading-tight">
                    Escanea este código con cualquier teléfono móvil para abrir la ficha digital en alta resolución, slider interactivo y video de dron.
                  </p>
                  <span className="text-[8px] font-mono text-slate-500 block">
                    mellos-truck.web.app/galeria/{workOrder?.slug || "insignia"}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-8 text-center">
                <div className="w-36">
                  <div className="border-b border-slate-800 pb-1 mb-1 font-serif italic text-xs text-slate-800">
                    Mellos Truck Team
                  </div>
                  <span className="text-[9px] font-bold uppercase text-slate-700 block">
                    Jefe de Patio & Pailería
                  </span>
                  <span className="text-[8px] text-slate-500 block">Control de Calidad TIG</span>
                </div>

                <div className="w-36">
                  <div className="border-b border-slate-800 pb-1 mb-1 font-serif italic text-xs text-slate-800">
                    {workOrder?.clientName || "Transportador"}
                  </div>
                  <span className="text-[9px] font-bold uppercase text-slate-700 block">
                    Firma del Transportador
                  </span>
                  <span className="text-[8px] text-slate-500 block">Recibido a Conformidad</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Modal de Cotización Rápida */}
      <QuickQuoteModal
        isOpen={showQuoteModal}
        onClose={() => setShowQuoteModal(false)}
        initialService={`Transformación como ${workOrder?.brand || "Kenworth"} ${workOrder?.line || "T800"}`}
      />
    </div>
  );
}
