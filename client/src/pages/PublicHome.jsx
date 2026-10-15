import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import TransformationShowcase from "../components/TransformationShowcase";
import QuickQuoteModal from "../components/QuickQuoteModal";
import ProductDetailModal from "../components/ProductDetailModal";
import TruckTrackerModal from "../components/TruckTrackerModal";
import { settingsService, productsService, quotesService } from "../services/firebaseService.js";
import { showSuccessToast, showErrorToast } from "../utils/alerts";
import {
  Sparkles,
  Truck,
  Wrench,
  Package,
  CheckCircle2,
  Shield,
  Clock,
  Phone,
  MessageCircle,
  MapPin,
  ExternalLink,
  ChevronRight,
  ArrowRight,
  X,
  Menu,
  Send,
  Flame,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Star,
  Quote,
  Eye,
} from "lucide-react";

export default function PublicHome() {
  const [config, setConfig] = useState(null);
  const [liveProducts, setLiveProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [quoteInitialService, setQuoteInitialService] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Rastreo público de mulas en patio
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [trackerInitialPlate, setTrackerInitialPlate] = useState("");

  // Carrito de cotización rápida de repuestos Container 4K
  const [quoteCart, setQuoteCart] = useState([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  // Formulario de cotización directa en la portada
  const [quoteForm, setQuoteForm] = useState({
    client_name: "",
    phone: "",
    city: "Medellín",
    vehicle_type: "Kenworth T800",
    plate: "",
    service: 'Bomper de Acero Inoxidable 20"',
    details: "",
  });
  const [submittingQuote, setSubmittingQuote] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [settingsRes, prodRes] = await Promise.all([
          settingsService.getLanding(),
          productsService.getAll(),
        ]);
        if (settingsRes.success && settingsRes.config) {
          setConfig(settingsRes.config);
        }
        if (prodRes.products) {
          setLiveProducts(prodRes.products.slice(0, 6));
        }
      } catch (err) {
        console.warn("Error cargando portada:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleOpenQuote = (service = "", truck = "") => {
    setQuoteInitialService(service ? `${service} (${truck || "Pesado"})` : "");
    setIsQuoteModalOpen(true);
  };

  const handleAddToCart = (prod) => {
    setQuoteCart((prev) => {
      const existing = prev.find((item) => item.id === prod.id);
      if (existing) {
        showSuccessToast(`+1 ${prod.nombre} en tu lista`);
        return prev.map((item) =>
          item.id === prod.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      showSuccessToast(`${prod.nombre} agregado a tu lista de cotización`);
      return [...prev, { ...prod, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (prodId, delta) => {
    setQuoteCart((prev) =>
      prev
        .map((item) => {
          if (item.id === prodId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const handleRemoveFromCart = (prodId) => {
    setQuoteCart((prev) => prev.filter((item) => item.id !== prodId));
    showSuccessToast("Pieza removida de la lista");
  };

  const handleSendCartWhatsApp = () => {
    if (quoteCart.length === 0) return;
    const total = quoteCart.reduce(
      (sum, it) => sum + (Number(it.precio) || 0) * it.quantity,
      0
    );
    const count = quoteCart.reduce((sum, it) => sum + it.quantity, 0);

    const itemsText = quoteCart
      .map(
        (it, idx) =>
          `  ${idx + 1}. *${it.nombre}* (x${it.quantity}) -> $${(
            (Number(it.precio) || 0) * it.quantity
          ).toLocaleString("es-CO")} COP [SKU: ${it.sku || "N/A"}]`
      )
      .join("\n");

    const message =
      `¡Hola *Mellos Truck*! 🚛📦✨\n\n` +
      `Deseo cotizar el siguiente pedido de repuestos y accesorios del *Container 4K* (${count} piezas):\n\n` +
      `${itemsText}\n\n` +
      `💰 *VALOR TOTAL ESTIMADO: $${total.toLocaleString("es-CO")} COP*\n\n` +
      `📍 *Mi consulta:* ¿Tienen disponibilidad inmediata para despacho o instalación en patio?`;

    const waNum = config?.whatsappNumber ? config.whatsappNumber.replace(/\D/g, "") : "573104567890";
    window.open(
      `https://wa.me/${waNum}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
    showSuccessToast("Abriendo WhatsApp con tu pedido multirrepuesto...");
  };

  const handleDirectQuoteSubmit = async (e) => {
    e.preventDefault();
    if (!quoteForm.client_name || !quoteForm.phone) {
      showErrorToast("Por favor ingresa tu nombre y teléfono WhatsApp");
      return;
    }

    setSubmittingQuote(true);
    try {
      await quotesService.create({
        ...quoteForm,
        details: quoteForm.details || "Cotización desde formulario de pie de página",
      });

      showSuccessToast("¡Cotización recibida! Abriendo asesoría por WhatsApp...");

      const cleanPhone = (config?.whatsappNumber || "573104567890").replace(/\D/g, "");
      const waText = encodeURIComponent(
        `¡Hola Mellos Truck! 🚛🔥\nQuiero cotizar:\n- Nombre: ${quoteForm.client_name}\n- Mula: ${quoteForm.vehicle_type} (Placa: ${quoteForm.plate || "S/P"})\n- Ciudad: ${quoteForm.city}\n- Trabajo: ${quoteForm.service}\n- Detalles: ${quoteForm.details || "Quiero más información de tiempos y costos."}`
      );

      window.open(`https://wa.me/${cleanPhone}?text=${waText}`, "_blank");

      setQuoteForm({
        client_name: "",
        phone: "",
        city: "Medellín",
        vehicle_type: "Kenworth T800",
        plate: "",
        service: 'Bomper de Acero Inoxidable 20"',
        details: "",
      });
    } catch (err) {
      showErrorToast("Error enviando cotización");
    } finally {
      setSubmittingQuote(false);
    }
  };

  if (loading || !config) {
    return (
      <div className="min-h-screen bg-carbon-950 flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 border-3 border-amber-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Iniciando Mellos Truck 4K...
        </p>
      </div>
    );
  }

  const cleanWaNumber = (config?.whatsappNumber || "573104567890").replace(/\D/g, "");
  const mapSearchQuery = config?.mapQuery || config?.locationText || "Fontibon Zona Industrial Bogota Colombia";
  const googleMapsUrl = config?.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapSearchQuery)}`;
  const wazeUrl = config?.wazeUrl || `https://waze.com/ul?q=${encodeURIComponent(mapSearchQuery)}`;
  const openingHours = config?.openingHours || "Lunes a Sábado: 7:30 AM - 6:00 PM";
  const workshopNotice = config?.workshopNotice || "Patio amplio con capacidad para tractomulas doble troque, tres ejes y plataformas.";

  const services = [
    {
      title: 'Fabricación de Bompers en Acero',
      text: 'Diseño y fabricación a medida de bompers de 18" a 22" en lámina de acero inoxidable calidad 304, corte láser computarizado, soldadura TIG pulida e iluminación LED integrada.',
      badge: "Especialidad de la Casa",
      icon: "🛡️",
    },
    {
      title: "Viseras Americanas & Cornetas",
      text: "Montaje de viseras estilo americano en acero espejo (Drop Visors), cornetas de tren Hadley con pulmones de aire y luces de gálibo tipo sandía (watermelon LEDs).",
      badge: "Lujo & Estilo",
      icon: "📢",
    },
    {
      title: "Latonería, Pintura & Acabados",
      text: "Intervenciones estéticas de cabina, restauración de chasis, pulido cerámico para camiones de exhibición y personalización de estribos y tanques de combustible.",
      badge: "Acabado Showroom",
      icon: "🎨",
    },
    {
      title: "Tienda Container de Lujos & Repuestos",
      text: "Punto de venta físico y distribución de rines cromados Alcoa, tapas de espárragos tipo spike, tuberías de escape cromadas y accesorios eléctricos.",
      badge: "Punto Físico",
      icon: "📦",
    },
  ];

  return (
    <div className="min-h-screen bg-carbon-950 text-slate-100 selection:bg-amber-500 selection:text-carbon-950">
      {/* 0. Barra Superior de Anuncios (se desplaza con el scroll natural) */}
      {config.announcementBar?.enabled && !announcementDismissed && (
        <aside className="bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 text-carbon-950 px-4 py-2 text-xs font-bold flex items-center justify-between relative z-30 shadow-sm">
          <div className="max-w-7xl mx-auto flex-1 flex items-center justify-center gap-2 sm:gap-4 flex-wrap text-center">
            <span className="px-2 py-0.5 rounded bg-carbon-950 text-amber-400 text-[10px] font-black uppercase tracking-wider">
              {config.announcementBar.badgeText || "AVISO"}
            </span>
            <span>{config.announcementBar.message}</span>
            {config.announcementBar.buttonText && (
              <button
                onClick={() => handleOpenQuote()}
                className="underline hover:opacity-80 transition-opacity ml-1 cursor-pointer"
              >
                {config.announcementBar.buttonText}
              </button>
            )}
          </div>
          <button
            onClick={() => setAnnouncementDismissed(true)}
            className="p-1 hover:bg-black/10 rounded cursor-pointer"
            aria-label="Cerrar aviso"
          >
            <X className="w-4 h-4" />
          </button>
        </aside>
      )}

      {/* 1. Header Principal Glassmorphic: Fijo y pegado arriba en todo momento */}
      <header className="sticky top-0 z-50 bg-carbon-950/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-3.5 shadow-xl transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-black text-carbon-950 text-base shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              MT
            </div>
            <div>
              <div className="font-extrabold text-base tracking-wider text-white font-display">
                MELLOS <span className="text-amber-400">TRUCK</span>
              </div>
              <div className="text-[10px] font-bold text-amber-500 tracking-wider uppercase">
                TALLER PESADOS & CONTAINER 4K
              </div>
            </div>
          </Link>

          {/* Navegación Desktop */}
          <nav className="hidden md:flex items-center gap-1 bg-carbon-900/80 px-3 py-1.5 rounded-2xl border border-white/10">
            <a href="#transformacion" className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-carbon-800 transition-colors">
              🎬 Transformaciones
            </a>
            <a href="#catalogo" className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-carbon-800 transition-colors">
              📦 Tienda Container
            </a>
            <a href="#servicios" className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-carbon-800 transition-colors">
              🛠️ Trabajos de Taller
            </a>
            <a href="#ubicacion-mapa" className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-300 hover:text-white hover:bg-carbon-800 transition-colors">
              📍 Ubicación & Mapa
            </a>
          </nav>

          {/* Botón Cotizar & Menú Móvil */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setTrackerInitialPlate("");
                setIsTrackerOpen(true);
              }}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-carbon-900 border border-white/10 hover:border-amber-500/40 text-slate-200 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
              title="Consultar estado de tu mula en patio por placa"
            >
              <Truck className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">Rastrear Mula</span>
            </button>

            <button
              onClick={() => handleOpenQuote()}
              className="px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>⚡ Cotizar Cupo</span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-carbon-900 text-slate-300 hover:text-white border border-white/10 cursor-pointer"
              aria-label="Abrir menú de navegación"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Drawer Móvil */}
        {mobileMenuOpen && (
          <div className="md:hidden pt-4 pb-2 space-y-2 border-t border-white/10 mt-3 animate-fade-in">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setIsTrackerOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 flex items-center gap-2"
            >
              <Truck className="w-4 h-4" />
              <span>🔍 Rastrear Estado de Mi Mula en Patio</span>
            </button>
            <a
              href="#transformacion"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-carbon-900"
            >
              🎬 Transformaciones Antes vs Después
            </a>
            <a
              href="#catalogo"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-carbon-900"
            >
              📦 Catálogo Tienda Container
            </a>
            <a
              href="#servicios"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-carbon-900"
            >
              🛠️ Servicios de Modificación
            </a>
            <a
              href="#ubicacion-mapa"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-xs font-bold text-slate-300 hover:bg-carbon-900"
            >
              📍 Ubicación & Mapa de Patio
            </a>
            <Link
              to="/admin/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-xl text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20"
            >
              🔐 Acceso Administrativo
            </Link>
          </div>
        )}
      </header>

      {/* 2. Hero Section */}
      <section className="relative pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        {/* Glows de fondo */}
        <div className="absolute top-1/4 -left-48 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-1/3 -right-48 w-96 h-96 bg-orange-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Columna Izquierda: Textos y CTAs */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-black uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{config.hero.badgeText || "LÍDERES EN MODIFICACIÓN DE PESADOS"}</span>
              </div>

              <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.1] font-display">
                {config.hero.headline || "POTENCIA, ACERO & PRESENCIA PARA TU MULA"}
              </h1>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                {config.hero.subtitle ||
                  "En Mellos Truck convertimos tu vehículo de carga pesada en una verdadera obra de arte en carretera. Fabricación artesanal de bompers en acero inoxidable 304, viseras americanas, iluminación LED y lujos de alto nivel."}
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  onClick={() => handleOpenQuote()}
                  className="px-6 py-3.5 rounded-2xl text-sm font-black bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-xl shadow-amber-500/25 hover:brightness-110 transition-all flex items-center gap-2"
                >
                  <span>⚡ Cotizar Mi Nave Ahora</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <Link
                  to="/galeria/Kenworth-T800-Placa-WTL892"
                  className="px-6 py-3.5 rounded-2xl text-sm font-bold bg-carbon-900 text-slate-200 border border-white/10 hover:bg-carbon-850 hover:text-white transition-all flex items-center gap-2"
                >
                  <span>🎬 Explorar Showroom 4K</span>
                  <ExternalLink className="w-4 h-4 text-amber-400" />
                </Link>
              </div>

              {/* Widget de Rastreo Rápido en Patio para Transportadores */}
              <div className="pt-2">
                <div className="flex flex-col sm:flex-row items-center gap-2.5 p-2 rounded-2xl bg-carbon-900/95 border border-white/15 shadow-xl max-w-lg mx-auto lg:mx-0">
                  <div className="flex items-center gap-2 pl-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="text-xs font-bold text-slate-200 whitespace-nowrap">
                      ¿Tu mula está en patio?
                    </span>
                  </div>
                  <div className="flex w-full sm:w-auto flex-1 gap-1.5">
                    <input
                      type="text"
                      placeholder="PLACA (WTL-892)"
                      value={trackerInitialPlate}
                      onChange={(e) => setTrackerInitialPlate(e.target.value.toUpperCase())}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setIsTrackerOpen(true);
                        }
                      }}
                      className="w-full sm:w-32 px-3 py-1.5 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white font-mono font-black uppercase text-center focus:outline-none focus:border-amber-500/60"
                    />
                    <button
                      onClick={() => setIsTrackerOpen(true)}
                      className="px-4 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-amber-400 to-amber-600 text-carbon-950 hover:brightness-110 whitespace-nowrap cursor-pointer shadow-md shadow-amber-500/20"
                    >
                      Rastrear
                    </button>
                  </div>
                </div>
              </div>

              {/* Tira de Métricas de Confianza */}
              <div className="grid grid-cols-3 gap-3 pt-6 border-t border-white/10 max-w-lg mx-auto lg:mx-0">
                {(config.metrics || []).map((m, idx) => (
                  <div key={idx} className="text-center lg:text-left">
                    <div className="text-2xl sm:text-3xl font-black text-amber-400">{m.value}</div>
                    <div className="text-[11px] font-semibold text-slate-400 mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Columna Derecha: Tarjeta Insignia de la Mula */}
            <div className="lg:col-span-5">
              <div className="glass-card rounded-3xl p-4 border border-white/15 shadow-2xl space-y-3 group">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-carbon-950">
                  <img
                    src={config.hero.featuredTruck?.imageUrl || "/images/showroom/kenworth_after.jpg"}
                    alt={config.hero.featuredTruck?.title || "Kenworth T800"}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-carbon-950/90 backdrop-blur-md border border-white/15 text-[10px] font-black uppercase tracking-wider text-amber-400">
                    {config.hero.featuredTruck?.tag || "PROYECTO DESTACADO"}
                  </div>
                </div>

                <div className="p-2 space-y-1">
                  <h3 className="font-extrabold text-lg text-white">
                    {config.hero.featuredTruck?.title || "Kenworth T800 Aerocab"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {config.hero.featuredTruck?.specs || 'Bomper 20" • Visera Espejo • Doble Corneta'}
                  </p>

                  <div className="pt-3 flex items-center justify-between">
                    <Link
                      to="/galeria/Kenworth-T800-Placa-WTL892"
                      className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1"
                    >
                      <span>Ver Ficha 360° en Showroom</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-carbon-900 text-slate-400">
                      WTL-892
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Sección Estudio de Transformación (Antes vs Después) */}
      <section id="transformacion" className="py-16 sm:py-24 border-t border-white/5 bg-carbon-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              {config.beforeAfter?.subheading || "EL CAMBIO HABLA POR SÍ SOLO"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              {config.beforeAfter?.title || "Estudio Cinemático de Transformaciones"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {config.beforeAfter?.description ||
                "Explora la transformación artesanal en alta definición: compara el estado de llegada al taller contra la entrega final con acabados en acero inoxidable 304 calidad espejo."}
            </p>
          </div>

          <TransformationShowcase
            config={config}
            whatsappNumber={config.whatsappNumber}
            onOpenQuote={handleOpenQuote}
          />
        </div>
      </section>

      {/* 4. Sección Tienda Container & Catálogo Físico */}
      <section id="catalogo" className="py-16 sm:py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                Punto de Venta Físico & Distribución
              </span>
              <h2 className="text-3xl font-black text-white tracking-tight">
                Tienda Container de Lujos & Repuestos
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-xl">
                Piezas exclusivas en acero inoxidable, iluminación LED sumergible IP68 y rines forjados disponibles para entrega inmediata o instalación en nuestro patio.
              </p>
            </div>

            <button
              onClick={() => handleOpenQuote("Consulta de Catálogo Container")}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-carbon-900 text-amber-400 border border-amber-500/30 hover:bg-carbon-850 self-start sm:self-auto flex items-center gap-1.5"
            >
              <span>Consultar Stock Completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveProducts.map((prod) => (
              <div
                key={prod.id}
                onClick={() => setSelectedProduct(prod)}
                className="glass-card rounded-2xl overflow-hidden border border-white/10 hover:border-amber-500/50 hover:shadow-2xl hover:shadow-amber-500/10 transition-all flex flex-col justify-between group cursor-pointer"
              >
                <div className="relative h-48 bg-carbon-950 overflow-hidden">
                  <img
                    src={prod.imagen_url || "/images/showroom/detail_bumper_chrome.jpg"}
                    alt={prod.nombre}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {/* Overlay interactivo en hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/85 via-carbon-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="px-3.5 py-1.5 rounded-xl bg-carbon-950/90 text-amber-400 font-black text-xs border border-amber-500/30 flex items-center gap-1.5 shadow-xl transform translate-y-2 group-hover:translate-y-0 transition-transform">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver Ficha de Pieza</span>
                    </span>
                  </div>

                  <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded bg-carbon-950/90 backdrop-blur-md text-[10px] font-black uppercase tracking-wider text-amber-400 border border-white/10">
                    {prod.categoria}
                  </span>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block mb-1">SKU: {prod.sku}</span>
                    <h3 className="font-extrabold text-sm text-white line-clamp-2 leading-snug group-hover:text-amber-400 transition-colors">
                      {prod.nombre}
                    </h3>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase text-slate-400 font-bold">Precio Taller</div>
                      <div className="text-base font-extrabold text-amber-400 font-mono">
                        ${Number(prod.precio || 0).toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleAddToCart(prod)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                          quoteCart.some((it) => it.id === prod.id)
                            ? "bg-amber-500 text-carbon-950 font-black shadow-md shadow-amber-500/20"
                            : "bg-carbon-900 text-slate-300 border border-white/10 hover:border-amber-500/40 hover:text-white"
                        }`}
                        title="Añadir a la lista de cotización múltiple"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>
                          {quoteCart.find((it) => it.id === prod.id)
                            ? `En Lista (${quoteCart.find((it) => it.id === prod.id).quantity})`
                            : "+ Cotizar"}
                        </span>
                      </button>

                      <button
                        onClick={() => setSelectedProduct(prod)}
                        className="p-1.5 rounded-lg text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500 hover:text-carbon-950 transition-all cursor-pointer"
                        title="Ver Ficha Técnica de la Pieza"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Servicios de Modificación en Taller */}
      <section id="servicios" className="py-16 sm:py-24 border-t border-white/5 bg-carbon-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-amber-400">
              Maestría en Acero Inoxidable
            </span>
            <h2 className="text-3xl font-black text-white tracking-tight">
              Especialidades de Taller Mellos Truck
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Intervenciones estructurales y estéticas para Kenworth, Mack, Peterbilt e International.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {services.map((srv, idx) => (
              <div
                key={idx}
                className="glass-card p-6 rounded-2xl border border-white/10 space-y-3 flex flex-col justify-between hover:border-amber-500/30 transition-all"
              >
                <div className="space-y-3">
                  <div className="text-3xl">{srv.icon}</div>
                  <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider">
                    {srv.badge}
                  </span>
                  <h3 className="font-extrabold text-base text-white">{srv.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{srv.text}</p>
                </div>

                <button
                  onClick={() => handleOpenQuote(srv.title)}
                  className="pt-2 text-xs font-bold text-amber-400 hover:underline flex items-center gap-1 self-start"
                >
                  <span>Cotizar este trabajo</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5.1 Testimonios Reales de Transportadores en Ruta */}
      {config?.testimonials && config.testimonials.filter((t) => t.active !== false).length > 0 && (
        <section id="testimonios" className="py-16 sm:py-24 border-t border-white/5 bg-carbon-950/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                ★ Voces de la Carretera
              </span>
              <h2 className="text-3xl font-black text-white tracking-tight">
                Transportadores que Ruedan con Mellos Truck
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                La satisfacción de los dueños de mulas y conductores en cada kilómetro de las carreteras colombianas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {config.testimonials
                .filter((t) => t.active !== false)
                .map((t, idx) => (
                  <div
                    key={t.id || idx}
                    className="glass-card p-6 rounded-2xl border border-white/10 flex flex-col justify-between space-y-4 hover:border-amber-500/30 transition-all shadow-xl relative"
                  >
                    <div className="space-y-3">
                      {/* Estrellas y Badge */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-amber-400">
                          {[...Array(t.rating || 5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-amber-400 stroke-amber-400" />
                          ))}
                        </div>
                        {t.verified !== false && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Cliente Verificado</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-300 italic leading-relaxed">
                        "{t.comment}"
                      </p>
                    </div>

                    {/* Info Conductor & Mula */}
                    <div className="pt-3 border-t border-white/5 flex items-center gap-3">
                      {t.avatar && (
                        <img
                          src={t.avatar}
                          alt={t.name}
                          className="w-11 h-11 rounded-full object-cover border-2 border-amber-500/40"
                          onError={(e) => {
                            e.target.src = "/images/showroom/kenworth_after.jpg";
                          }}
                        />
                      )}
                      <div>
                        <div className="font-extrabold text-sm text-white">{t.name}</div>
                        <div className="text-[11px] text-amber-400 font-mono">
                          {t.truck} {t.plate ? `• Placa ${t.plate}` : ""}
                        </div>
                        {t.route && (
                          <div className="text-[10px] text-slate-400 mt-0.5">{t.route}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Formulario de Cotización Directa & Ubicación */}
      <section id="contacto" className="py-16 sm:py-24 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Info de Taller y WhatsApp */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-widest text-amber-400">
                  Canal Directo con Maestros
                </span>
                <h2 className="text-3xl font-black text-white tracking-tight">
                  Pide tu Presupuesto sin Compromiso
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  ¿Tienes una mula que necesita bomper, visera o cambio de imagen? Escríbenos directamente o llena el formulario para responderte al instante por WhatsApp.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <div className="glass-card p-4 rounded-xl flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-[10px] uppercase text-slate-400 font-bold">Ubicación de Talleres</div>
                    <div className="text-xs font-bold text-white">{config.locationText}</div>
                  </div>
                </div>

                <div className="glass-card p-4 rounded-xl flex items-center gap-3">
                  <MessageCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-[10px] uppercase text-slate-400 font-bold">Línea Oficial WhatsApp</div>
                    <div className="text-xs font-bold text-white font-mono">+{cleanWaNumber}</div>
                  </div>
                </div>

                <div className="glass-card p-4 rounded-xl flex items-center gap-3">
                  <Flame className="w-5 h-5 text-orange-400 shrink-0" />
                  <div>
                    <div className="text-[10px] uppercase text-slate-400 font-bold">Instagram Oficial</div>
                    <a
                      href={config.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-amber-400 hover:underline"
                    >
                      {config.instagramUser}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Formulario en Tarjeta Glass */}
            <div className="lg:col-span-7">
              <div className="glass-card p-6 sm:p-8 rounded-3xl border border-white/15 shadow-2xl space-y-5">
                <div>
                  <h3 className="text-xl font-bold text-white">Solicitar Cotización de Taller</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Tus datos quedan guardados y abrimos WhatsApp con la ficha lista.
                  </p>
                </div>

                <form onSubmit={handleDirectQuoteSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Tu Nombre *</label>
                      <input
                        type="text"
                        required
                        value={quoteForm.client_name}
                        onChange={(e) => setQuoteForm({ ...quoteForm, client_name: e.target.value })}
                        placeholder="Don Carlos Rodríguez"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Teléfono WhatsApp *</label>
                      <input
                        type="text"
                        required
                        value={quoteForm.phone}
                        onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                        placeholder="3104567890"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Mula / Marca</label>
                      <input
                        type="text"
                        value={quoteForm.vehicle_type}
                        onChange={(e) => setQuoteForm({ ...quoteForm, vehicle_type: e.target.value })}
                        placeholder="Kenworth T800"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Placa</label>
                      <input
                        type="text"
                        value={quoteForm.plate}
                        onChange={(e) => setQuoteForm({ ...quoteForm, plate: e.target.value.toUpperCase() })}
                        placeholder="WTL-892"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white uppercase font-mono focus:outline-none focus:border-amber-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Ciudad</label>
                      <input
                        type="text"
                        value={quoteForm.city}
                        onChange={(e) => setQuoteForm({ ...quoteForm, city: e.target.value })}
                        placeholder="Medellín"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Trabajo Deseado</label>
                    <input
                      type="text"
                      value={quoteForm.service}
                      onChange={(e) => setQuoteForm({ ...quoteForm, service: e.target.value })}
                      placeholder='Bomper de 20", Visera Drop Visor, Doble Corneta...'
                      className="w-full px-3.5 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Detalles Adicionales</label>
                    <textarea
                      rows="2"
                      value={quoteForm.details}
                      onChange={(e) => setQuoteForm({ ...quoteForm, details: e.target.value })}
                      placeholder="Especificaciones o consultas de personalización..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingQuote}
                    className="w-full py-3.5 rounded-2xl font-black text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-xl shadow-amber-500/25 hover:brightness-110 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submittingQuote ? "Guardando..." : "Enviar Cotización & Conectar por WhatsApp"}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6.5. Mapa Satelital Interactivo & Ubicación de Patio */}
      <section id="ubicacion-mapa" className="py-16 sm:py-24 border-t border-white/5 bg-gradient-to-b from-carbon-950 via-carbon-900 to-carbon-950 relative overflow-hidden">
        {/* Glow ambient background effects */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header de la sección */}
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-black uppercase tracking-widest">
              <MapPin className="w-3.5 h-3.5" />
              <span>UBICACIÓN & PATIO DE MONTAJE</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-display">
              Visítanos en Patio y Transforma tu Mula
            </h2>
            <p className="text-sm text-slate-300">
              Instalaciones estratégicas con patio amplio para el ingreso, maniobra y montaje de tractomulas, cabezotes y semirremolques. Abre la ruta en tiempo real en tu aplicación preferida.
            </p>
          </div>

          {/* Tarjeta del Mapa con Badges y Botones de Acción */}
          <div className="glass-card rounded-3xl border border-white/10 overflow-hidden shadow-2xl p-4 sm:p-6 space-y-6">
            {/* Barra superior de información rápida y botones de apertura */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-white/10">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-xs font-black text-emerald-400 uppercase tracking-wider">Patio Operativo Hoy</span>
                  <span className="text-xs text-slate-400">• {openingHours}</span>
                </div>
                <div className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{config?.locationText || "Fontibón Zona Industrial, Bogotá D.C. & Medellín, Colombia"}</span>
                </div>
              </div>

              {/* Botones para Abrir la Ubicación Directamente */}
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 font-black text-xs shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all flex items-center gap-2 cursor-pointer"
                  id="btn-open-google-maps"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Abrir en Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href={wazeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-carbon-800 hover:bg-carbon-700 text-cyan-400 border border-cyan-500/30 font-black text-xs transition-all flex items-center gap-2 cursor-pointer"
                  id="btn-open-waze"
                >
                  <span>🚗 Abrir con Waze</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href={`https://wa.me/${cleanWaNumber}?text=${encodeURIComponent("Hola Mellos Truck, voy en camino hacia el taller. ¿Me pueden compartir la ubicación exacta por WhatsApp por favor?")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-carbon-800 hover:bg-carbon-700 text-emerald-400 border border-emerald-500/30 font-black text-xs transition-all flex items-center gap-2 cursor-pointer"
                  id="btn-share-location-wa"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Pedir Ubicación por WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Contenedor Interactivo del Iframe de Google Maps */}
            <div className="relative w-full h-80 sm:h-96 rounded-2xl overflow-hidden border border-white/10 shadow-inner group">
              <iframe
                title="Ubicación Taller Mellos Truck"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapSearchQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full filter contrast-105"
              />

              {/* Overlay flotante informativo en la esquina inferior del mapa */}
              <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-xs bg-carbon-950/90 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 shadow-2xl space-y-1.5 pointer-events-none">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="font-extrabold text-xs text-white">Sede Central de Montaje</span>
                </div>
                <p className="text-[11px] text-slate-300">
                  {workshopNotice}
                </p>
                <div className="text-[10px] text-amber-400 font-bold flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>Recepción de camiones: {openingHours}</span>
                </div>
              </div>
            </div>

            {/* Tarjetas de Sedes y Características de Patio */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-carbon-900/80 border border-white/5 space-y-1">
                <div className="text-amber-400 font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Truck className="w-4 h-4" />
                  <span>Patio de Maniobras</span>
                </div>
                <p className="text-xs text-slate-300">
                  Espacio adaptado para entrada y salida de cabezotes sin necesidad de desenganchar tráiler.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-carbon-900/80 border border-white/5 space-y-1">
                <div className="text-cyan-400 font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Wrench className="w-4 h-4" />
                  <span>Banco de Soldadura TIG</span>
                </div>
                <p className="text-xs text-slate-300">
                  Fabricación milimétrica in-situ, montaje de bompers, viseras y tanques en acero 304.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-carbon-900/80 border border-white/5 space-y-1">
                <div className="text-emerald-400 font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <Shield className="w-4 h-4" />
                  <span>Custodia & Seguridad 24/7</span>
                </div>
                <p className="text-xs text-slate-300">
                  Circuito cerrado de TV y vigilancia permanente mientras tu camión está en patio.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="border-t border-white/10 bg-carbon-950 py-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center font-black text-carbon-950 text-xs">
              MT
            </div>
            <span className="font-extrabold text-sm text-white">
              MELLOS TRUCK S.A.S. • © {new Date().getFullYear()}
            </span>
          </div>

          <p className="text-center sm:text-right">
            Líderes en fabricación de bompers y lujos en acero inoxidable para carga pesada.
          </p>

          <div>
            <Link
              to="/admin/login"
              className="px-3 py-1.5 rounded-lg bg-carbon-900 text-slate-400 hover:text-amber-400 border border-white/5 transition-colors font-bold"
            >
              🔐 Acceso Gerencia
            </Link>
          </div>
        </div>
      </footer>

      {/* Modal de Cotización Rápida Flotante */}
      <QuickQuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        initialService={quoteInitialService}
      />

      {/* Modal Cinemático de Ficha de Producto / Pieza Container */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onOpenQuote={handleOpenQuote}
          whatsappNumber={config?.whatsappNumber}
          relatedProducts={liveProducts}
          onSelectProduct={(p) => setSelectedProduct(p)}
        />
      )}

      {/* Modal de Rastreo en Vivo de Mula en Patio para Transportadores */}
      <TruckTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        initialPlate={trackerInitialPlate}
        whatsappNumber={config?.whatsappNumber}
      />

      {/* 8. Barra Flotante de Cotización Multirrepuesto (Dock Container 4K) */}
      {quoteCart.length > 0 && (
        <aside
          aria-label="Carrito de Cotización Multirrepuesto"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-40 bg-carbon-950/95 backdrop-blur-md p-3.5 rounded-2xl border-2 border-amber-500/50 shadow-2xl shadow-amber-500/20 animate-fade-in flex flex-col gap-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500 text-carbon-950 font-black shadow-md shadow-amber-500/30">
                <ShoppingCart className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-black text-white block">
                  Cotización Container ({quoteCart.reduce((sum, it) => sum + it.quantity, 0)} piezas)
                </span>
                <span className="text-xs font-mono font-bold text-amber-400">
                  Total: ${quoteCart.reduce((acc, it) => acc + Number(it.precio || 0) * it.quantity, 0).toLocaleString("es-CO")} COP
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowCartDrawer(true)}
              className="px-2.5 py-1 rounded-lg text-xs font-bold bg-carbon-800 text-slate-300 hover:text-white"
            >
              Ver Lista
            </button>
          </div>

          <div className="flex items-center gap-2 pt-1 border-t border-white/10">
            <button
              onClick={handleSendCartWhatsApp}
              className="flex-1 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-500 to-emerald-600 text-carbon-950 shadow-md shadow-emerald-500/30 hover:brightness-110 flex items-center justify-center gap-1.5 transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-current" />
              <span>Cotizar Todo por WhatsApp</span>
            </button>

            <button
              onClick={() => setQuoteCart([])}
              className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-carbon-900"
              title="Vaciar lista"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* 9. Modal / Drawer Detallado de Carrito Container */}
      {showCartDrawer && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setShowCartDrawer(false)}
        >
          <div
            className="glass-card max-w-lg w-full rounded-2xl p-6 space-y-4 border border-amber-500/30 bg-carbon-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Tu Lista de Cotización Container</h3>
                  <p className="text-xs text-slate-400">Repuestos y lujos seleccionados para cotizar</p>
                </div>
              </div>
              <button
                onClick={() => setShowCartDrawer(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
              {quoteCart.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-carbon-950 border border-white/5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={item.imagen_url || "/images/showroom/detail_bumper_chrome.jpg"}
                      alt={item.nombre}
                      className="w-12 h-12 rounded-lg object-cover bg-carbon-900 border border-white/10"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-white line-clamp-1">{item.nombre}</h4>
                      <span className="text-[10px] font-mono text-slate-400">SKU: {item.sku || "N/A"}</span>
                      <div className="text-xs font-bold text-amber-400 font-mono">
                        ${Number(item.precio || 0).toLocaleString("es-CO")} COP
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-carbon-900 border border-white/10 rounded-lg p-0.5">
                      <button
                        onClick={() => handleUpdateCartQty(item.id, -1)}
                        className="p-1 rounded text-slate-300 hover:text-white hover:bg-carbon-800"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-mono font-bold text-white px-1">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateCartQty(item.id, 1)}
                        className="p-1 rounded text-slate-300 hover:text-white hover:bg-carbon-800"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveFromCart(item.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-sm">
              <span className="text-slate-400">Total Estimado:</span>
              <strong className="text-amber-400 font-mono text-base">
                ${quoteCart.reduce((acc, it) => acc + Number(it.precio || 0) * it.quantity, 0).toLocaleString("es-CO")} COP
              </strong>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
              <button
                onClick={() => setShowCartDrawer(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:bg-carbon-700"
              >
                Seguir Mirando
              </button>
              <button
                onClick={() => {
                  setShowCartDrawer(false);
                  handleSendCartWhatsApp();
                }}
                className="px-5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-500 to-emerald-600 text-carbon-950 hover:brightness-110 flex items-center gap-1.5 shadow-lg shadow-emerald-500/25"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Enviar a WhatsApp Oficial</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
