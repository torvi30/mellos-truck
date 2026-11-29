import React, { useState, useEffect } from 'react';
import { X, Package, UploadCloud } from 'lucide-react';
import type { WorkshopPart } from '@/types/workshop';
import { WORKSHOP_CATEGORIES } from '@/types/workshop';
import { uploadToCloudinary } from '@/services/cloudinaryService';

export interface WorkshopPartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<WorkshopPart, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  initialData?: WorkshopPart | null;
}

export const WorkshopPartModal: React.FC<WorkshopPartModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [nombre, setNombre] = useState('');
  const [sku, setSku] = useState('');
  const [precio, setPrecio] = useState<number>(0);
  const [stock, setStock] = useState<number>(1);
  const [minStockAlert, setMinStockAlert] = useState<number>(2);
  const [categoria, setCategoria] = useState<string>('Acero Inoxidable');
  const [imagenUrl, setImagenUrl] = useState('/images/showroom/detail_bumper_chrome.jpg');
  const [descripcion, setDescripcion] = useState('');
  const [material, setMaterial] = useState('Acero Inox 304 Calibre 10');
  const [tiempoInstalacion, setTiempoInstalacion] = useState('2 a 3 Horas');
  const [garantia, setGarantia] = useState('Garantía total contra óxido');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setNombre(initialData.nombre || '');
      setSku(initialData.sku || '');
      setPrecio(initialData.precio || 0);
      setStock(initialData.stock || 0);
      setMinStockAlert(initialData.min_stock_alert || 2);
      setCategoria(initialData.categoria || 'Acero Inoxidable');
      setImagenUrl(initialData.imagen_url || '/images/showroom/detail_bumper_chrome.jpg');
      setDescripcion(initialData.descripcion || '');
      setMaterial(initialData.material || '');
      setTiempoInstalacion(initialData.tiempo_instalacion || '');
      setGarantia(initialData.garantia || '');
    } else {
      setNombre('');
      setSku('');
      setPrecio(0);
      setStock(1);
      setMinStockAlert(2);
      setCategoria('Acero Inoxidable');
      setImagenUrl('/images/showroom/detail_bumper_chrome.jpg');
      setDescripcion('');
      setMaterial('Acero Inox 304 Calibre 10');
      setTiempoInstalacion('2 a 3 Horas');
      setGarantia('Garantía de por vida en soldadura TIG');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setImagenUrl(url);
    } catch (err) {
      console.error('Upload failed:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || !sku) return;
    setLoading(true);
    try {
      await onSave({
        nombre,
        sku: sku.trim().toUpperCase(),
        precio: Number(precio || 0),
        stock: Number(stock || 0),
        min_stock_alert: Number(minStockAlert || 0),
        categoria,
        imagen_url: imagenUrl,
        descripcion,
        material,
        tiempo_instalacion: tiempoInstalacion,
        garantia,
      });
      onClose();
    } catch (err) {
      console.error('Failed to save part:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl my-8 rounded-2xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl text-slate-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1 text-amber-400">
          <Package className="w-5 h-5" />
          <h3 className="text-lg font-bold text-white tracking-tight">
            {initialData ? 'Editar Repuesto del Container' : 'Nuevo Repuesto / Lujo en Container'}
          </h3>
        </div>
        <p className="text-xs text-slate-400 mb-6">
          Control de stock físico en tienda container, alertas críticas y especificaciones técnicas.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Nombre del Repuesto *
              </label>
              <input
                type="text"
                required
                placeholder='Bomper de Acero Inox 20" Corte Láser'
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Código SKU *
              </label>
              <input
                type="text"
                required
                placeholder="BOMP-INOX-20"
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Categoría
              </label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              >
                {WORKSHOP_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Precio Venta ($)
              </label>
              <input
                type="number"
                min="0"
                step="10000"
                value={precio || ''}
                onChange={(e) => setPrecio(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Stock Actual
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Alerta Mínimo
              </label>
              <input
                type="number"
                min="1"
                value={minStockAlert}
                onChange={(e) => setMinStockAlert(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Material / Calibre
              </label>
              <input
                type="text"
                placeholder="Acero Inox 304 Calibre 10"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Tiempo Instalación
              </label>
              <input
                type="text"
                placeholder="2 a 3 Horas"
                value={tiempoInstalacion}
                onChange={(e) => setTiempoInstalacion(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Garantía
              </label>
              <input
                type="text"
                placeholder="De por vida contra óxido"
                value={garantia}
                onChange={(e) => setGarantia(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Descripción Detallada
            </label>
            <textarea
              rows={2}
              placeholder="Detalla especificaciones técnicas, compatibilidad con Kenworth, Mack, Peterbilt..."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Image URL & Upload */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Foto del Repuesto
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="text"
                placeholder="/images/showroom/..."
                value={imagenUrl}
                onChange={(e) => setImagenUrl(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
              />
              <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer border border-slate-700">
                <UploadCloud className="w-4 h-4 text-amber-400" />
                <span>{uploading ? 'Subiendo...' : 'Subir'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
          </div>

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
              disabled={loading || uploading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 disabled:opacity-50 shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              {loading ? 'Guardando...' : initialData ? 'Actualizar Repuesto' : 'Guardar en Container'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorkshopPartModal;
