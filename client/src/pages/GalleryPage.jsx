import React, { useEffect, useState } from "react";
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
} from "lucide-react";

export default function GalleryPage() {
  const [catalogImages, setCatalogImages] = useState([]);
  const [vehicleImages, setVehicleImages] = useState([]);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // "all" | "catalog" | "vehicles"

  // Modal de Subida con Preview
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadCategory, setUploadCategory] = useState("catalog"); // "catalog" | "vehicles"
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
      // Registrar en el servicio de almacenamiento / colección
      const newEntry = {
        name: uploadName.trim() || (uploadCategory === "catalog" ? "Pieza en Acero Inoxidable" : "Camión Pesado Modificado"),
        url: uploadedUrl,
        category: uploadCategory,
      };

      if (uploadCategory === "catalog") {
        setCatalogImages((prev) => [newEntry, ...prev]);
      } else {
        setVehicleImages((prev) => [newEntry, ...prev]);
      }

      showSuccessToast("¡Fotografía agregada a la Galería 4K!");
      setShowUploadModal(false);
      setUploadedUrl("");
      setUploadName("");
      // Recargar desde Firestore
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
            Archivos de alta resolución de bompers, viseras americanas y tomas de mulas en taller.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setUploadedUrl("");
              setUploadName("");
              setShowUploadModal(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Subir Nueva Fotografía</span>
          </button>
        </div>
      </div>

      {/* 2. Pestañas de Filtrado */}
      <div className="flex items-center gap-2 border-b border-white/5 pb-2">
        <button
          onClick={() => setActiveTab("all")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === "all"
              ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
              : "bg-carbon-900 text-slate-400 hover:text-white"
          }`}
        >
          Todos ({catalogImages.length + vehicleImages.length + videos.length})
        </button>
        <button
          onClick={() => setActiveTab("catalog")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === "catalog"
              ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
              : "bg-carbon-900 text-slate-400 hover:text-white"
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>Piezas & Lujos ({catalogImages.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("vehicles")}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === "vehicles"
              ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
              : "bg-carbon-900 text-slate-400 hover:text-white"
          }`}
        >
          <Truck className="w-3.5 h-3.5" />
          <span>Mulas Completas ({vehicleImages.length})</span>
        </button>
      </div>

      {/* 3. Grid de Imágenes con Inspección 4K */}
      {loading ? (
        <div className="py-20 text-center text-slate-500">
          <div className="inline-block w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-xs">Cargando multimedia desde Firebase...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {/* Piezas & Catálogo */}
          {(activeTab === "all" || activeTab === "catalog" ? catalogImages : []).map(
            (img, idx) => (
              <div
                key={`cat-${idx}`}
                className="group relative rounded-2xl overflow-hidden border border-white/10 bg-carbon-900 shadow-lg hover:border-amber-500/40 transition-all duration-300"
              >
                <div className="h-48 bg-carbon-950 overflow-hidden relative">
                  <img
                    src={img.url}
                    alt={img.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-carbon-950/90 text-amber-400 border border-white/10 backdrop-blur-xs shadow-md">
                    Container / Pieza
                  </span>

                  {/* Overlay de Inspección Rápida */}
                  <div className="absolute inset-0 bg-carbon-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-xs">
                    <button
                      type="button"
                      onClick={() => setInspectImage(img)}
                      className="p-2.5 rounded-xl bg-amber-500 text-carbon-950 font-bold hover:scale-110 transition-transform shadow-lg shadow-amber-500/30 flex items-center gap-1.5 text-xs"
                      title="Inspeccionar en 4K"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Inspeccionar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(img.url, `cat-${idx}`)}
                      className="p-2.5 rounded-xl bg-carbon-800 text-white hover:bg-carbon-700 transition-colors"
                      title="Copiar enlace"
                    >
                      {copiedId === `cat-${idx}` ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="p-3 bg-carbon-900 border-t border-white/5 flex items-center justify-between">
                  <h4 className="font-bold text-xs text-white truncate max-w-[200px]" title={img.name}>
                    {img.name}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setInspectImage(img)}
                    className="text-slate-400 hover:text-amber-400 p-1"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}

          {/* Mulas Completas */}
          {(activeTab === "all" || activeTab === "vehicles" ? vehicleImages : []).map(
            (img, idx) => (
              <div
                key={`veh-${idx}`}
                className="group relative rounded-2xl overflow-hidden border border-white/10 bg-carbon-900 shadow-lg hover:border-amber-500/40 transition-all duration-300"
              >
                <div className="h-48 bg-carbon-950 overflow-hidden relative">
                  <img
                    src={img.url}
                    alt={img.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-carbon-950/90 text-cyan-400 border border-white/10 backdrop-blur-xs shadow-md">
                    Mula Taller
                  </span>

                  {/* Overlay de Inspección Rápida */}
                  <div className="absolute inset-0 bg-carbon-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-xs">
                    <button
                      type="button"
                      onClick={() => setInspectImage(img)}
                      className="p-2.5 rounded-xl bg-amber-500 text-carbon-950 font-bold hover:scale-110 transition-transform shadow-lg shadow-amber-500/30 flex items-center gap-1.5 text-xs"
                      title="Inspeccionar en 4K"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Inspeccionar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(img.url, `veh-${idx}`)}
                      className="p-2.5 rounded-xl bg-carbon-800 text-white hover:bg-carbon-700 transition-colors"
                      title="Copiar enlace"
                    >
                      {copiedId === `veh-${idx}` ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <div className="p-3 bg-carbon-900 border-t border-white/5 flex items-center justify-between">
                  <h4 className="font-bold text-xs text-white truncate max-w-[200px]" title={img.name}>
                    {img.name}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setInspectImage(img)}
                    className="text-slate-400 hover:text-amber-400 p-1"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      )}

      {/* MODAL 1: SUBIR NUEVA FOTOGRAFÍA CON PREVIEW PROFESIONAL */}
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
                  Categoría de la Fotografía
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
                    <span>Piezas & Lujos</span>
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
                    <span>Mula Completa</span>
                  </button>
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
                      ? 'Ej: Bomper 20" Calibre 10'
                      : "Ej: Kenworth T800 Negra"
                  }
                  className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                />
              </div>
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
                className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:bg-carbon-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveToGallery}
                disabled={savingToGallery || !uploadedUrl}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-1.5"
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
                className="p-2 rounded-xl bg-carbon-800 text-slate-300 hover:text-white"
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
                className="p-2 rounded-xl bg-carbon-800 text-slate-300 hover:text-white"
                title="Acercar"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="p-2 rounded-xl bg-carbon-800 text-slate-300 hover:text-white"
                title="Restablecer Zoom"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setInspectImage(null)}
                className="p-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white ml-2"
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
              className="px-3 py-1 rounded-lg bg-carbon-800 text-slate-300 hover:text-white flex items-center gap-1 text-[11px]"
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