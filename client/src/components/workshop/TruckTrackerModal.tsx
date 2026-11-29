import React, { useState } from 'react';
import {
  Search,
  Truck,
  Clock,
  AlertCircle,
  X,
  MessageCircle,
} from 'lucide-react';
import { fetchWorkOrderByPlateOrSlug } from '@/services/workshopService';
import type { WorkOrder, WorkOrderStage } from '@/types/workshop';
import { WORKSHOP_STAGES } from '@/types/workshop';

export interface TruckTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string;
  whatsappNumber?: string;
}

export const TruckTrackerModal: React.FC<TruckTrackerModalProps> = ({
  isOpen,
  onClose,
  companyId,
  whatsappNumber = '573104567890',
}) => {
  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<WorkOrder | null>(null);
  const [searched, setSearched] = useState(false);

  if (!isOpen) return null;

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryText.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await fetchWorkOrderByPlateOrSlug(companyId, queryText);
      setOrder(res);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  const cleanWaNumber = String(whatsappNumber).replace(/\D/g, '') || '573104567890';

  const getStageIndex = (stage: WorkOrderStage) => {
    return WORKSHOP_STAGES.indexOf(stage);
  };

  const currentStageIndex = order ? getStageIndex(order.estado) : -1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-xl rounded-2xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-1 text-amber-400">
          <Truck className="w-5 h-5" />
          <h3 className="text-lg font-bold text-white tracking-tight">
            Rastreador de Mulas en Patio
          </h3>
        </div>
        <p className="text-xs text-slate-400 mb-6">
          Consulta en tiempo real la etapa de fabricación, pintura y alistamiento de tu vehículo.
        </p>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Ej: WTL-892 o SZZ-514"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value.toUpperCase())}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-sm font-mono tracking-wider font-bold text-white focus:outline-none focus:border-amber-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading || !queryText.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 disabled:opacity-50 cursor-pointer shadow-lg shadow-amber-500/20"
          >
            {loading ? 'Consultando...' : 'Rastrear'}
          </button>
        </form>

        {/* Search Results */}
        {order ? (
          <div className="space-y-6 pt-2 border-t border-slate-800">
            {/* Header info */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/70 border border-slate-800">
              <div>
                <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                  Vehículo en Patio
                </span>
                <h4 className="text-base font-bold text-white">
                  {order.marca} {order.linea}
                </h4>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Placa: <strong className="text-amber-400">{order.placa}</strong> • {order.color}
                </p>
              </div>
              <div className="text-right">
                <span className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 text-xs font-bold uppercase tracking-wider">
                  {order.estado}
                </span>
                {order.fecha_estimada && (
                  <p className="text-[10px] text-slate-400 mt-1 flex items-center justify-end gap-1">
                    <Clock className="w-3 h-3 text-slate-500" />
                    Entrega estimada: {new Date(order.fecha_estimada).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            {/* Stepper Progress Bar */}
            <div className="space-y-2">
              <span className="text-[11px] uppercase font-bold text-slate-400 tracking-wider">
                Progreso de Transformación
              </span>
              <div className="grid grid-cols-5 gap-1.5">
                {WORKSHOP_STAGES.map((stg, idx) => {
                  const isDone = idx <= currentStageIndex;
                  const isCurrent = idx === currentStageIndex;
                  return (
                    <div key={stg} className="text-center">
                      <div
                        className={`h-2 rounded-full mb-1.5 transition-all ${
                          isDone
                            ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]'
                            : 'bg-slate-800'
                        }`}
                      />
                      <span
                        className={`text-[10px] font-bold block truncate ${
                          isCurrent
                            ? 'text-amber-400'
                            : isDone
                            ? 'text-slate-300'
                            : 'text-slate-600'
                        }`}
                      >
                        {stg}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800 text-xs text-slate-300">
              <strong className="text-slate-400 block mb-1">Descripción de la Orden:</strong>
              {order.descripcion}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <a
                href={`https://wa.me/${cleanWaNumber}?text=Hola,%20quisiera%20saber%20novedades%20de%20mi%20mula%20placa%20${order.placa}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Hablar con el Maestro de Taller</span>
              </a>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
              >
                Cerrar
              </button>
            </div>
          </div>
        ) : searched && !loading ? (
          <div className="text-center py-8 border-t border-slate-800">
            <AlertCircle className="w-8 h-8 text-amber-500/60 mx-auto mb-2" />
            <p className="text-sm font-bold text-white">No se encontró orden activa con la placa indicada</p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Verifica el número de placa o comunícate directamente con el taller para confirmar el ingreso.
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default TruckTrackerModal;
