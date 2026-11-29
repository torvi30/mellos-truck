import React, { useState } from 'react';
import {
  X,
  MessageCircle,
  Wrench,
  CheckCircle2,
  Shield,
  Clock,
  Sparkles,
  Truck,
  Plus,
  Minus,
} from 'lucide-react';
import type { WorkshopPart } from '@/types/workshop';

interface ProductDetailModalProps {
  part: WorkshopPart | null;
  onClose: () => void;
  whatsappNumber?: string;
  relatedParts?: WorkshopPart[];
  onSelectPart?: (part: WorkshopPart) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  part,
  onClose,
  whatsappNumber = '573104567890',
  relatedParts = [],
  onSelectPart,
}) => {
  const [quantity, setQuantity] = useState(1);

  if (!part) return null;

  const handleQtyChange = (delta: number) => {
    setQuantity((prev) => Math.max(1, Math.min(prev + delta, part.stock || 99)));
  };

  const cleanWaNumber = whatsappNumber ? whatsappNumber.replace(/\D/g, '') : '573104567890';
  const waMessage = encodeURIComponent(
    `¡Hola! 🚛✨ Me interesa la pieza *${part.nombre}* (SKU: ${part.sku || 'N/A'}) que vi en la Tienda Container por valor de *$${Number(
      part.precio || 0
    ).toLocaleString()} COP* (Cantidad: ${quantity}). ¿Tienen disponibilidad para despacho o instalación en mi mula?`
  );
  const waUrl = `https://wa.me/${cleanWaNumber}?text=${waMessage}`;

  const otherParts = relatedParts.filter((p) => p.id !== part.id).slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="rounded-3xl max-w-4xl w-full bg-carbon-900 border border-white/20 shadow-2xl overflow-hidden my-6 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 1. Header with Badge & Close Button */}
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
                SKU: <strong className="text-white">{part.sku || 'REP-MT'}</strong>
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

        {/* 2. Body (Two Columns on Desktop) */}
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[75vh] overflow-y-auto">
          {/* Left: Image with Zoom & Badges */}
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden h-72 sm:h-80 bg-carbon-950 border border-white/10 group">
              <img
                src={part.imagen_url || '/images/showroom/detail_bumper_chrome.jpg'}
                alt={part.nombre}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-carbon-950/80 via-transparent to-transparent pointer-events-none" />

              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-black/60 backdrop-blur-md text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>{part.categoria || 'Acero Inox 304'}</span>
                </span>
                {part.stock > 0 ? (
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 backdrop-blur-md text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Disponible ({part.stock} unid)</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-rose-500/20 backdrop-blur-md text-rose-400 border border-rose-500/30">
                    Bajo Pedido
                  </span>
                )}
              </div>

              {part.ubicacion_contenedor && (
                <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg text-[10px] font-mono bg-black/75 text-slate-300 border border-white/10">
                  Ubicación: <strong className="text-amber-400">{part.ubicacion_contenedor}</strong>
                </div>
              )}
            </div>

            {/* Quality Badges */}
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-xl bg-carbon-950 border border-white/5 flex flex-col items-center text-center">
                <Shield className="w-4 h-4 text-amber-500 mb-1" />
                <span className="text-[10px] font-bold text-white uppercase">Garantía</span>
                <span className="text-[9px] text-slate-400">12 Meses Taller</span>
              </div>
              <div className="p-2.5 rounded-xl bg-carbon-950 border border-white/5 flex flex-col items-center text-center">
                <Wrench className="w-4 h-4 text-sky-400 mb-1" />
                <span className="text-[10px] font-bold text-white uppercase">Instalación</span>
                <span className="text-[9px] text-slate-400">Disponible en Patio</span>
              </div>
              <div className="p-2.5 rounded-xl bg-carbon-950 border border-white/5 flex flex-col items-center text-center">
                <Clock className="w-4 h-4 text-emerald-400 mb-1" />
                <span className="text-[10px] font-bold text-white uppercase">Despacho</span>
                <span className="text-[9px] text-slate-400">Inmediato Nacional</span>
              </div>
            </div>
          </div>

          {/* Right: Technical Details & Purchase Actions */}
          <div className="flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-widest block mb-1">
                  {part.categoria || 'Accesorio & Lujo'}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                  {part.nombre}
                </h2>
              </div>

              {/* Price Banner */}
              <div className="p-4 rounded-2xl bg-carbon-950 border border-amber-500/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">
                    Precio Tienda Container
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
                      ${Number(part.precio || 0).toLocaleString()}
                    </span>
                    <span className="text-xs font-mono text-slate-400">COP</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Subtotal</span>
                  <span className="text-sm font-black text-white font-mono">
                    ${Number((part.precio || 0) * quantity).toLocaleString()} COP
                  </span>
                </div>
              </div>

              {/* Description */}
              {part.descripcion && (
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Descripción Técnica
                  </span>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-carbon-950/60 p-3 rounded-xl border border-white/5">
                    {part.descripcion}
                  </p>
                </div>
              )}

              {/* Quantity Selector */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-carbon-950 border border-white/10">
                <span className="text-xs font-bold text-slate-300">Cantidad:</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleQtyChange(-1)}
                    disabled={quantity <= 1}
                    className="w-8 h-8 rounded-lg bg-carbon-800 hover:bg-carbon-700 disabled:opacity-40 text-white font-bold flex items-center justify-center transition cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sm font-black text-white font-mono w-6 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => handleQtyChange(1)}
                    disabled={quantity >= (part.stock || 99)}
                    className="w-8 h-8 rounded-lg bg-carbon-800 hover:bg-carbon-700 disabled:opacity-40 text-white font-bold flex items-center justify-center transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2 pt-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:brightness-110 text-white font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 transition cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Pedir / Cotizar por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* 3. Footer: Related Accessories */}
        {otherParts.length > 0 && (
          <div className="p-4 sm:p-5 bg-carbon-950 border-t border-white/10">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2.5">
              Otros Accesorios Relacionados
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {otherParts.map((rel) => (
                <div
                  key={rel.id}
                  onClick={() => onSelectPart?.(rel)}
                  className="p-2.5 rounded-xl bg-carbon-900 border border-white/5 hover:border-amber-500/40 flex items-center gap-2.5 cursor-pointer transition group"
                >
                  <img
                    src={rel.imagen_url || '/images/showroom/detail_bumper_chrome.jpg'}
                    alt={rel.nombre}
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white truncate group-hover:text-amber-400 transition">
                      {rel.nombre}
                    </p>
                    <p className="text-[10px] font-mono text-amber-400">
                      ${Number(rel.precio || 0).toLocaleString()} COP
                    </p>
                  </div>
                  <Truck className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 transition shrink-0" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
