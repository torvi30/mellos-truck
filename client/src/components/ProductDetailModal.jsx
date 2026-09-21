import React, { useState } from "react";
import {
  X,
  ShoppingCart,
  Phone,
  MessageCircle,
  Wrench,
  CheckCircle2,
  Shield,
  Clock,
  Sparkles,
  Truck,
  Plus,
  Minus,
  Layers,
  ArrowRight,
  Zap,
} from "lucide-react";
import { showSuccessToast } from "../utils/alerts";

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onOpenQuote,
  whatsappNumber = "573104567890",
  relatedProducts = [],
  onSelectProduct,
}) {
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  if (!product) return null;

  const handleQtyChange = (delta) => {
    setQuantity((prev) => Math.max(1, Math.min(prev + delta, product.stock || 99)));
  };

  const handleAddAndClose = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart(product);
    }
    onClose();
  };

  const cleanWaNumber = whatsappNumber ? whatsappNumber.replace(/\D/g, "") : "573104567890";
  const waMessage = encodeURIComponent(
    `¡Hola *Mellos Truck*! 🚛✨ Me interesa la pieza *${product.nombre}* (SKU: ${product.sku || "N/A"}) que vi en la Tienda Container por valor de *$${Number(product.precio || 0).toLocaleString()} COP*. ¿Tienen disponibilidad para despacho o instalación en mi mula?`
  );
  const waUrl = `https://wa.me/${cleanWaNumber}?text=${waMessage}`;

  const otherProducts = relatedProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in"
      onClick={onClose}
    >
      <div
        className="rounded-3xl max-w-4xl w-full bg-carbon-900 border border-white/20 shadow-2xl overflow-hidden my-6 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header con Badge de Tienda Container & Botón Cerrar */}
        <div className="p-4 sm:p-5 bg-carbon-950 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 font-black text-xs">
              MT
            </div>
            <div>
              <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block">
                Ficha Técnica de Accesorio • Tienda Container
              </span>
              <span className="text-xs font-mono text-slate-400">
                SKU: <strong className="text-white">{product.sku || "PROD-MT"}</strong>
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-carbon-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Cuerpo del Producto (Dos Columnas en Escritorio) */}
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
          {/* Columna Izquierda: Imagen Ampliada con Zoom e Insignias */}
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden h-72 sm:h-80 bg-carbon-950 border border-white/10 group">
              <img
                src={product.imagen_url || "/images/showroom/detail_bumper_chrome.jpg"}
                alt={product.nombre}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/80 via-transparent to-transparent pointer-events-none"></div>

              {/* Insignia de Categoría */}
              <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-lg bg-carbon-950/90 backdrop-blur-md text-[10px] font-black uppercase tracking-wider text-amber-400 border border-white/15 shadow-lg">
                  {product.categoria || "Lujo Exclusivo"}
                </span>

                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 backdrop-blur-md text-[10px] font-bold text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {product.stock ? `${product.stock} Disponibles` : "En Stock"}
                </span>
              </div>

              {/* Sello de Calidad Inferior */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-slate-300 bg-carbon-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  Acero Calidad 304 Grado Espejo
                </span>
                <span className="font-mono text-amber-400 font-bold">100% Inox</span>
              </div>
            </div>

            {/* Aviso de Instalación en Patio */}
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <p className="text-white font-bold">Instalación en Patio Mellos Truck</p>
                <p className="text-slate-400 text-[11px]">
                  {product.tiempo_instalacion || "Tiempo de montaje: 2 a 4 horas en patio."}
                </p>
              </div>
            </div>
          </div>

          {/* Columna Derecha: Especificaciones, Compatibilidad y Acciones */}
          <div className="space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              {/* Título y Precio */}
              <div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
                  {product.nombre}
                </h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
                    ${Number(product.precio || 0).toLocaleString()}
                  </span>
                  <span className="text-xs text-slate-400 uppercase font-semibold">
                    COP • Precio Taller
                  </span>
                </div>
              </div>

              {/* Descripción Detallada */}
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-carbon-950/60 p-3 rounded-xl border border-white/5">
                {product.descripcion ||
                  "Accesorio fabricado bajo los más estrictos estándares de la cultura del transporte pesado en Colombia. Corte láser de precisión, soldaduras invisibles TIG y pulido tipo espejo para máxima durabilidad en carretera."}
              </p>

              {/* Ficha Técnica Rápida */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-carbon-950 border border-white/5">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Material</span>
                  <span className="font-bold text-white text-[11px] truncate block">
                    {product.material || "Acero Inoxidable 304"}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-carbon-950 border border-white/5">
                  <span className="text-[10px] text-slate-500 uppercase font-bold block">Garantía</span>
                  <span className="font-bold text-emerald-400 text-[11px] truncate block">
                    {product.garantia || "Garantía de por vida en soldadura"}
                  </span>
                </div>
              </div>

              {/* Compatibilidad de Mulas */}
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
                  <Truck className="w-3 h-3 text-amber-400" />
                  Compatibilidad Comprobada en Patio:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(product.compatibilidad || [
                    "Kenworth T800",
                    "Kenworth W900",
                    "Freightliner Cascadia",
                    "Universal Pesados",
                  ]).map((comp, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-carbon-800 text-slate-200 border border-white/10 font-medium"
                    >
                      {comp}
                    </span>
                  ))}
                </div>
              </div>

              {/* Lo que incluye tu pedido */}
              {Array.isArray(product.incluye) && product.incluye.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    El kit incluye para tu mula:
                  </span>
                  <ul className="space-y-1 text-[11px] text-slate-300">
                    {product.incluye.map((inc, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <span className="w-1 h-1 rounded-full bg-amber-400"></span>
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Controles de Compra y Cotización */}
            <div className="space-y-3 pt-4 border-t border-white/10">
              {/* Selector de Cantidad y Botón de Carrito */}
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-carbon-950 rounded-xl border border-white/10 p-1">
                  <button
                    type="button"
                    onClick={() => handleQtyChange(-1)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center font-mono font-bold text-white text-xs">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQtyChange(1)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAddAndClose}
                  className="flex-1 py-2.5 px-4 rounded-xl font-black text-xs bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Añadir a Cotización (x{quantity})</span>
                </button>
              </div>

              {/* Botones Secundarios: WhatsApp Directo & Cotizar Taller */}
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2 px-3 rounded-xl text-xs font-bold bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-carbon-950 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>WhatsApp Asesor</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenQuote(product.nombre);
                  }}
                  className="py-2 px-3 rounded-xl text-xs font-bold bg-carbon-800 border border-white/10 text-slate-200 hover:text-white hover:border-amber-500/40 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Cotizar Instalación</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Footer con Piezas Complementarias ("Combínalo con") */}
        {otherProducts.length > 0 && (
          <div className="p-4 bg-carbon-950 border-t border-white/10">
            <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest block mb-2.5">
              Transportadores que instalan esta pieza también agregan:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {otherProducts.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => {
                    if (onSelectProduct) onSelectProduct(rel);
                  }}
                  className="p-2 rounded-xl bg-carbon-900 border border-white/5 hover:border-amber-500/30 transition-all flex items-center gap-2.5 cursor-pointer group"
                >
                  <img
                    src={rel.imagen_url || "/images/showroom/detail_bumper_chrome.jpg"}
                    alt={rel.nombre}
                    className="w-10 h-10 rounded-lg object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="truncate flex-1">
                    <p className="text-[11px] font-bold text-white truncate group-hover:text-amber-400 transition-colors">
                      {rel.nombre}
                    </p>
                    <span className="text-[10px] font-mono text-amber-400 font-black">
                      ${Number(rel.precio || 0).toLocaleString()} COP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
