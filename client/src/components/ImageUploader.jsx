import React, { useState, useRef, useEffect, useCallback } from "react";
import { storageService } from "../services/firebaseService.js";
import { uploadToCloudinary } from "../services/cloudinaryService.js";
import { showErrorToast, showSuccessToast } from "../utils/alerts";
import {
  UploadCloud,
  Image as ImageIcon,
  Link2,
  X,
  Check,
  Loader2,
  Eye,
  Maximize2,
  Sparkles,
  Truck,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Copy,
  Layers,
  ArrowRight,
} from "lucide-react";

export default function ImageUploader({
  label = "Fotografía",
  value = "",
  currentUrl = "",
  category = "catalog",
  onChange,
  onImageChange,
  aspectRatio = "16/9",
  showCardMockup = true,
  mockupTitle = "",
  mockupBadge = "EDICIÓN MELLOS TRUCK",
  mockupSubtitle = "Acero Inoxidable 304 & Modificación Pesada",
  className = "",
}) {
  const initialImg = value || currentUrl || "";
  const [preview, setPreview] = useState(initialImg);
  const [localBlobUrl, setLocalBlobUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState("file"); // "file" | "url"
  const [urlInput, setUrlInput] = useState("");
  const [urlValidating, setUrlValidating] = useState(false);
  const [previewMode, setPreviewMode] = useState("fitted"); // "fitted" | "mockup" | "banner"
  const [fileMeta, setFileMeta] = useState(null);
  const [showLightbox, setShowLightbox] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [copied, setCopied] = useState(false);

  const fileInputRef = useRef(null);
  const containerRef = useRef(null);

  // Notificar cambio al padre
  const notifyChange = (url) => {
    setPreview(url);
    if (onChange) onChange(url);
    if (onImageChange) onImageChange(url);
  };

  // Sincronizar con props externas
  useEffect(() => {
    const nextUrl = value || currentUrl || "";
    if (nextUrl !== preview && !localBlobUrl) {
      setPreview(nextUrl);
    }
  }, [value, currentUrl]);

  // Limpiar blobs temporales al desmontar
  useEffect(() => {
    return () => {
      if (localBlobUrl) {
        URL.revokeObjectURL(localBlobUrl);
      }
    };
  }, [localBlobUrl]);

  // Extraer dimensiones de una imagen cargada
  const extractDimensions = (src, initialMeta = {}) => {
    if (!src) return;
    const img = new window.Image();
    img.onload = () => {
      const ratio = (img.naturalWidth / img.naturalHeight).toFixed(2);
      let ratioLabel = "Libre";
      if (ratio >= 1.7 && ratio <= 1.85) ratioLabel = "16:9 Panorámica";
      else if (ratio >= 1.3 && ratio <= 1.4) ratioLabel = "4:3 Estándar";
      else if (ratio >= 0.95 && ratio <= 1.05) ratioLabel = "1:1 Cuadrada";
      else if (ratio > 2.0) ratioLabel = "21:9 Ultra-Wide";

      setFileMeta((prev) => ({
        ...(prev || {}),
        ...initialMeta,
        width: img.naturalWidth,
        height: img.naturalHeight,
        ratioLabel,
      }));
    };
    img.src = src;
  };

  // Procesar archivo seleccionado
  const processFile = async (file) => {
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
    if (!validTypes.includes(file.type)) {
      showErrorToast("Formato no compatible. Usa JPG, PNG o WEBP.");
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      showErrorToast("La imagen supera el límite de 15MB.");
      return;
    }

    // 1. Crear preview LOCAL instantáneo sin esperar a la red
    if (localBlobUrl) {
      URL.revokeObjectURL(localBlobUrl);
    }
    const blobUrl = URL.createObjectURL(file);
    setLocalBlobUrl(blobUrl);
    setPreview(blobUrl);

    // Meta inmediata del archivo
    const meta = {
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
      type: file.type.split("/")[1]?.toUpperCase() || "IMG",
    };
    extractDimensions(blobUrl, meta);

    // 2. Subida asíncrona a Cloudinary (o fallback a Firebase Storage)
    setUploading(true);
    setProgress(5);

    const hasCloudinary = Boolean(
      import.meta.env.VITE_CLOUDINARY_CLOUD_NAME &&
      import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
    );

    try {
      if (hasCloudinary) {
        const cRes = await uploadToCloudinary(file, {
          folder: `mellos-truck/${category}`,
          tags: `mellos_truck,${category}`,
          onProgress: (pct) => setProgress(Math.max(10, pct)),
        });
        if (cRes && cRes.secure_url) {
          notifyChange(cRes.secure_url);
          showSuccessToast("¡Imagen optimizada y guardada en Cloudinary CDN!");
          return;
        }
      }

      // Fallback a Firebase Storage
      const res = await storageService.uploadFile(file, category, (pct) => {
        setProgress(Math.max(10, Math.round(pct)));
      });
      if (res && res.url) {
        notifyChange(res.url);
        showSuccessToast("¡Fotografía procesada y guardada en Storage!");
      }
    } catch (err) {
      console.warn("Upload error:", err);
      showErrorToast(
        err?.message || "No se completó la subida remota, pero se mantiene la vista previa local."
      );
    } finally {
      setUploading(false);
    }
  };

  // Drag & Drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Soporte de pegado desde el portapapeles (Ctrl+V)
  const handlePaste = useCallback((e) => {
    if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length > 0) {
      const pastedFile = e.clipboardData.files[0];
      if (pastedFile.type.startsWith("image/")) {
        e.preventDefault();
        processFile(pastedFile);
        showSuccessToast("Imagen pegada desde el portapapeles.");
      }
    }
  }, []);

  // Aplicar URL manual
  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    setUrlValidating(true);
    const testImg = new window.Image();
    testImg.onload = () => {
      setUrlValidating(false);
      notifyChange(trimmed);
      extractDimensions(trimmed, {
        name: trimmed.split("/").pop()?.slice(0, 24) || "Enlace Web",
        size: "URL Externa",
        type: "WEB",
      });
      setUrlInput("");
      showSuccessToast("URL de imagen verificada y aplicada.");
    };
    testImg.onerror = () => {
      setUrlValidating(false);
      showErrorToast("La URL no contiene una imagen accesible.");
    };
    testImg.src = trimmed;
  };

  const handleCopyUrl = () => {
    if (!preview) return;
    navigator.clipboard.writeText(preview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showSuccessToast("Enlace de imagen copiado al portapapeles.");
  };

  const handleClearImage = (e) => {
    e?.stopPropagation();
    if (localBlobUrl) {
      URL.revokeObjectURL(localBlobUrl);
      setLocalBlobUrl(null);
    }
    setPreview("");
    setFileMeta(null);
    setProgress(0);
    notifyChange("");
  };

  return (
    <div
      ref={containerRef}
      onPaste={handlePaste}
      tabIndex={0}
      className={`space-y-2.5 focus:outline-none ${className}`}
    >
      {/* 1. Barra de Encabezado y Selector de Modo */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
            {label}
          </span>
          {fileMeta?.width && (
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-carbon-800 text-amber-400 border border-amber-500/20">
              {fileMeta.width}×{fileMeta.height} px • {fileMeta.ratioLabel}
            </span>
          )}
        </div>

        {/* Toggle Archivo / URL */}
        <div className="flex items-center gap-1 bg-carbon-900/90 p-0.5 rounded-lg border border-white/10 shadow-inner">
          <button
            type="button"
            onClick={() => setMode("file")}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all flex items-center gap-1 ${
              mode === "file"
                ? "bg-amber-500 text-carbon-950 shadow-sm shadow-amber-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <UploadCloud className="w-3 h-3" />
            <span>Subir Archivo</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`px-2.5 py-1 rounded text-[11px] font-bold transition-all flex items-center gap-1 ${
              mode === "url"
                ? "bg-amber-500 text-carbon-950 shadow-sm shadow-amber-500/20"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Link2 className="w-3 h-3" />
            <span>Pegar URL</span>
          </button>
        </div>
      </div>

      {/* 2. Selector de Previsualización "Cómo va a quedar" (Solo si hay imagen cargada) */}
      {preview && (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-carbon-900/80 border border-white/5 text-[11px]">
          <div className="flex items-center gap-1 text-slate-400">
            <Eye className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-semibold text-slate-300">Vista Previa:</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPreviewMode("fitted")}
              className={`px-2 py-0.5 rounded-md font-bold transition-all ${
                previewMode === "fitted"
                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Ajuste Fino
            </button>

            {showCardMockup && (
              <button
                type="button"
                onClick={() => setPreviewMode("mockup")}
                className={`px-2 py-0.5 rounded-md font-bold transition-all flex items-center gap-1 ${
                  previewMode === "mockup"
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Tarjeta Showroom</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPreviewMode("banner")}
              className={`px-2 py-0.5 rounded-md font-bold transition-all ${
                previewMode === "banner"
                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Panorámica 16:9
            </button>
          </div>
        </div>
      )}

      {/* 3. Área Principal: Zona de Arrastre o Modo URL */}
      {mode === "file" ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative rounded-2xl border-2 transition-all overflow-hidden ${
            isDragging
              ? "border-amber-500 bg-amber-500/15 shadow-glow-amber scale-[1.01]"
              : preview
              ? "border-white/15 bg-carbon-900/90"
              : "border-dashed border-white/20 bg-carbon-900/50 hover:border-amber-500/40 hover:bg-carbon-900/80"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                processFile(e.target.files[0]);
              }
            }}
          />

          {/* Estado SIN imagen: Caja Dropzone Profesional */}
          {!preview && !uploading && (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="py-10 px-4 text-center cursor-pointer flex flex-col items-center justify-center space-y-3 group"
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:bg-amber-500/20 group-hover:border-amber-500/40 transition-all duration-300 shadow-inner">
                <UploadCloud className="w-7 h-7" />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-200">
                  Arrastra tu fotografía aquí o{" "}
                  <span className="text-amber-400 underline underline-offset-4 decoration-amber-500/50">
                    selecciona un archivo
                  </span>
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Formatos de alta calidad: JPG, PNG, WEBP (hasta 15MB)
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-400 font-mono">
                <span className="px-2 py-0.5 rounded bg-carbon-800 border border-white/5">
                  Pegar con Ctrl+V
                </span>
                <span>•</span>
                <span className="px-2 py-0.5 rounded bg-carbon-800 border border-white/5">
                  Inspección 4K
                </span>
              </div>
            </div>
          )}

          {/* Estado CON imagen: Visualizador Profesional Interactivo */}
          {preview && (
            <div className="relative group">
              {/* VISTA 1: AJUSTE FINO (Cuadrícula técnica y medidas) */}
              {previewMode === "fitted" && (
                <div className="relative min-h-[200px] max-h-[340px] flex items-center justify-center p-4 bg-[radial-gradient(#1e2432_1px,transparent_1px)] [background-size:16px_16px] bg-carbon-950 overflow-hidden">
                  <img
                    src={preview}
                    alt={label}
                    className="max-h-[300px] w-auto max-w-full rounded-xl object-contain shadow-2xl border border-white/10"
                    onError={(e) => {
                      e.target.src = "/images/showroom/detail_bumper_chrome.jpg";
                    }}
                  />

                  {/* Guías técnicas decorativas */}
                  <div className="absolute top-2 left-2 pointer-events-none text-[9px] font-mono text-slate-400 uppercase tracking-widest bg-carbon-900/90 px-2 py-0.5 rounded border border-white/10">
                    [FRAME REAL: {fileMeta?.width ? `${fileMeta.width}×${fileMeta.height}PX` : "VISTA COMPLETA"}]
                  </div>
                </div>
              )}

              {/* VISTA 2: MOCKUP TARJETA SHOWROOM (Simula cómo lucirá para los clientes) */}
              {previewMode === "mockup" && (
                <div className="p-4 bg-carbon-950 flex items-center justify-center">
                  <div className="w-full max-w-md rounded-2xl overflow-hidden border border-amber-500/30 bg-carbon-900 shadow-2xl shadow-black/80 relative">
                    {/* Header simulado de tarjeta */}
                    <div className="px-3.5 py-2 bg-gradient-to-r from-carbon-950 to-carbon-900 border-b border-white/10 flex items-center justify-between text-[10px]">
                      <div className="flex items-center gap-1.5 font-black text-amber-400 tracking-wider">
                        <Truck className="w-3.5 h-3.5 text-amber-500" />
                        <span>MELLOS TRUCK</span>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold border border-amber-500/20">
                        {mockupBadge}
                      </span>
                    </div>

                    {/* Foto con gradientes cinematográficos */}
                    <div className="relative aspect-video w-full overflow-hidden">
                      <img
                        src={preview}
                        alt="Simulación Showroom"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-carbon-950/30 to-transparent"></div>

                      {/* Texto sobre la imagen estilo Showroom */}
                      <div className="absolute bottom-3 left-3 right-3 text-left">
                        <p className="text-xs font-black text-white uppercase tracking-wide drop-shadow-md">
                          {mockupTitle || label || "Transformación de Alto Nivel"}
                        </p>
                        <p className="text-[10px] text-amber-400/90 font-medium line-clamp-1">
                          {mockupSubtitle}
                        </p>
                      </div>
                    </div>

                    <div className="px-3 py-1.5 bg-carbon-950/90 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400">
                      <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                        <Check className="w-3 h-3" />
                        Simulación de acabado impecable
                      </span>
                      <span className="text-[9px] text-slate-400">Mellos Showroom Pro</span>
                    </div>
                  </div>
                </div>
              )}

              {/* VISTA 3: PANORÁMICA 16:9 */}
              {previewMode === "banner" && (
                <div className="relative aspect-video w-full bg-carbon-950 overflow-hidden flex items-center justify-center">
                  <img
                    src={preview}
                    alt="Banner Panorámico"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 text-[9px] font-mono px-2 py-0.5 rounded bg-black/70 text-amber-400 border border-white/10">
                    Formato Panorámico 16:9
                  </div>
                </div>
              )}

              {/* Barra inferior de metadatos de la imagen */}
              <div className="px-3.5 py-2 bg-carbon-950/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-2 text-slate-400">
                  {fileMeta ? (
                    <>
                      <span className="font-mono text-slate-200 font-bold">{fileMeta.size}</span>
                      <span>•</span>
                      <span className="px-1.5 py-0.5 rounded bg-carbon-800 text-slate-300 font-mono text-[10px]">
                        {fileMeta.type}
                      </span>
                      {fileMeta.width && (
                        <>
                          <span>•</span>
                          <span className="text-slate-400">{fileMeta.width} × {fileMeta.height} px</span>
                        </>
                      )}
                    </>
                  ) : (
                    <span className="text-slate-400">Fotografía lista para publicación</span>
                  )}
                </div>

                {/* Acciones Rápidas */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowLightbox(true)}
                    className="p-1.5 rounded-lg bg-carbon-800 text-slate-300 hover:text-white hover:bg-carbon-700 transition-colors"
                    title="Inspeccionar en pantalla completa (Zoom 4K)"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="p-1.5 rounded-lg bg-carbon-800 text-slate-300 hover:text-white hover:bg-carbon-700 transition-colors"
                    title="Copiar enlace de la imagen"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-carbon-800 text-amber-400 hover:bg-carbon-700 text-[10px] font-bold border border-amber-500/20 transition-all"
                  >
                    Cambiar
                  </button>
                  <button
                    type="button"
                    onClick={handleClearImage}
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
                    title="Quitar fotografía"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Barra de Progreso de Carga Cinemática */}
          {uploading && (
            <div className="absolute inset-0 bg-carbon-950/85 backdrop-blur-xs flex flex-col items-center justify-center p-6 space-y-3 z-20">
              <div className="relative">
                <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-amber-400">
                  {progress}%
                </span>
              </div>
              <div className="text-center space-y-1">
                <p className="text-xs font-bold text-white tracking-wide">
                  Optimizando y subiendo a Firebase Storage...
                </p>
                <p className="text-[10px] text-slate-400">
                  Almacenamiento en la nube de alta disponibilidad
                </p>
              </div>
              {/* Barra de progreso con gradiente */}
              <div className="w-48 max-w-full h-1.5 rounded-full bg-carbon-800 overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-400 transition-all duration-300 shadow-glow-amber"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Modo Pegar URL */
        <div className="space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Link2 className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleApplyUrl();
                  }
                }}
                placeholder="https://... o /images/showroom/..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 shadow-inner"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyUrl}
              disabled={urlValidating || !urlInput.trim()}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 text-carbon-950 hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-1.5 shadow-md shadow-amber-500/20"
            >
              {urlValidating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ArrowRight className="w-3.5 h-3.5" />
              )}
              <span>Verificar</span>
            </button>
          </div>

          {/* Si ya hay una imagen cargada, mostrar botón para regresar o ver */}
          {preview && (
            <div className="flex items-center justify-between p-2 rounded-xl bg-carbon-900/60 border border-white/5 text-xs">
              <span className="text-slate-400 truncate max-w-[240px] text-[11px]">
                URL actual: <span className="text-slate-200">{preview}</span>
              </span>
              <button
                type="button"
                onClick={handleClearImage}
                className="text-red-400 hover:text-red-300 font-bold text-[11px]"
              >
                Remover
              </button>
            </div>
          )}
        </div>
      )}

      {/* 4. MODAL LIGHTBOX DE INSPECCIÓN EN PANTALLA COMPLETA (ZOOM 4K) */}
      {showLightbox && preview && (
        <div
          className="fixed inset-0 z-[9999] bg-carbon-950/95 backdrop-blur-md flex flex-col animate-fade-in"
          onClick={() => setShowLightbox(false)}
        >
          {/* Barra superior de herramientas */}
          <div
            className="p-4 flex items-center justify-between border-b border-white/10 bg-carbon-900/80"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Truck className="w-4 h-4" />
                Mellos Truck • Inspección de Detalle
              </span>
              {fileMeta?.width && (
                <span className="px-2 py-0.5 rounded bg-carbon-800 text-slate-300 font-mono text-xs border border-white/10">
                  {fileMeta.width} × {fileMeta.height} px ({fileMeta.ratioLabel})
                </span>
              )}
            </div>

            {/* Controles de Zoom */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(1, z - 0.5))}
                className="p-2 rounded-xl bg-carbon-800 text-slate-300 hover:text-white hover:bg-carbon-700"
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
                className="p-2 rounded-xl bg-carbon-800 text-slate-300 hover:text-white hover:bg-carbon-700"
                title="Acercar"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel(1)}
                className="p-2 rounded-xl bg-carbon-800 text-slate-300 hover:text-white hover:bg-carbon-700"
                title="Restablecer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowLightbox(false)}
                className="p-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white ml-2"
                title="Cerrar (Esc)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Lienzo del Lightbox */}
          <div
            className="flex-1 overflow-auto flex items-center justify-center p-6 cursor-zoom-out"
            onClick={() => setShowLightbox(false)}
          >
            <img
              src={preview}
              alt="Vista detallada"
              style={{
                transform: `scale(${zoomLevel})`,
                transition: "transform 0.2s ease-out",
              }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-xl shadow-2xl border border-white/15 cursor-default select-none"
            />
          </div>

          {/* Footer informativo */}
          <div
            className="px-6 py-3 border-t border-white/10 bg-carbon-900/80 text-center text-xs text-slate-400 flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <span>Haz clic fuera de la imagen o presiona Cerrar para volver.</span>
            <span className="font-mono text-amber-400/80">Acabado 4K • Calidad Mellos Truck</span>
          </div>
        </div>
      )}
    </div>
  );
}
