import React, { useState, useEffect } from 'react';
import { X, Trash2, Wrench, Package } from 'lucide-react';
import type { WorkOrder, WorkOrderItem, WorkOrderStage, WorkshopPart } from '@/types/workshop';
import { WORKSHOP_STAGES } from '@/types/workshop';

export interface WorkOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<WorkOrder, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  initialData?: WorkOrder | null;
  availableParts: WorkshopPart[];
}

export const WorkOrderModal: React.FC<WorkOrderModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  availableParts,
}) => {
  const [cliente, setCliente] = useState('');
  const [telefono, setTelefono] = useState('');
  const [placa, setPlaca] = useState('');
  const [marca, setMarca] = useState('Kenworth');
  const [linea, setLinea] = useState('T800 Aerocab');
  const [color, setColor] = useState('Azul Medianoche & Cromo');
  const [descripcion, setDescripcion] = useState('');
  const [estado, setEstado] = useState<WorkOrderStage>('Ingreso');
  const [costoManoObra, setCostoManoObra] = useState<number>(1500000);
  const [fechaEstimada, setFechaEstimada] = useState('');
  const [beforeUrl, setBeforeUrl] = useState('/images/showroom/kenworth_before.jpg');
  const [afterUrl, setAfterUrl] = useState('/images/showroom/kenworth_after.jpg');
  const [items, setItems] = useState<WorkOrderItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setCliente(initialData.cliente || '');
      setTelefono(initialData.telefono || '');
      setPlaca(initialData.placa || '');
      setMarca(initialData.marca || 'Kenworth');
      setLinea(initialData.linea || '');
      setColor(initialData.color || '');
      setDescripcion(initialData.descripcion || '');
      setEstado(initialData.estado || 'Ingreso');
      setCostoManoObra(initialData.costo_mano_obra || 0);
      setFechaEstimada(initialData.fecha_estimada?.slice(0, 10) || '');
      setBeforeUrl(initialData.before_url || '/images/showroom/kenworth_before.jpg');
      setAfterUrl(initialData.after_url || '/images/showroom/kenworth_after.jpg');
      setItems(initialData.items || []);
    } else {
      setCliente('');
      setTelefono('');
      setPlaca('');
      setMarca('Kenworth');
      setLinea('T800 Aerocab');
      setColor('Azul & Cromo');
      setDescripcion('');
      setEstado('Ingreso');
      setCostoManoObra(1500000);
      setFechaEstimada('');
      setBeforeUrl('/images/showroom/kenworth_before.jpg');
      setAfterUrl('/images/showroom/kenworth_after.jpg');
      setItems([]);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleAddItem = (partId: string) => {
    const part = availableParts.find((p) => p.id === partId);
    if (!part) return;
    const exists = items.find((i) => i.productId === part.id);
    if (exists) {
      setItems(
        items.map((i) =>
          i.productId === part.id
            ? { ...i, cantidad: i.cantidad + 1, subtotal: (i.cantidad + 1) * i.precio_unitario }
            : i
        )
      );
    } else {
      setItems([
        ...items,
        {
          id: Date.now(),
          productId: part.id,
          nombre: part.nombre,
          sku: part.sku,
          cantidad: 1,
          precio_unitario: part.precio,
          subtotal: part.precio,
        },
      ]);
    }
  };

  const handleRemoveItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  const handleQuantityChange = (idx: number, qty: number) => {
    const count = Math.max(1, qty);
    setItems(
      items.map((it, i) =>
        i === idx ? { ...it, cantidad: count, subtotal: count * it.precio_unitario } : it
      )
    );
  };

  const costoRepuestos = items.reduce((sum, it) => sum + (it.subtotal || 0), 0);
  const costoTotal = Number(costoManoObra || 0) + costoRepuestos;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cliente || !placa) return;
    setLoading(true);
    try {
      await onSave({
        cliente,
        telefono,
        placa: placa.trim().toUpperCase(),
        marca,
        linea,
        color,
        descripcion,
        estado,
        costo_mano_obra: Number(costoManoObra || 0),
        costo_repuestos: costoRepuestos,
        costo_total: costoTotal,
        fecha_estimada: fechaEstimada || undefined,
        before_url: beforeUrl,
        after_url: afterUrl,
        items,
      });
      onClose();
    } catch (err) {
      console.error('Failed to save order:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-2xl my-8 rounded-2xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1 text-amber-400">
          <Wrench className="w-5 h-5" />
          <h3 className="text-lg font-bold text-white tracking-tight">
            {initialData ? 'Editar Orden de Trabajo' : 'Nueva Orden de Trabajo (Patio)'}
          </h3>
        </div>
        <p className="text-xs text-slate-400 mb-6">
          Registra el ingreso de la mula, mano de obra y descuento automático de repuestos del container.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Client & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Cliente / Propietario *
              </label>
              <input
                type="text"
                required
                placeholder="Don Carlos Rodríguez"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Teléfono / WhatsApp *
              </label>
              <input
                type="tel"
                required
                placeholder="573104567890"
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
          </div>

          {/* Vehicle Info */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Placa *
              </label>
              <input
                type="text"
                required
                placeholder="WTL-892"
                value={placa}
                onChange={(e) => setPlaca(e.target.value.toUpperCase())}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Marca
              </label>
              <select
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                <option value="Kenworth">Kenworth</option>
                <option value="Mack">Mack</option>
                <option value="Peterbilt">Peterbilt</option>
                <option value="Freightliner">Freightliner</option>
                <option value="International">International</option>
                <option value="Volvo">Volvo</option>
                <option value="Otra">Otra</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Línea / Modelo
              </label>
              <input
                type="text"
                placeholder="T800 Aerocab"
                value={linea}
                onChange={(e) => setLinea(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Color
              </label>
              <input
                type="text"
                placeholder="Azul & Cromo"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Kanban Stage & Labor Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Etapa en Patio
              </label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value as WorkOrderStage)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-bold text-amber-400 focus:outline-none focus:border-amber-500"
              >
                {WORKSHOP_STAGES.map((stg) => (
                  <option key={stg} value={stg}>
                    {stg}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Mano de Obra ($ COP)
              </label>
              <input
                type="number"
                min="0"
                step="50000"
                value={costoManoObra || ''}
                onChange={(e) => setCostoManoObra(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Fecha Estimada Entrega
              </label>
              <input
                type="date"
                value={fechaEstimada}
                onChange={(e) => setFechaEstimada(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Descripción del Trabajo a Realizar
            </label>
            <textarea
              rows={2}
              placeholder="Fabricación de bomper de 20 pulgadas con corte láser, visera gangsta y doble corneta..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Parts Allocation from Container */}
          <div className="pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                <span>Repuestos & Lujos del Container</span>
              </label>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleAddItem(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                defaultValue=""
              >
                <option value="" disabled>
                  + Agregar repuesto del inventario...
                </option>
                {availableParts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} ({p.stock} disp.) - ${p.precio.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            {items.length > 0 ? (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {items.map((it, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-white truncate">{it.nombre}</p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        ${it.precio_unitario.toLocaleString()} c/u
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        value={it.cantidad}
                        onChange={(e) => handleQuantityChange(idx, Number(e.target.value))}
                        className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-0.5 text-center font-mono text-white"
                      />
                      <span className="font-mono text-amber-400 font-bold min-w-[70px] text-right">
                        ${it.subtotal.toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="p-1 text-slate-500 hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 italic py-2">
                Sin repuestos asignados aún. Selecciona del desplegable para cargar al trabajo.
              </p>
            )}
          </div>

          {/* Cost Summary Box */}
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-400">Repuestos: </span>
              <strong className="font-mono text-white">${costoRepuestos.toLocaleString()}</strong>
              <span className="text-slate-400 ml-3">Mano de Obra: </span>
              <strong className="font-mono text-white">${Number(costoManoObra || 0).toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-amber-400 font-bold uppercase tracking-wider mr-2">Total Orden:</span>
              <span className="font-mono text-base font-black text-amber-400">
                ${costoTotal.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Submit buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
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
              className="px-6 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 disabled:opacity-50 shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              {loading ? 'Guardando...' : initialData ? 'Actualizar Orden' : 'Crear Orden en Patio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorkOrderModal;
