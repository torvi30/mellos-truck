import React, { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import ImageUploader from "../components/ImageUploader";
import BeforeAfterSlider from "../components/BeforeAfterSlider";
import { settingsService } from "../services/firebaseService.js";
import { showSuccessToast, showErrorToast, showConfirmAlert } from "../utils/alerts";
import {
  Sliders,
  Save,
  RotateCcw,
  Sparkles,
  Megaphone,
  Phone,
  BarChart3,
  SplitSquareVertical,
  Plus,
  Trash2,
  ExternalLink,
  MapPin,
  CheckCircle2,
  Truck,
  Clock,
  ShieldCheck,
  Layers,
  Eye,
  Edit3,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  Check,
  HelpCircle,
  Star,
  Quote,
  Crosshair,
  Target,
  DollarSign,
  X,
  MousePointerClick,
  Move,
} from "lucide-react";

const QUICK_CATEGORIES = [
  "BOMPER ARTESANAL",
  "VISERA AMERICANA",
  'CHIMENEAS 8"',
  "CORNETAS HADLEY",
  "RINES PULIDOS",
  "LUCES LED",
  "ESTRIBOS & TANQUES",
  "COPAS SPIKES",
  "PINTURA TRICAPA",
];

export default function LandingEditorPage({ defaultTab }) {
  const [searchParams] = useSearchParams();
  const paramTab = searchParams.get("tab");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab || paramTab || "hotspots");
  const [sliderSubTab, setSliderSubTab] = useState("projects"); // "projects" | "specs" | "hotspots" | "texts"
  const [config, setConfig] = useState(null);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const [activeHotspotIndex, setActiveHotspotIndex] = useState(0);
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const pinboardRef = useRef(null);

  useEffect(() => {
    if (defaultTab) setActiveTab(defaultTab);
    else if (paramTab) setActiveTab(paramTab);
  }, [defaultTab, paramTab]);

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const res = await settingsService.getLanding();
      if (res.success && res.config) {
        // Garantizar que la estructura base de beforeAfter esté completa
        const c = res.config;
        if (!c.beforeAfter) c.beforeAfter = {};
        if (!Array.isArray(c.beforeAfter.projects) || c.beforeAfter.projects.length === 0) {
          c.beforeAfter.projects = [
            {
              id: "kw-wtl892",
              name: "Kenworth T800",
              plate: "WTL-892",
              badge: "ACERO ESPEJO 304",
              beforeImage: "/images/showroom/kenworth_before.jpg",
              afterImage: "/images/showroom/kenworth_after.jpg",
              magicLink: "/galeria/Kenworth-T800-Placa-WTL892",
              summary: 'Bomper artesanal de 20", visera tipo espejo y doble corneta Hadley neumática.',
            },
            {
              id: "mack-vision",
              name: "Mack Vision Elite",
              plate: "MKV-404",
              badge: "CUSTOM BLACK & GOLD",
              beforeImage: "/images/showroom/kenworth_before.jpg",
              afterImage: "/images/showroom/mack_truck_custom.jpg",
              magicLink: "/galeria/Kenworth-T800-Placa-WTL892",
              summary: "Pintura tricapa negro profundo, visera aerodinámica e iluminación LED perimetral.",
            },
            {
              id: "peterbilt-389",
              name: "Peterbilt 389 Classic",
              plate: "PET-389",
              badge: "SHOW TRUCK AMERICANO",
              beforeImage: "/images/showroom/kenworth_before.jpg",
              afterImage: "/images/showroom/peterbilt_truck_custom.jpg",
              magicLink: "/galeria/Kenworth-T800-Placa-WTL892",
              summary: 'Trompa extendida clásica, chimeneas monstruo de 8" y visera estilo americano.',
            },
          ];
        }
        if (!Array.isArray(c.beforeAfter.specs) || c.beforeAfter.specs.length === 0) {
          c.beforeAfter.specs = [
            { icon: "⏱️", label: "Tiempo en Taller", value: "8 Días Hábiles" },
            { icon: "🛡️", label: "Garantía Soldadura", value: "De por Vida (TIG)" },
            { icon: "💎", label: "Acabado Principal", value: "Inox 304 Espejo" },
            { icon: "⚡", label: "Nivel Modificación", value: "Stage 3 (Full Custom)" },
          ];
        }
        if (!Array.isArray(c.beforeAfter.hotspots) || c.beforeAfter.hotspots.length === 0) {
          c.beforeAfter.hotspots = [
            {
              id: "bumper",
              tag: "BOMPER ARTESANAL",
              title: 'Bomper de Acero Inoxidable de 20" con Luces LED & Soldadura TIG',
              subtitle: "Corte láser de precisión con acabado tipo espejo y acoples de aire ocultos.",
              image: "/images/showroom/detail_bumper_chrome.jpg",
              x: 28,
              y: 78,
            },
            {
              id: "visera",
              tag: "VISERA & CORNETAS",
              title: "Visera Americana en Acero Espejo & Doble Corneta Hadley",
              subtitle: "Acero inoxidable calidad 304 acompañada de cornetas Hadley neumáticas de 24V.",
              image: "/images/showroom/detail_visera_cornetas.jpg",
              x: 68,
              y: 20,
            },
            {
              id: "rines",
              tag: "RINES & COPAS SPIKES",
              title: "Rines Pulidos Alcoa, Spikes en Punta & Luces Ámbar de Bajo Chasis",
              subtitle: "Tratamiento de pulido artesanal a espejo con tuercas cónicas de seguridad.",
              image: "/images/showroom/detail_rines_spikes.jpg",
              x: 48,
              y: 74,
            },
          ];
        }
        setConfig(c);
      }
    } catch (err) {
      console.error("Error cargando configuración:", err);
      showErrorToast("Error al cargar la configuración");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfig();
  }, []);

  // --- Handlers para Gestión de Mulas (Proyectos Antes vs Después) ---
  const handleAddProject = () => {
    const currentProjects = config?.beforeAfter?.projects || [];
    const newProject = {
      id: `proj_${Date.now()}`,
      name: `Nueva Mula #${currentProjects.length + 1}`,
      plate: "MT-000",
      badge: "ACERO ESPEJO 304",
      beforeImage: "/images/showroom/kenworth_before.jpg",
      afterImage: "/images/showroom/kenworth_after.jpg",
      magicLink: "/galeria/Kenworth-T800-Placa-WTL892",
      summary: "Modificación artesanal personalizada en acero inoxidable 304.",
    };

    const updated = [...currentProjects, newProject];
    setConfig({
      ...config,
      beforeAfter: {
        ...config.beforeAfter,
        projects: updated,
      },
    });
    setActiveProjectIndex(updated.length - 1);
    showSuccessToast("¡Nueva mula agregada! Ahora configura sus fotos y datos.");
  };

  const handleDeleteProject = async (indexToDelete) => {
    const currentProjects = config?.beforeAfter?.projects || [];
    if (currentProjects.length <= 1) {
      showErrorToast("Debes conservar al menos una mula en exhibición.");
      return;
    }

    const confirmed = await showConfirmAlert(
      "¿Eliminar esta mula?",
      `Se eliminará "${currentProjects[indexToDelete]?.name}" del Showroom público.`
    );
    if (!confirmed) return;

    const updated = currentProjects.filter((_, i) => i !== indexToDelete);
    setConfig({
      ...config,
      beforeAfter: {
        ...config.beforeAfter,
        projects: updated,
      },
    });
    setActiveProjectIndex(Math.max(0, indexToDelete - 1));
    showSuccessToast("Mula removida del Showroom.");
  };

  const handleUpdateActiveProject = (field, value) => {
    const currentProjects = config?.beforeAfter?.projects || [];
    if (!currentProjects[activeProjectIndex]) return;

    const updated = [...currentProjects];
    updated[activeProjectIndex] = {
      ...updated[activeProjectIndex],
      [field]: value,
    };

    setConfig({
      ...config,
      beforeAfter: {
        ...config.beforeAfter,
        projects: updated,
      },
    });
  };

  // --- Handlers para Hotspots y Planos Detalle ---
  const getActiveHotspots = () => {
    const currentProj = config?.beforeAfter?.projects?.[activeProjectIndex];
    if (currentProj?.hotspots && Array.isArray(currentProj.hotspots) && currentProj.hotspots.length > 0) {
      return currentProj.hotspots;
    }
    return config?.beforeAfter?.hotspots || [];
  };

  const updateHotspotsState = (newHotspots) => {
    const updatedProjects = config?.beforeAfter?.projects ? [...config.beforeAfter.projects] : [];
    if (updatedProjects[activeProjectIndex]) {
      updatedProjects[activeProjectIndex] = {
        ...updatedProjects[activeProjectIndex],
        hotspots: newHotspots,
      };
    }
    setConfig({
      ...config,
      beforeAfter: {
        ...config.beforeAfter,
        hotspots: newHotspots,
        projects: updatedProjects.length > 0 ? updatedProjects : config?.beforeAfter?.projects,
      },
    });
  };

  const updateHotspotField = (field, value) => {
    const currentHotspots = getActiveHotspots();
    if (currentHotspots.length === 0) return;
    const targetIdx = activeHotspotIndex < currentHotspots.length ? activeHotspotIndex : 0;
    const newHotspots = [...currentHotspots];
    newHotspots[targetIdx] = {
      ...newHotspots[targetIdx],
      [field]: value,
    };
    updateHotspotsState(newHotspots);
  };

  const handleToggleActive = (index) => {
    const currentHotspots = getActiveHotspots();
    if (!currentHotspots[index]) return;
    const newHotspots = [...currentHotspots];
    const newState = newHotspots[index].active === false ? true : false;
    newHotspots[index] = {
      ...newHotspots[index],
      active: newState,
    };
    updateHotspotsState(newHotspots);
    showSuccessToast(
      newState
        ? `Punto #${index + 1} activado (Visible en el Showroom)`
        : `Punto #${index + 1} desactivado (Oculto al público)`
    );
  };

  const handleNudge = (deltaX, deltaY) => {
    const currentHotspots = getActiveHotspots();
    if (currentHotspots.length === 0) return;
    const targetIdx = activeHotspotIndex < currentHotspots.length ? activeHotspotIndex : 0;
    const currentSpot = currentHotspots[targetIdx];
    const newX = Math.max(0, Math.min(100, (currentSpot.x ?? 50) + deltaX));
    const newY = Math.max(0, Math.min(100, (currentSpot.y ?? 50) + deltaY));
    const newHotspots = [...currentHotspots];
    newHotspots[targetIdx] = {
      ...currentSpot,
      x: newX,
      y: newY,
    };
    updateHotspotsState(newHotspots);
  };

  const handlePinboardClick = (e) => {
    if (!pinboardRef.current) return;
    const currentHotspots = getActiveHotspots();
    const rect = pinboardRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    let pctX = Math.round((clickX / rect.width) * 100);
    let pctY = Math.round((clickY / rect.height) * 100);
    pctX = Math.max(0, Math.min(100, pctX));
    pctY = Math.max(0, Math.min(100, pctY));

    if (currentHotspots.length === 0) {
      const newSpot = {
        id: `spot_${Date.now()}`,
        tag: "BOMPER ARTESANAL",
        title: "Pieza en Acero Inoxidable 304",
        subtitle: "Corte láser y pulido tipo espejo artesanal.",
        image: "/images/showroom/detail_bumper_chrome.jpg",
        x: pctX,
        y: pctY,
        active: true,
      };
      updateHotspotsState([newSpot]);
      setActiveHotspotIndex(0);
      showSuccessToast(`¡Punto #1 creado en (${pctX}%, ${pctY}%)!`);
      return;
    }

    const targetIdx = activeHotspotIndex < currentHotspots.length ? activeHotspotIndex : 0;
    const newHotspots = [...currentHotspots];
    newHotspots[targetIdx] = {
      ...newHotspots[targetIdx],
      x: pctX,
      y: pctY,
    };
    updateHotspotsState(newHotspots);
    showSuccessToast(`📍 Punto #${targetIdx + 1} (${newHotspots[targetIdx].tag || 'Pieza'}) ubicado en (${pctX}%, ${pctY}%)`);
  };

  const handleAddHotspot = () => {
    const currentHotspots = getActiveHotspots();
    const newSpot = {
      id: `spot_${Date.now()}`,
      tag: "NUEVO ACCESORIO",
      title: "Accesorio en Acero Inoxidable 304",
      subtitle: "Corte láser de precisión y pulido tipo espejo.",
      image: "/images/showroom/detail_bumper_chrome.jpg",
      x: 50,
      y: 50,
      active: true,
    };
    const updated = [...currentHotspots, newSpot];
    updateHotspotsState(updated);
    setActiveHotspotIndex(updated.length - 1);
    showSuccessToast("¡Nueva pieza agregada! Haz clic en la foto de la mula para ubicar el punto táctil.");
  };

  const handleDeleteHotspot = async (indexToDelete) => {
    const currentHotspots = getActiveHotspots();
    const confirmed = await showConfirmAlert(
      "¿Eliminar este punto interactivo?",
      `Se eliminará el Punto #${indexToDelete + 1} (${currentHotspots[indexToDelete]?.tag || 'Pieza'}) de la exhibición.`
    );
    if (!confirmed) return;
    const updated = currentHotspots.filter((_, i) => i !== indexToDelete);
    updateHotspotsState(updated);
    setActiveHotspotIndex(Math.max(0, indexToDelete - 1));
    showSuccessToast("Punto interactivo eliminado.");
  };

  const handleAddTestimonial = () => {
    const currentTestimonials = config?.testimonials || [];
    const newT = {
      id: `test_${Date.now()}`,
      name: "Nuevo Transportador",
      role: "Propietario Transportador",
      route: "Ruta Nacional",
      truck: "Kenworth T800",
      plate: "AAA-000",
      rating: 5,
      comment: "Excelente trabajo en acero inoxidable y cumplimiento en patio.",
      avatar: "/images/showroom/kenworth_after.jpg",
      verified: true,
      active: true,
    };
    const updated = [...currentTestimonials, newT];
    setConfig({ ...config, testimonials: updated });
    setActiveTestimonialIndex(updated.length - 1);
    showSuccessToast("Nuevo testimonio creado. Puedes editar sus datos.");
  };

  const handleDeleteTestimonial = async (indexToDelete) => {
    const confirmed = await showConfirmAlert(
      "¿Eliminar este testimonio?",
      "Esta opinión dejará de aparecer en la portada pública."
    );
    if (!confirmed) return;
    const currentTestimonials = config?.testimonials || [];
    const updated = currentTestimonials.filter((_, i) => i !== indexToDelete);
    setConfig({ ...config, testimonials: updated });
    setActiveTestimonialIndex(Math.max(0, indexToDelete - 1));
    showSuccessToast("Testimonio eliminado.");
  };

  const handleSave = async () => {
    if (!config) return;
    setSaving(true);
    try {
      await settingsService.updateLanding(config);
      showSuccessToast("¡Página principal actualizada y en vivo en Firebase!");
    } catch (err) {
      console.error("Error guardando:", err);
      showErrorToast("No se pudo guardar la configuración");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500">
        <div className="inline-block w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-xs">Cargando editor CMS de Mellos Truck...</p>
      </div>
    );
  }

  const tabs = [
    { id: "hotspots", label: "📍 Puntos Interactivos 360°", icon: Crosshair },
    { id: "slider", label: "Antes vs Después (Showroom)", icon: SplitSquareVertical },
    { id: "hero", label: "Portada (Hero)", icon: Sparkles },
    { id: "testimonials", label: "Testimonios en Ruta", icon: Star },
    { id: "announcement", label: "Barra Superior", icon: Megaphone },
    { id: "metrics", label: "Métricas de Confianza", icon: BarChart3 },
    { id: "contact", label: "Contacto, Ubicación & Maps", icon: MapPin },
  ];

  const projects = config?.beforeAfter?.projects || [];
  const currentProject = projects[activeProjectIndex] || projects[0] || {};
  const specs = config?.beforeAfter?.specs || [];
  const hotspots = getActiveHotspots();

  return (
    <div className="space-y-6 animate-fade-in max-w-6xl mx-auto pb-12">
      {/* 1. Header del CMS con Botón de Guardado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">
            <Sliders className="w-4 h-4" />
            <span>Gestor de Contenido Visual • CMS Mellos Truck</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Editor de Portada & Showroom
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Configura las transformaciones de antes/después, fotos de piezas, métricas y textos en tiempo real.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchConfig}
            className="p-2.5 rounded-xl bg-carbon-900 border border-white/10 text-slate-300 hover:text-white hover:bg-carbon-850 transition-colors"
            title="Recargar desde base de datos"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-xs sm:text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 disabled:opacity-50 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Guardando en Firebase..." : "Guardar Cambios en Vivo"}</span>
          </button>
        </div>
      </div>

      {/* 2. Pestañas Principales del CMS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-white/5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                activeTab === tab.id
                  ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                  : "bg-carbon-900 text-slate-400 hover:text-white border border-white/5"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. CONTENIDO: TAB 0 - GESTOR DEDICADO DE PUNTOS INTERACTIVOS 360° */}
      {activeTab === "hotspots" && (
        <div className="space-y-6">
          {/* Banner de Control Superior */}
          <div className="glass-card p-6 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-carbon-900 to-carbon-950 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20">
                  <Crosshair className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                    <span>Control de Puntos Interactivos 360°</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      En Vivo
                    </span>
                  </h2>
                  <p className="text-xs text-slate-300">
                    Haz un clic directo sobre la foto de la mula para ubicar o mover la pieza seleccionada. Activa o desactiva puntos con el switch y edita todo su contenido técnico.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleAddHotspot}
                className="px-4 py-2.5 rounded-xl text-xs font-black bg-amber-500 text-carbon-950 hover:brightness-110 shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>+ Añadir Nueva Pieza</span>
              </button>
              <Link
                to="/"
                target="_blank"
                className="px-3.5 py-2.5 rounded-xl text-xs font-bold bg-carbon-900 hover:bg-carbon-850 text-slate-200 border border-white/10 hover:text-white transition-all flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Ver Portada en Vivo</span>
              </Link>
            </div>
          </div>

          {/* Selector de Mula en Exhibición */}
          <div className="p-4 rounded-2xl bg-carbon-900 border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Mula de Exhibición Seleccionada ({projects.length})
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Selecciona la mula sobre la que vas a ubicar los puntos
              </span>
            </div>

            <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
              {projects.map((proj, pIdx) => (
                <button
                  key={proj.id || pIdx}
                  type="button"
                  onClick={() => {
                    setActiveProjectIndex(pIdx);
                    setActiveHotspotIndex(0);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 cursor-pointer ${
                    activeProjectIndex === pIdx
                      ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20 font-black"
                      : "bg-carbon-950 text-slate-300 border border-white/10 hover:border-amber-500/40 hover:text-white"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-current"></span>
                  <span>{proj.name}</span>
                  {proj.plate && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/30">
                      {proj.plate}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Principal: Columna Izquierda (Canvas Táctil) + Columna Derecha (Formulario de la Pieza) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* COLUMNA IZQUIERDA: LIENZO TÁCTIL 360° */}
            <div className="lg:col-span-7 space-y-4">
              <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <MousePointerClick className="w-4 h-4 text-amber-400 animate-bounce" />
                    <span className="text-xs font-extrabold text-white">
                      Lienzo Táctil: {currentProject?.name} ({currentProject?.plate || "Showroom"})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 font-bold">
                      Punto #{activeHotspotIndex + 1}: X={hotspots[activeHotspotIndex]?.x ?? 50}% | Y={hotspots[activeHotspotIndex]?.y ?? 50}%
                    </span>
                  </div>
                </div>

                {/* Banner de Ayuda Interactivo */}
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2 text-xs text-amber-300">
                  <Target className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    <strong>Haz un clic en cualquier parte de la foto</strong> para mover el <strong>Punto #{activeHotspotIndex + 1}</strong> ({hotspots[activeHotspotIndex]?.tag || "Pieza"}) a esa coordenada exacta.
                  </span>
                </div>

                {/* Canvas de la Imagen con Pines */}
                <div
                  ref={pinboardRef}
                  onClick={handlePinboardClick}
                  className="relative rounded-2xl overflow-hidden cursor-crosshair border-2 border-dashed border-amber-500/50 hover:border-amber-400 transition-colors select-none bg-carbon-950 shadow-2xl group"
                  title="Haz clic sobre cualquier parte del camión para posicionar el punto"
                >
                  <img
                    src={currentProject?.afterImage || "/images/showroom/kenworth_after.jpg"}
                    alt="Lienzo Mula"
                    className="w-full h-auto object-cover pointer-events-none block"
                  />

                  {/* Badge Superior */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-carbon-950/85 backdrop-blur-md border border-white/10 text-[10px] font-black text-amber-400 pointer-events-none">
                    ★ MELLOS TRUCK • {currentProject?.badge || "ACERO ESPEJO 304"}
                  </div>

                  {/* Pines Interactivos sobre el Camión */}
                  {hotspots.map((spot, idx) => {
                    const isSelected = activeHotspotIndex === idx;
                    const isActive = spot.active !== false;

                    return (
                      <div
                        key={spot.id || idx}
                        style={{ left: `${spot.x ?? 50}%`, top: `${spot.y ?? 50}%` }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveHotspotIndex(idx);
                        }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 ${
                          isSelected ? "z-30 scale-125" : "z-20 hover:scale-110"
                        }`}
                        title={`${spot.tag || 'Pieza'}: ${spot.title} (Clic para editar)`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs shadow-xl transition-all ${
                            isSelected
                              ? "bg-amber-400 text-carbon-950 ring-4 ring-cyan-400 shadow-cyan-500/50"
                              : isActive
                              ? "bg-amber-500 text-carbon-950 ring-4 ring-amber-500/30 animate-pulse"
                              : "bg-slate-700 text-slate-300 ring-2 ring-slate-500/50 opacity-70"
                          }`}
                        >
                          {idx + 1}
                        </div>

                        {/* Etiqueta flotante del pin */}
                        <div
                          className={`absolute top-full left-1/2 -translate-x-1/2 mt-1 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider whitespace-nowrap shadow-md pointer-events-none ${
                            isSelected
                              ? "bg-cyan-500 text-carbon-950 font-black"
                              : isActive
                              ? "bg-carbon-950/90 text-amber-300 border border-amber-500/30"
                              : "bg-carbon-950/90 text-slate-400 border border-slate-700"
                          }`}
                        >
                          {spot.tag || `Punto #${idx + 1}`}
                          {!isActive && " (Oculto)"}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Controles de Posicionamiento Fino */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs border-t border-white/5">
                  <span className="text-slate-400 font-medium flex items-center gap-1.5">
                    <Move className="w-3.5 h-3.5 text-slate-500" />
                    <span>Ajuste milimétrico (1% por paso):</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleNudge(-1, 0)}
                      className="p-1.5 rounded-lg bg-carbon-900 border border-white/10 hover:bg-carbon-800 text-white font-bold cursor-pointer"
                      title="Mover 1% a la izquierda"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNudge(1, 0)}
                      className="p-1.5 rounded-lg bg-carbon-900 border border-white/10 hover:bg-carbon-800 text-white font-bold cursor-pointer"
                      title="Mover 1% a la derecha"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNudge(0, -1)}
                      className="p-1.5 rounded-lg bg-carbon-900 border border-white/10 hover:bg-carbon-800 text-white font-bold cursor-pointer"
                      title="Mover 1% arriba"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNudge(0, 1)}
                      className="p-1.5 rounded-lg bg-carbon-900 border border-white/10 hover:bg-carbon-800 text-white font-bold cursor-pointer"
                      title="Mover 1% abajo"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Vista Previa de la Tarjeta al Cliente */}
              {hotspots[activeHotspotIndex] && (
                <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-xs font-black uppercase text-amber-400 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Vista Previa: Tarjeta que verá el cliente al tocar el punto #{activeHotspotIndex + 1}</span>
                    </span>
                    <span className="text-[10px] text-slate-400">Simulación en vivo</span>
                  </div>

                  <div className="max-w-sm mx-auto p-4 rounded-2xl bg-carbon-900 border border-white/20 shadow-2xl space-y-2.5">
                    <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                      <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider">
                        {hotspots[activeHotspotIndex].tag || "PIEZA ARTESANAL"}
                      </span>
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    </div>

                    {hotspots[activeHotspotIndex].image && (
                      <div className="h-28 rounded-xl overflow-hidden bg-carbon-950 border border-white/10">
                        <img
                          src={hotspots[activeHotspotIndex].image}
                          alt={hotspots[activeHotspotIndex].title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-extrabold text-xs text-white leading-snug">
                          {hotspots[activeHotspotIndex].title || "Título de la pieza"}
                        </h4>
                        {hotspots[activeHotspotIndex].price && (
                          <span className="font-mono font-black text-amber-400 text-xs shrink-0 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                            ${Number(hotspots[activeHotspotIndex].price).toLocaleString()}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {hotspots[activeHotspotIndex].subtitle || "Sin descripción asignada aún."}
                      </p>
                    </div>

                    <div className="py-2 rounded-xl text-xs font-black bg-amber-500 text-carbon-950 flex items-center justify-center gap-1 shadow-md shadow-amber-500/20">
                      <span>Cotizar esta pieza</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* COLUMNA DERECHA: FORMULARIO COMPLETO DE ADMINISTRACIÓN DE LA PIEZA */}
            <div className="lg:col-span-5 space-y-4">
              {/* Selector de Píldoras de Piezas */}
              <div className="glass-card p-4 rounded-2xl border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Piezas Configuradas ({hotspots.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddHotspot}
                    className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[3]" />
                    <span>+ Añadir</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {hotspots.map((spot, idx) => {
                    const isSelected = activeHotspotIndex === idx;
                    const isActive = spot.active !== false;

                    return (
                      <button
                        key={spot.id || idx}
                        type="button"
                        onClick={() => setActiveHotspotIndex(idx)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                          isSelected
                            ? "bg-amber-500 text-carbon-950 font-black shadow-md shadow-amber-500/20"
                            : "bg-carbon-900 text-slate-300 border border-white/10 hover:border-white/20"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isActive ? "bg-emerald-400" : "bg-slate-500"
                          }`}
                        ></span>
                        <span>#{idx + 1}: {spot.tag || "Pieza"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Formulario de la Pieza Activa */}
              {hotspots[activeHotspotIndex] ? (
                <div className="glass-card p-5 rounded-2xl border border-amber-500/30 bg-carbon-950 space-y-4 shadow-xl">
                  {/* Encabezado del Formulario + Toggle Switch */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase text-amber-400 tracking-wider">
                        Editando Pieza #{activeHotspotIndex + 1}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteHotspot(activeHotspotIndex)}
                      className="text-xs text-red-400 hover:text-red-300 hover:underline flex items-center gap-1 cursor-pointer"
                      title="Eliminar este punto interactivo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>

                  {/* Switch Gigante de Activación / Visibilidad */}
                  <div className="p-3.5 rounded-xl bg-carbon-900 border border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-extrabold text-white">
                        Estado del Punto en la Web Pública
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {hotspots[activeHotspotIndex].active !== false
                          ? "Punto visible con animación en la portada y showroom"
                          : "Punto oculto temporalmente (no visible para los clientes)"}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(activeHotspotIndex)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                        hotspots[activeHotspotIndex].active !== false
                          ? "bg-emerald-500 text-carbon-950 shadow-md shadow-emerald-500/30 font-black"
                          : "bg-carbon-800 text-slate-400 border border-white/10 hover:text-white"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          hotspots[activeHotspotIndex].active !== false
                            ? "bg-carbon-950 animate-ping"
                            : "bg-slate-500"
                        }`}
                      ></span>
                      <span>
                        {hotspots[activeHotspotIndex].active !== false
                          ? "✓ ACTIVO"
                          : "✕ OCULTO"}
                      </span>
                    </button>
                  </div>

                  {/* Insignia / Categoría con Botones de Selección Rápida */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-300">
                        Insignia / Categoría de la Pieza (Badge)
                      </label>
                      <span className="text-[10px] text-slate-500">Selecciona o escribe libremente</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => updateHotspotField("tag", cat)}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            hotspots[activeHotspotIndex].tag === cat
                              ? "bg-amber-500 text-carbon-950 font-black shadow-xs"
                              : "bg-carbon-900 text-slate-400 hover:text-white border border-white/10"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      value={hotspots[activeHotspotIndex].tag || ""}
                      onChange={(e) => updateHotspotField("tag", e.target.value)}
                      placeholder="Ej: BOMPER ARTESANAL, VISERA AMERICANA..."
                      className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Título de la Pieza */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300">
                      Título Completo de la Pieza / Modificación
                    </label>
                    <input
                      type="text"
                      value={hotspots[activeHotspotIndex].title || ""}
                      onChange={(e) => updateHotspotField("title", e.target.value)}
                      placeholder='Ej: Bomper de Acero Inoxidable de 20" con Luces LED'
                      className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Especificación Técnica / Descripción Detallada */}
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-300">
                      Especificación Técnica / Descripción (Lo que quieras detallar)
                    </label>
                    <textarea
                      rows={3}
                      value={hotspots[activeHotspotIndex].subtitle || ""}
                      onChange={(e) => updateHotspotField("subtitle", e.target.value)}
                      placeholder="Ej: Corte láser de precisión calibre 10 con acabado tipo espejo, acoples de aire ocultos, soldadura TIG pulida y garantía de por vida."
                      className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                    />
                  </div>

                  {/* Precio Referencial (Opcional) */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-300">
                        Precio Referencial COP (Opcional)
                      </label>
                      <span className="text-[10px] text-slate-500">Para cotización express</span>
                    </div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <DollarSign className="w-3.5 h-3.5" />
                      </div>
                      <input
                        type="number"
                        value={hotspots[activeHotspotIndex].price || ""}
                        onChange={(e) => updateHotspotField("price", e.target.value)}
                        placeholder="Ej: 2800000"
                        className="w-full pl-8 pr-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Fotografía Macro en Primer Plano */}
                  <div>
                    <ImageUploader
                      label="Fotografía Macro en Primer Plano (Detalle de la Pieza)"
                      value={hotspots[activeHotspotIndex].image || ""}
                      onChange={(url) => updateHotspotField("image", url)}
                      category="catalog"
                      mockupTitle={hotspots[activeHotspotIndex].title || "Pieza en Acero 304"}
                      mockupBadge={hotspots[activeHotspotIndex].tag || "PLANO DETALLE"}
                      mockupSubtitle={hotspots[activeHotspotIndex].subtitle || "Acabado artesanal"}
                    />
                  </div>

                  {/* Botón Guardar Cambios */}
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-[11px] text-slate-400">
                      Coordenadas: ({hotspots[activeHotspotIndex]?.x ?? 50}%, {hotspots[activeHotspotIndex]?.y ?? 50}%)
                    </span>
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className="px-5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-md shadow-amber-500/20 hover:brightness-110 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{saving ? "Guardando..." : "Guardar Cambios"}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="glass-card p-10 rounded-2xl text-center space-y-3 border border-white/10 text-slate-400">
                  <Crosshair className="w-8 h-8 mx-auto text-amber-500/50" />
                  <p className="text-xs">No hay piezas seleccionadas.</p>
                  <button
                    type="button"
                    onClick={handleAddHotspot}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-carbon-950 cursor-pointer"
                  >
                    + Crear Primera Pieza
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. CONTENIDO: TAB 1 - TRANSFORMACIONES ANTES VS DESPUÉS */}
      {activeTab === "slider" && (
        <div className="space-y-6">
          {/* Sub-navegación del Módulo de Transformaciones */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-carbon-900/90 rounded-2xl border border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSliderSubTab("projects")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  sliderSubTab === "projects"
                    ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>1. Mulas en Exhibición ({projects.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setSliderSubTab("specs")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  sliderSubTab === "specs"
                    ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>2. Las 4 Métricas de Taller</span>
              </button>

              <button
                type="button"
                onClick={() => setSliderSubTab("hotspots")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  sliderSubTab === "hotspots"
                    ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>3. Planos Detalle / Piezas ({hotspots.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setSliderSubTab("texts")}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  sliderSubTab === "texts"
                    ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>4. Textos de Encabezado</span>
              </button>
            </div>

            <span className="text-[11px] font-mono text-amber-400/90 px-3 py-1 rounded-lg bg-carbon-950 border border-amber-500/20 hidden sm:inline-block">
              Todo configurable en vivo
            </span>
          </div>

          {/* SUB-SECCIÓN 1: MULAS EN EXHIBICIÓN (ANTES Y DESPUÉS ILIMITADOS) */}
          {sliderSubTab === "projects" && (
            <div className="glass-card p-6 rounded-2xl space-y-6 border border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Truck className="w-4 h-4 text-amber-500" />
                    <span>Mulas en Exhibición (Antes vs. Después)</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Agrega tantas mulas como desees. Cada una tendrá su comparador interactivo, fotos y datos.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddProject}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-carbon-950 hover:brightness-110 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20 self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>+ Agregar Nueva Mula</span>
                </button>
              </div>

              {/* Selector Horizontal de Mulas */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {projects.map((proj, idx) => (
                  <button
                    key={proj.id || idx}
                    type="button"
                    onClick={() => setActiveProjectIndex(idx)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
                      activeProjectIndex === idx
                        ? "bg-amber-500 text-carbon-950 shadow-lg shadow-amber-500/20 ring-2 ring-amber-400"
                        : "bg-carbon-900 text-slate-300 border border-white/10 hover:border-amber-500/40"
                    }`}
                  >
                    <span>{proj.name || `Mula #${idx + 1}`}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/30">
                      {proj.plate || "S/P"}
                    </span>
                  </button>
                ))}
              </div>

              {/* Formulario de la Mula Activa */}
              {currentProject && (
                <div className="p-5 rounded-2xl bg-carbon-950/70 border border-white/10 space-y-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase tracking-wider text-amber-400">
                        Editando Mula #{activeProjectIndex + 1}:
                      </span>
                      <span className="text-sm font-bold text-white">{currentProject.name}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDeleteProject(activeProjectIndex)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 flex items-center gap-1.5 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar Esta Mula</span>
                    </button>
                  </div>

                  {/* Datos Básicos */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Nombre de la Mula / Modelo
                      </label>
                      <input
                        type="text"
                        value={currentProject.name || ""}
                        onChange={(e) => handleUpdateActiveProject("name", e.target.value)}
                        placeholder="Ej: Kenworth T800 Aerocab"
                        className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Placa / Identificador
                      </label>
                      <input
                        type="text"
                        value={currentProject.plate || ""}
                        onChange={(e) => handleUpdateActiveProject("plate", e.target.value)}
                        placeholder="Ej: WTL-892"
                        className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Insignia / Badge
                      </label>
                      <input
                        type="text"
                        value={currentProject.badge || ""}
                        onChange={(e) => handleUpdateActiveProject("badge", e.target.value)}
                        placeholder="Ej: ACERO ESPEJO 304"
                        className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50 uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Resumen del Trabajo Realizado
                    </label>
                    <textarea
                      rows="2"
                      value={currentProject.summary || ""}
                      onChange={(e) => handleUpdateActiveProject("summary", e.target.value)}
                      placeholder='Ej: Bomper artesanal de 20", visera tipo espejo, chimeneas monstruo de 8" y rines pulidos Alcoa...'
                      className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                    ></textarea>
                  </div>

                  {/* Subida de Imágenes Antes vs Después */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="p-4 rounded-xl bg-carbon-900 border border-white/10 space-y-2">
                      <ImageUploader
                        label="Foto del ANTES (Llegada al taller)"
                        value={currentProject.beforeImage || ""}
                        onChange={(url) => handleUpdateActiveProject("beforeImage", url)}
                        category="showroom"
                        mockupTitle={currentProject.name || "Llegada al Taller"}
                        mockupBadge="ANTES (ORIGINAL)"
                        mockupSubtitle="Estado de ingreso previo a pailería y lujos"
                      />
                    </div>

                    <div className="p-4 rounded-xl bg-carbon-900 border border-amber-500/20 space-y-2">
                      <ImageUploader
                        label="Foto del DESPUÉS (Mellos Truck Pro)"
                        value={currentProject.afterImage || ""}
                        onChange={(url) => handleUpdateActiveProject("afterImage", url)}
                        category="showroom"
                        mockupTitle={currentProject.name || "Entrega Final"}
                        mockupBadge="DESPUÉS (MELLOS PRO)"
                        mockupSubtitle="Acabado espejo en acero inoxidable 304"
                      />
                    </div>
                  </div>

                  {/* Previsualización del Slider en Vivo */}
                  {currentProject.beforeImage && currentProject.afterImage && (
                    <div className="p-4 rounded-2xl bg-carbon-900 border border-amber-500/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-amber-400 uppercase tracking-wide flex items-center gap-1.5">
                          <Eye className="w-4 h-4" />
                          Previsualización en Vivo del Slider (Cómo lo verá el cliente)
                        </span>
                        <span className="text-[10px] text-slate-400">Arrastra para probar</span>
                      </div>
                      <div className="rounded-xl overflow-hidden border border-white/10">
                        <BeforeAfterSlider
                          beforeImage={currentProject.beforeImage}
                          afterImage={currentProject.afterImage}
                          beforeLabel="ANTES (Llegada al taller)"
                          afterLabel="DESPUÉS (Mellos Truck)"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* SUB-SECCIÓN 2: LAS 4 MÉTRICAS DE TALLER (SPECS) */}
          {sliderSubTab === "specs" && (
            <div className="glass-card p-6 rounded-2xl space-y-6 border border-white/10">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Las 4 Métricas de Taller (Especificaciones de Obra)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Estas son las 4 cajitas que aparecen debajo del slider en la portada y en los Showrooms 4K.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {specs.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-carbon-950 border border-white/10 space-y-3 shadow-lg">
                    <div className="flex items-center justify-between border-b border-white/10 pb-2">
                      <span className="text-xs font-black text-amber-400 uppercase">Caja #{idx + 1}</span>
                      <input
                        type="text"
                        value={item.icon || "⏱️"}
                        onChange={(e) => {
                          const next = [...specs];
                          next[idx] = { ...next[idx], icon: e.target.value };
                          setConfig({
                            ...config,
                            beforeAfter: { ...config.beforeAfter, specs: next },
                          });
                        }}
                        className="w-10 text-center px-1 py-1 rounded bg-carbon-900 border border-white/10 text-sm focus:outline-none"
                        title="Emoji o ícono"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Título de la Métrica</label>
                      <input
                        type="text"
                        value={item.label || ""}
                        onChange={(e) => {
                          const next = [...specs];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setConfig({
                            ...config,
                            beforeAfter: { ...config.beforeAfter, specs: next },
                          });
                        }}
                        placeholder="Ej: Tiempo en Taller"
                        className="w-full px-3 py-1.5 rounded-lg bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Valor Destacado</label>
                      <input
                        type="text"
                        value={item.value || ""}
                        onChange={(e) => {
                          const next = [...specs];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setConfig({
                            ...config,
                            beforeAfter: { ...config.beforeAfter, specs: next },
                          });
                        }}
                        placeholder="Ej: 8 Días Hábiles"
                        className="w-full px-3 py-1.5 rounded-lg bg-carbon-900 border border-amber-500/30 text-xs font-bold text-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Vista previa de cómo lucen las 4 cajas */}
              <div className="p-4 rounded-xl bg-carbon-900/80 border border-white/5 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400">Previsualización de las 4 Cajas:</span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {specs.map((item, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-carbon-950 border border-white/10 flex items-center gap-3">
                      <span className="text-xl">{item.icon}</span>
                      <div className="truncate">
                        <span className="text-[10px] text-slate-400 block truncate">{item.label}</span>
                        <strong className="text-xs text-white font-bold block truncate">{item.value}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SUB-SECCIÓN 3: PLANOS DETALLE / PIEZAS INSTALADAS */}
          {sliderSubTab === "hotspots" && (
            <div className="glass-card p-8 rounded-2xl border border-amber-500/30 text-center space-y-4 bg-gradient-to-b from-carbon-900 to-carbon-950">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/10">
                <Crosshair className="w-7 h-7" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-lg font-black text-white">
                  Lienzo Visual 360° de Puntos Interactivos
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Ahora puedes activar, ubicar y personalizar las piezas haciendo un clic directo sobre la foto de la mula con el nuevo gestor visual interactivo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab("hotspots")}
                className="px-6 py-2.5 rounded-xl text-xs font-black bg-amber-500 text-carbon-950 hover:brightness-110 shadow-lg shadow-amber-500/25 flex items-center gap-2 mx-auto cursor-pointer"
              >
                <span>Abrir Gestor de Puntos Interactivos 360°</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* SUB-SECCIÓN 4: TEXTOS Y TÍTULOS DEL SHOWROOM */}
          {sliderSubTab === "texts" && (
            <div className="glass-card p-6 rounded-2xl space-y-5 border border-white/10">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-amber-400" />
                <span>Textos del Encabezado del Showroom</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Subtítulo Superior (Badge)
                  </label>
                  <input
                    type="text"
                    value={config.beforeAfter?.subheading || ""}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        beforeAfter: { ...config.beforeAfter, subheading: e.target.value },
                      })
                    }
                    placeholder="Ej: EL CAMBIO HABLA POR SÍ SOLO"
                    className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Título Principal
                  </label>
                  <input
                    type="text"
                    value={config.beforeAfter?.title || ""}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        beforeAfter: { ...config.beforeAfter, title: e.target.value },
                      })
                    }
                    placeholder="Ej: Estudio Cinemático de Transformaciones: Antes vs. Después"
                    className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Descripción Detallada
                </label>
                <textarea
                  rows="3"
                  value={config.beforeAfter?.description || ""}
                  onChange={(e) =>
                    setConfig({
                      ...config,
                      beforeAfter: { ...config.beforeAfter, description: e.target.value },
                    })
                  }
                  placeholder="Explora la transformación artesanal en alta definición: compara el estado de llegada..."
                  className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                ></textarea>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: HERO / PORTADA */}
      {activeTab === "hero" && (
        <div className="glass-card p-6 rounded-2xl space-y-5 border border-white/10">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Sección Principal (Hero Banner)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Insignia Superior (Badge)</label>
              <input
                type="text"
                value={config.hero?.badgeText || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, badgeText: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Titular de Gran Impacto (H1)</label>
              <input
                type="text"
                value={config.hero?.headline || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    hero: { ...config.hero, headline: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Subtítulo Descriptivo</label>
            <textarea
              rows="2"
              value={config.hero?.subtitle || ""}
              onChange={(e) =>
                setConfig({
                  ...config,
                  hero: { ...config.hero, subtitle: e.target.value },
                })
              }
              className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
            ></textarea>
          </div>

          <div className="pt-2 border-t border-white/5">
            <ImageUploader
              label="Mula Insignia del Hero"
              value={config.hero?.featuredTruck?.imageUrl || ""}
              onChange={(url) =>
                setConfig({
                  ...config,
                  hero: {
                    ...config.hero,
                    featuredTruck: { ...config.hero?.featuredTruck, imageUrl: url },
                  },
                })
              }
              category="showroom"
              mockupTitle="Mula Insignia Portada"
            />
          </div>
        </div>
      )}

      {/* TAB 3: ANUNCIOS */}
      {activeTab === "announcement" && (
        <div className="glass-card p-6 rounded-2xl space-y-5 border border-white/10">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-400" />
              <span>Barra de Anuncios Superior</span>
            </h3>
            <label className="flex items-center gap-2 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={config.announcementBar?.enabled || false}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    announcementBar: { ...config.announcementBar, enabled: e.target.checked },
                  })
                }
                className="w-4 h-4 accent-amber-500 rounded"
              />
              <span className="text-slate-200">Mostrar Barra Activa</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Insignia (ej: 🔥 CUPOS LIMITADOS)</label>
              <input
                type="text"
                value={config.announcementBar?.badgeText || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    announcementBar: { ...config.announcementBar, badgeText: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Texto del Botón de Acción</label>
              <input
                type="text"
                value={config.announcementBar?.buttonText || ""}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    announcementBar: { ...config.announcementBar, buttonText: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Mensaje Principal del Anuncio</label>
            <input
              type="text"
              value={config.announcementBar?.message || ""}
              onChange={(e) =>
                setConfig({
                  ...config,
                  announcementBar: { ...config.announcementBar, message: e.target.value },
                })
              }
              className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
            />
          </div>
        </div>
      )}

      {/* TAB 4: MÉTRICAS DE CONFIANZA */}
      {activeTab === "metrics" && (
        <div className="glass-card p-6 rounded-2xl space-y-5 border border-white/10">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-400" />
            <span>Métricas de Confianza de Portada</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(config.metrics || []).map((m, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-carbon-900 border border-white/10 space-y-2">
                <span className="text-[10px] font-black uppercase text-amber-400">Métrica #{idx + 1}</span>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Valor (ej: +1,200 o 100%)</label>
                  <input
                    type="text"
                    value={m.value || ""}
                    onChange={(e) => {
                      const next = [...config.metrics];
                      next[idx].value = e.target.value;
                      setConfig({ ...config, metrics: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-carbon-950 border border-white/10 text-xs text-white font-black"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Etiqueta Descriptiva</label>
                  <input
                    type="text"
                    value={m.label || ""}
                    onChange={(e) => {
                      const next = [...config.metrics];
                      next[idx].label = e.target.value;
                      setConfig({ ...config, metrics: next });
                    }}
                    className="w-full px-3 py-1.5 rounded-lg bg-carbon-950 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CONTACTO & WHATSAPP */}
      {activeTab === "contact" && (
        <div className="glass-card p-6 rounded-2xl space-y-5 border border-white/10">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Phone className="w-4 h-4 text-amber-400" />
            <span>Configuración de Contacto & Redes</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Número de WhatsApp (con código de país, ej: 573104567890)</label>
              <input
                type="text"
                value={config.whatsappNumber || ""}
                onChange={(e) => setConfig({ ...config, whatsappNumber: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Usuario de Instagram</label>
              <input
                type="text"
                value={config.instagramUser || ""}
                onChange={(e) => setConfig({ ...config, instagramUser: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Mensaje Predeterminado de WhatsApp al Cotizar</label>
            <input
              type="text"
              value={config.whatsappDefaultMsg || ""}
              onChange={(e) => setConfig({ ...config, whatsappDefaultMsg: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
            />
          </div>

          {/* Sección de Ubicación, Coordenadas y Google Maps */}
          <div className="pt-5 border-t border-white/10 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>Configuración de Ubicación, Patio & Google Maps</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Personaliza la dirección física, punto satelital del mapa, enlaces GPS de apertura y horarios del taller.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Dirección Visible al Transportador
                </label>
                <input
                  type="text"
                  value={config.locationText || ""}
                  onChange={(e) => setConfig({ ...config, locationText: e.target.value })}
                  placeholder="ej: Fontibón Zona Industrial, Bogotá D.C. & Medellín, Colombia"
                  className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Aparece en textos, fichas técnicas, facturas y badges de la web.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Búsqueda o Coordenadas para el Mapa Satelital
                </label>
                <input
                  type="text"
                  value={config.mapQuery || ""}
                  onChange={(e) => setConfig({ ...config, mapQuery: e.target.value })}
                  placeholder="ej: Fontibon Zona Industrial Bogota o Cra 106 #15-20 Bogota"
                  className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Determina el centro exacto del iframe interactivo de Google Maps.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Horario de Recepción y Operación de Patio
                </label>
                <input
                  type="text"
                  value={config.openingHours || ""}
                  onChange={(e) => setConfig({ ...config, openingHours: e.target.value })}
                  placeholder="ej: Lunes a Sábado: 7:30 AM - 6:00 PM"
                  className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nota de Capacidad de Patio
                </label>
                <input
                  type="text"
                  value={config.workshopNotice || ""}
                  onChange={(e) => setConfig({ ...config, workshopNotice: e.target.value })}
                  placeholder="ej: Patio amplio con capacidad para tractomulas doble troque y plataformas"
                  className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Enlace Personalizado de Google Maps (Opcional)
                </label>
                <input
                  type="text"
                  value={config.googleMapsUrl || ""}
                  onChange={(e) => setConfig({ ...config, googleMapsUrl: e.target.value })}
                  placeholder="https://maps.app.goo.gl/... o https://google.com/maps/..."
                  className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Si se deja vacío, abrirá automáticamente la búsqueda de la dirección.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Enlace Personalizado de Waze (Opcional)
                </label>
                <input
                  type="text"
                  value={config.wazeUrl || ""}
                  onChange={(e) => setConfig({ ...config, wazeUrl: e.target.value })}
                  placeholder="https://waze.com/ul?..."
                  className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Si se deja vacío, abrirá la navegación directa a la dirección.
                </span>
              </div>
            </div>

            {/* Vista Previa en Vivo del Mapa en el Admin */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <span>🗺️ Vista Previa en Vivo del Mapa Satelital:</span>
                </span>
                <a
                  href={config.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(config.mapQuery || config.locationText || "Fontibon Zona Industrial Bogota")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-bold text-amber-400 hover:underline flex items-center gap-1"
                >
                  <span>Probar apertura en Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="w-full h-60 rounded-xl overflow-hidden border border-white/10 bg-carbon-950">
                <iframe
                  title="Vista Previa de Mapa en Admin"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(config.mapQuery || config.locationText || "Fontibon Zona Industrial Bogota")}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  className="w-full h-full"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. CONTENIDO: TAB 6 - TESTIMONIOS REALES DE TRANSPORTADORES */}
      {activeTab === "testimonials" && (
        <div className="glass-card p-6 rounded-2xl space-y-6 border border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                <span>Testimonios Reales de Transportadores en Ruta</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Calificaciones y opiniones de dueños de mulas y conductores visibles en la portada pública.
              </p>
            </div>

            <button
              type="button"
              onClick={handleAddTestimonial}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-500 text-carbon-950 hover:brightness-110 transition-all flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>+ Añadir Testimonio</span>
            </button>
          </div>

          {/* Selector de Testimonio */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {(config.testimonials || []).map((t, idx) => (
              <button
                key={t.id || idx}
                type="button"
                onClick={() => setActiveTestimonialIndex(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  activeTestimonialIndex === idx
                    ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                    : "bg-carbon-900 text-slate-300 border border-white/10 hover:text-white"
                }`}
              >
                <span>#{idx + 1}: {t.name}</span>
                <span className="text-[10px] text-amber-300">★{t.rating || 5}</span>
              </button>
            ))}
          </div>

          {/* Formulario del Testimonio Activo */}
          {config.testimonials && config.testimonials[activeTestimonialIndex] && (
            <div className="p-5 rounded-2xl bg-carbon-950 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase text-amber-400">
                    Editando Testimonio #{activeTestimonialIndex + 1}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      const list = [...config.testimonials];
                      const cur = list[activeTestimonialIndex].active !== false;
                      list[activeTestimonialIndex].active = !cur;
                      setConfig({ ...config, testimonials: list });
                      showSuccessToast(
                        list[activeTestimonialIndex].active
                          ? "Testimonio activado en portada"
                          : "Testimonio oculto"
                      );
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 ${
                      config.testimonials[activeTestimonialIndex].active !== false
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-carbon-900 text-slate-400 border-white/10"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        config.testimonials[activeTestimonialIndex].active !== false
                          ? "bg-emerald-400 animate-pulse"
                          : "bg-slate-500"
                      }`}
                    ></span>
                    <span>
                      {config.testimonials[activeTestimonialIndex].active !== false
                        ? "Visible en Portada"
                        : "Oculto"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const list = [...config.testimonials];
                      const cur = list[activeTestimonialIndex].verified !== false;
                      list[activeTestimonialIndex].verified = !cur;
                      setConfig({ ...config, testimonials: list });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1 ${
                      config.testimonials[activeTestimonialIndex].verified !== false
                        ? "bg-cyan-500/15 text-cyan-400 border-cyan-500/30"
                        : "bg-carbon-900 text-slate-400 border-white/10"
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    <span>
                      {config.testimonials[activeTestimonialIndex].verified !== false
                        ? "Cliente Verificado"
                        : "Sin Badge Verificado"}
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteTestimonial(activeTestimonialIndex)}
                  className="text-xs text-red-400 hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar testimonio</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre del Transportador *</label>
                  <input
                    type="text"
                    value={config.testimonials[activeTestimonialIndex].name || ""}
                    onChange={(e) => {
                      const list = [...config.testimonials];
                      list[activeTestimonialIndex].name = e.target.value;
                      setConfig({ ...config, testimonials: list });
                    }}
                    placeholder="Don Carlos Ramírez"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Rol / Empresa</label>
                  <input
                    type="text"
                    value={config.testimonials[activeTestimonialIndex].role || ""}
                    onChange={(e) => {
                      const list = [...config.testimonials];
                      list[activeTestimonialIndex].role = e.target.value;
                      setConfig({ ...config, testimonials: list });
                    }}
                    placeholder="Propietario Transportador"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Ruta Habitual</label>
                  <input
                    type="text"
                    value={config.testimonials[activeTestimonialIndex].route || ""}
                    onChange={(e) => {
                      const list = [...config.testimonials];
                      list[activeTestimonialIndex].route = e.target.value;
                      setConfig({ ...config, testimonials: list });
                    }}
                    placeholder="Ruta Bogotá - Buenaventura"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Tractomula</label>
                  <input
                    type="text"
                    value={config.testimonials[activeTestimonialIndex].truck || ""}
                    onChange={(e) => {
                      const list = [...config.testimonials];
                      list[activeTestimonialIndex].truck = e.target.value;
                      setConfig({ ...config, testimonials: list });
                    }}
                    placeholder="Kenworth T800 Aerocab"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Placa</label>
                  <input
                    type="text"
                    value={config.testimonials[activeTestimonialIndex].plate || ""}
                    onChange={(e) => {
                      const list = [...config.testimonials];
                      list[activeTestimonialIndex].plate = e.target.value;
                      setConfig({ ...config, testimonials: list });
                    }}
                    placeholder="WTL-892"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white uppercase font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Calificación (Estrellas)</label>
                  <select
                    value={config.testimonials[activeTestimonialIndex].rating || 5}
                    onChange={(e) => {
                      const list = [...config.testimonials];
                      list[activeTestimonialIndex].rating = Number(e.target.value);
                      setConfig({ ...config, testimonials: list });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                  >
                    <option value={5}>★★★★★ (5 Estrellas)</option>
                    <option value={4}>★★★★☆ (4 Estrellas)</option>
                    <option value={3}>★★★☆☆ (3 Estrellas)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Comentario / Testimonio del Conductor</label>
                <textarea
                  rows="3"
                  value={config.testimonials[activeTestimonialIndex].comment || ""}
                  onChange={(e) => {
                    const list = [...config.testimonials];
                    list[activeTestimonialIndex].comment = e.target.value;
                    setConfig({ ...config, testimonials: list });
                  }}
                  placeholder="Cuenta la experiencia con el pulido, soldadura, accesorios o tiempos de entrega..."
                  className="w-full px-3.5 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Foto del Conductor o de la Mula</label>
                <ImageUploader
                  label="Foto de Perfil / Mula"
                  value={config.testimonials[activeTestimonialIndex].avatar || ""}
                  onChange={(url) => {
                    const list = [...config.testimonials];
                    list[activeTestimonialIndex].avatar = url;
                    setConfig({ ...config, testimonials: list });
                  }}
                  category="workshop"
                  mockupTitle={config.testimonials[activeTestimonialIndex].name}
                  mockupBadge="TESTIMONIO EN RUTA"
                  mockupSubtitle={config.testimonials[activeTestimonialIndex].truck}
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
