import React, { useState } from 'react';
import { Sparkles, X, CheckCircle2, MessageCircle } from 'lucide-react';
import { createWorkshopQuote } from '@/services/workshopService';

export interface QuickQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyId: string;
  whatsappNumber?: string;
}

export const QuickQuoteModal: React.FC<QuickQuoteModalProps> = ({
  isOpen,
  onClose,
  companyId,
  whatsappNumber = '573104567890',
}) => {
  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [vehicleType, setVehicleType] = useState('Kenworth T800');
  const [plate, setPlate] = useState('');
  const [service, setService] = useState('Bomper de Acero Inoxidable (18-22 Pulgadas)');
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const cleanWaNumber = String(whatsappNumber).replace(/\D/g, '') || '573104567890';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !phone) return;
    setLoading(true);
    try {
      await createWorkshopQuote(companyId, {
        client_name: clientName,
        phone,
        city,
        vehicle_type: vehicleType,
        plate: plate.toUpperCase(),
        service,
        details,
        status: 'nueva',
      });
      setSubmitted(true);
    } catch (err) {
      console.error('Failed to submit quote:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg rounded-2xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <>
            <div className="flex items-center gap-2 mb-1 text-amber-400">
              <Sparkles className="w-5 h-5" />
              <h3 className="text-lg font-bold text-white tracking-tight">
                Cotizar Proyecto de Taller & Lujos
              </h3>
            </div>
            <p className="text-xs text-slate-400 mb-6">
              Déjanos los datos de tu camión y un maestro de obra se contactará contigo de inmediato.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Tu Nombre Completo *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Don Carlos Rodríguez"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ej: 310 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Ciudad / Origen
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Medellín"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Línea / Modelo
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: Kenworth T800"
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Placa (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="WTL-892"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value.toUpperCase())}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Trabajo Principal Requerido
                </label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="Bomper de Acero Inoxidable (18-22 Pulgadas)">
                    Bomper de Acero Inoxidable (18-22 Pulgadas)
                  </option>
                  <option value="Visera Americana Drop Visor & Cornetas">
                    Visera Americana Drop Visor & Cornetas Hadley
                  </option>
                  <option value="Rines Alcoa Forjados & Copas Spikes">
                    Rines Alcoa Forjados & Copas Spikes
                  </option>
                  <option value="Iluminación LED Completa (Watermelon & Galoneras)">
                    Iluminación LED Completa (Watermelon & Galoneras)
                  </option>
                  <option value="Pintura Tricapa & Pulido de Tanques Espejo">
                    Pintura Tricapa & Pulido de Tanques Espejo
                  </option>
                  <option value="Transformación Integral (Stage 3 Show Truck)">
                    Transformación Integral (Stage 3 Show Truck)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Detalles Adicionales
                </label>
                <textarea
                  rows={2}
                  placeholder="Cuéntanos si deseas cortes láser específicos, grabado de placas o fechas especiales..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 disabled:opacity-50 shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  {loading ? 'Enviando...' : 'Enviar Cotización'}
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="text-center py-6 space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="text-lg font-bold text-white">¡Cotización Recibida con Éxito!</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Hemos registrado los datos de tu camión <strong>{vehicleType}</strong>. Nuestro maestro de taller revisará el pedido y te contactará.
            </p>
            <div className="pt-4 flex justify-center gap-3">
              <a
                href={`https://wa.me/${cleanWaNumber}?text=Hola,%20acabo%20de%20solicitar%20una%20cotizaci%C3%B3n%20para%20${encodeURIComponent(
                  vehicleType
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Confirmar por WhatsApp</span>
              </a>
              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuickQuoteModal;
