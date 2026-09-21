import React, { useEffect, useState, useMemo } from "react";
import {
  getGalleryRequest,
} from "../api/api";
import { storageService } from "../services/firebaseService.js";
import { showSuccessToast, showErrorToast } from "../utils/alerts";
import ImageUploader from "../components/ImageUploader";
import {
  Image as ImageIcon,
  Upload,
  Film,
  Package,
  Truck,
  Plus,
  ExternalLink,
  Loader2,
  Eye,
  Maximize2,
  Copy,
  Check,
  X,
  Sparkles,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Search,
  Filter,
  Tag,
} from "lucide-react";

const PIECE_TYPES = [
  { id: "all", label: "Todas las Especialidades", icon: Sparkles },
  { id: "bomper", label: 'Bompers 20"', keywords: ["bomper", "bumper", "defensa", "delantero", "acero"] },
  { id: "visera", label: "Viseras Americanas", keywords: ["visera", "parasol", "visera americana", "cabina"] },
  { id: "corneta", label: "Cornetas Hadley", keywords: ["corneta", "hadley", "pito", "bocina", "neumatica"] },
  { id: "rin", label: "Rines Alcoa & Tapas", keywords: ["rin", "rines", "alcoa", "tapa", "eje", "tuerca"] },
  { id: "pintura", label: "Pintura Poliuretano", keywords: ["pintura", "color", "poliuretano", "brillo", "perla", "personalizado"] },
  { id: "tanque", label: "Tanques & Soldadura TIG", keywords: ["tanque", "combustible", "tig", "acero", "corte", "banda"] },
  { id: "lujos", label: "Luces LED & Cabina", keywords: ["luz", "luces", "led", "estribo", "parrilla", "retrovisor", "antena"] },
];

export default function GalleryPage() {
  const [catalogImages, setCatalogImages] = useState([]);
  const [vehicleImages, setVehicleImages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // "all" | "catalog" | "vehicles"

  // Búsqueda y Filtros de Especialidad
  const [searchQuery, setSearchQuery] = useState("");
  const [pieceFilter, setPieceFilter] = useState("all");

  // Modal de Subida con Preview
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadCategory, setUploadCategory] = useState("catalog"); // "catalog" | "vehicles"
  const [uploadPieceType, setUploadPieceType] = useState("bomper");
  const [uploadName, setUploadName] = useState("");
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [savingToGallery, setSavingToGallery] = useState(false);

  // Modal de Inspección Lightbox 4K
  const [inspectImage, setInspectImage] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [copiedId, setCopiedId] = useState(null);

  const loadGallery = async () => {
    setLoading(true);
    try {
      const data = await getGalleryRequest();
      setCatalogImages(Array.isArray(data.catalog) ? data.catalog : []);
      setVehicleImages(Array.isArray(data.vehicles) ? data.vehicles : []);
      setVideos(Array.isArray(data.videos) ? data.videos : []);
    } catch (error) {
      console.error("Error cargando galería:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGallery();
  }, []);

  const handleSaveToGallery = async () => {
    if (!uploadedUrl) {
      showErrorToast("Debes cargar una fotografía primero.");
      return;
    }

    setSavingToGallery(true);
    try {
      const newEntry = {
        name: uploadName.trim() || (uploadCategory === "catalog" ? "Pieza en Acero Inoxidable" : "Camión Pesado Modificado"),
        url: uploadedUrl,
        category: uploadCategory,
        pieceType: uploadPieceType,
      };

      if (uploadCategory === "catalog") {
        setCatalogImages((prev) => [newEntry, ...prev]);
      } else {
        setVehicleImages((prev) => [newEntry, ...prev]);
      }

      showSuccessToast("¡Fotografía agregada a la Galería 4K con su etiqueta de especialidad!");
      setShowUploadModal(false);
      setUploadedUrl("");
      setUploadName("");
      setUploadPieceType("bomper");
      await loadGallery();
    } catch (err) {
      showErrorToast("Error al registrar en galería.");
    } finally {
      setSavingToGallery(false);
    }
  };

  const handleCopyLink = (url, id) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    showSuccessToast("Enlace de imagen copiado al portapapeles.");
  };

  // Verificadores de Filtro
  const matchesPiece = (item, typeId) => {
    if (typeId === "all") return true;
    if (item.pieceType === typeId) return true;
    const piece = PIECE_TYPES.find((p) => p.id === typeId);
    if (!piece || !piece.keywords) return false;
    const textToSearch = `${item.name || ""} ${item.category || ""} ${item.url || ""}`.toLowerCase();
    return piece.keywords.some((kw) => textToSearch.includes(kw));
  };

  const matchesSearch = (item, query) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const textToSearch = `${item.name || ""} ${item.category || ""} ${item.pieceType || ""}`.toLowerCase();
    return textToSearch.includes(q);
  };

  const getPieceBadge = (item) => {
    if (item.pieceType) {
      const found = PIECE_TYPES.find((p) => p.id === item.pieceType);
      if (found && found.id !== "all") return found.label;
    }
    for (const p of PIECE_TYPES) {
      if (p.id === "all") continue;
      const textToSearch = `${item.name || ""} ${item.url || ""}`.toLowerCase();
      if (p.keywords && p.keywords.some((kw) => textToSearch.includes(kw))) {
        return p.label;
      }
    }
    return null;
  };

  // Listados Filtrados Reactivos
  const filteredCatalog = useMemo(() => {
    return catalogImages.filter(
      (img) => matchesPiece(img, pieceFilter) && matchesSearch(img, searchQuery)
    );
  }, [catalogImages, pieceFilter, searchQuery]);

  const filteredVehicles = useMemo(() => {
    return vehicleImages.filter(
      (img) => matchesPiece(img, pieceFilter) && matchesSearch(img, searchQuery)
    );
  }, [vehicleImages, pieceFilter, searchQuery]);

  const displayedItems = useMemo(() => {
    if (activeTab === "catalog") {
      return filteredCatalog.map((item, idx) => ({ ...item, _type: "catalog", _id: `cat-${idx}` }));
    }
    if (activeTab === "vehicles") {
      return filteredVehicles.map((item, idx) => ({ ...item, _type: "vehicles", _id: `veh-${idx}` }));
    }
    return [
      ...filteredCatalog.map((item, idx) => ({ ...item, _type: "catalog", _id: `cat-${idx}` })),
      ...filteredVehicles.map((item, idx) => ({ ...item, _type: "vehicles", _id: `veh-${idx}` })),
    ];
  }, [activeTab, filteredCatalog, filteredVehicles]);

  const totalRawCount = catalogImages.length + vehicleImages.length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header de Galería */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">
            <ImageIcon className="w-4 h-4" />
            <span>Biblioteca Multimedia & Cloud Storage</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Galería Multimedia 4K
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Archivos de alta resolución clasificados por especialidad: bompers 20", viseras americanas y tomas en patio.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setUploadedUrl("");
              setUploadName("");
              setUploadPieceType("bomper");
              setShowUploadModal(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Subir Nueva Fotografía</span>
          </button>
        </div>
      </div>

      {/* 2. Barra de Búsqueda y Pestañas Principales */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Buscador Rápido */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por pieza, estilo o camión (ej: Hadley, Alcoa, T800)..."
            className="w-full pl-10 pr-9 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Pestañas Principales de Tipo de Recurso */}
        <div className="bg-carbon-900 p-1 rounded-xl border border-white/10 flex gap-1 self-start md:self-auto">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === "all"
                ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Todos ({totalRawCount})
          </button>
          <button
            onClick={() => setActiveTab("catalog")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "catalog"
                ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Piezas Container ({catalogImages.length})</span>
          </button>
          <button
            onClick={() => setActiveTab("vehicles")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === "vehicles"
                ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Mulas de Taller ({vehicleImages.length})</span>
          </button>
        </div>
      </div>

      {/* 3. Chips de Filtro por Especialidad / Pieza */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
          <Filter className="w-3.5 h-3.5 text-amber-500" />
          <span>Filtrar por Especialidad Artesanal:</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {PIECE_TYPES.map((pt) => {
            const isSelected = pieceFilter === pt.id;
            return (
              <button
                key={pt.id}
                onClick={() => setPieceFilter(pt.id)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  isSelected
                    ? "bg-amber-500 text-carbon-950 border-amber-400 shadow-md shadow-amber-500/20 font-black"
                    : "bg-carbon-900 text-slate-300 border-white/5 hover:border-amber-500/30 hover:text-white"
                }`}
              >
                {pt.icon && <pt.icon className="w-3.5 h-3.5" />}
                <span>{pt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Barra de Resultados y Conteo en Vivo */}
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          Mostrando <strong className="text-white">{displayedItems.length}</strong> de{" "}
          <strong className="text-white">{totalRawCount}</strong> fotografías registradas
          {pieceFilter !== "all" && (
            <span className="text-amber-400 ml-1">
              (Filtrado por: {PIECE_TYPES.find((p) => p.id === pieceFilter)?.label})
            </span>
          )}
        </span>
        {(searchQuery || pieceFilter !== "all") && (
          <button
            onClick={() => {
              setSearchQuery("");
              setPieceFilter("all");
            }}
            className="text-amber-400 hover:underline flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Restablecer Filtros</span>
          </button>
        )}
      </div>

      {/* 4. Grid de Imágenes con Inspección 4K */}
      {loading ? (
        <div className="py-20 text-center text-slate-500">
          <div className="inline-block w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-xs">Cargando multimedia desde Firebase...</p>
        </div>
      ) : displayedItems.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-white/5 bg-carbon-900/40 p-8 space-y-3">
          <ImageIcon className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No se encontraron fotografías</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No hay imágenes que coincidan con los filtros seleccionados o la búsqueda actual.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setPieceFilter("all");
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-amber-400 border border-white/10 hover:bg-carbon-700 transition-colors"
          >
            Ver Todo el Catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {displayedItems.map((img) => {
            const pieceBadge = getPieceBadge(img);
            const isCatalog = img._type === "catalog";

            return (
              <div
                key={img._id}
                className="group relative rounded-2xl overflow-hidden border border-white/10 bg-carbon-900 shadow-lg hover:border-amber-500/40 transition-all duration-300"
              >
                <div className="h-48 bg-carbon-950 overflow-hidden relative">
                  <img
                    src={img.url}
                    alt={img.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  {/* Badge de Categoría Superior Izquierda */}
                  <span
                    className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-black uppercase border backdrop-blur-xs shadow-md ${
                      isCatalog
                        ? "bg-carbon-950/90 text-amber-400 border-amber-500/30"
                        : "bg-carbon-950/90 text-cyan-400 border-cyan-500/30"
                    }`}
                  >
                    {isCatalog ? "Container / Pieza" : "Mula de Taller"}
                  </span>

                  {/* Badge de Especialidad Superior Derecha (si aplica) */}
                  {pieceBadge && (
                    <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase bg-amber-500/90 text-carbon-950 border border-amber-300 shadow-md">
                      {pieceBadge}
                    </span>
                  )}

                  {/* Overlay de Inspección Rápida al hacer hover */}
                  <div className="absolute inset-0 bg-carbon-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-xs">
                    <button
                      type="button"
                      onClick={() => setInspectImage(img)}
                      className="p-2.5 rounded-xl bg-amber-500 text-carbon-950 font-bold hover:scale-110 transition-transform shadow-lg shadow-amber-500/30 flex items-center gap-1.5 text-xs cursor-pointer"
                      title="Inspeccionar en 4K"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Inspeccionar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(img.url, img._id)}
                      className="p-2.5 rounded-xl bg-carbon-800 text-white hover:bg-carbon-700 transition-colors cursor-pointer"
                      title="Copiar enlace directo"
                    >
                      {copiedId === img._id ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Footer de Tarjeta con Título */}
                <div className="p-3 bg-carbon-900 border-t border-white/5 flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <h4 className="font-bold text-xs text-white truncate" title={img.name}>
                      {img.name}
                    </h4>
                    {pieceBadge && (
                      <p className="text-[10px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                        <Tag className="w-2.5 h-2.5 text-amber-500" />
                        <span>{pieceBadge}</span>
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectImage(img)}
                    className="text-slate-400 hover:text-amber-400 p-1 shrink-0"
                    title="Ver en pantalla completa"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: SUBIR NUEVA FOTOGRAFÍA CON PREVIEW Y ASIGNACIÓN DE ESPECIALIDAD */}
      {showUploadModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowUploadModal(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-carbon-900 border border-white/15 p-6 shadow-2xl space-y-4 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Subir a Galería Multimedia</h3>
                  <p className="text-xs text-slate-400">
                    Carga archivos en alta resolución con previsualización en vivo
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="p-2 rounded-xl bg-carbon-800 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Categoría y Título */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Categoría del Registro
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadCategory("catalog")}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                      uploadCategory === "catalog"
                        ? "bg-amber-500 text-carbon-950 border-amber-500 shadow-md shadow-amber-500/20"
                        : "bg-carbon-950 text-slate-400 border-white/10 hover:text-white"
                    }`}
                  >
                    <Package className="w-3.5 h-3.5" />
                    <span>Pieza Lujo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadCategory("vehicles")}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                      uploadCategory === "vehicles"
                        ? "bg-amber-500 text-carbon-950 border-amber-500 shadow-md shadow-amber-500/20"
                        : "bg-carbon-950 text-slate-400 border-white/10 hover:text-white"
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Mula Taller</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Especialidad / Pieza Artesanal
                </label>
                <select
                  value={uploadPieceType}
                  onChange={(e) => setUploadPieceType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                >
                  <option value="bomper">Bompers 20"</option>
                  <option value="visera">Viseras Americanas</option>
                  <option value="corneta">Cornetas Hadley</option>
                  <option value="rin">Rines Alcoa & Tapas</option>
                  <option value="pintura">Pintura Poliuretano</option>
                  <option value="tanque">Tanques & Soldadura TIG</option>
                  <option value="lujos">Luces LED & Cabina</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Nombre o Título Descriptivo
              </label>
              <input
                type="text"
                value={uploadName}
                onChange={(e) => setUploadName(e.target.value)}
                placeholder={
                  uploadCategory === "catalog"
                    ? 'Ej: Bomper 20" Calibre 10 con Luces'
                    : "Ej: Kenworth T800 Azul Royal"
                }
                className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
              />
            </div>

            {/* Componente Uploader con Previews */}
            <div>
              <ImageUploader
                label="Archivo Multimedia"
                value={uploadedUrl}
                onChange={(url) => setUploadedUrl(url)}
                category={uploadCategory}
                showCardMockup={true}
                mockupTitle={uploadName || (uploadCategory === "catalog" ? "Pieza de Catálogo" : "Camión Custom")}
                mockupBadge={uploadCategory === "catalog" ? "PIEZA CONTAINER" : "TALLER MELLOS"}
                mockupSubtitle="Acabado de Alta Calidad • Exhibición Showroom 4K"
              />
            </div>

            {/* Footer Modal */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:bg-carbon-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveToGallery}
                disabled={savingToGallery || !uploadedUrl}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {savingToGallery ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                )}
                <span>Guardar en Galería</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: INSPECTOR LIGHTBOX 4K */}
      {inspectImage && (
        <div
          className="fixed inset-0 z-[9999] bg-carbon-950/95 backdrop-blur-md flex flex-col animate-fade-in"
          onClick={() => setInspectImage(null)}
        >
          {/* Barra Superior */}
          <div
            className="p-4 flex items-center justify-between border-b border-white/10 bg-carbon-900/80"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                <Truck className="w-4 h-4" />
                Mellos Truck 4K Inspector
              </span>
              <span className="text-xs font-bold text-white max-w-xs truncate">
                {inspectImage.name}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(1, z - 0.5))}
                className="p-2 rounded-xl bg-carbon-800 text-slate-300 hover:text-white cursor-pointer"
                title="Alejar"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-mono font-bold text-amber-400 px-2">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(3, z + 0.5))}
                className="p-2 rounded-xl bg-carbon-800 text-slate-300 hover:text-white cursor-pointer"
                title="Acercar"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="p-2 rounded-xl bg-carbon-800 text-slate-300 hover:text-white cursor-pointer"
                title="Restablecer Zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setInspectImage(null)}
                className="p-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white ml-2 cursor-pointer"
                title="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Lienzo Imagen */}
          <div
            className="flex-1 overflow-auto flex items-center justify-center p-6 cursor-zoom-out"
            onClick={() => setInspectImage(null)}
          >
            <img
              src={inspectImage.url}
              alt={inspectImage.name}
              style={{
                transform: `scale(${zoomLevel})`,
                transition: "transform 0.2s ease-out",
              }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl shadow-2xl border border-white/15 cursor-default select-none"
            />
          </div>

          <div
            className="px-6 py-3 border-t border-white/10 bg-carbon-900/80 text-center text-xs text-slate-400 flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <span>Fotografía de alta definición • Taller & Container Mellos Truck</span>
            <button
              type="button"
              onClick={() => handleCopyLink(inspectImage.url, "modal-inspect")}
              className="px-3 py-1 rounded-lg bg-carbon-800 text-slate-300 hover:text-white flex items-center gap-1 text-[11px] cursor-pointer"
            >
              <Copy className="w-3 h-3" />
              <span>Copiar Enlace Directo</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}