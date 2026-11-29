import React, { useState } from 'react';
import {
  Package,
  Plus,
  Search,
  AlertTriangle,
  Trash2,
  Wrench,
  Download,
  DollarSign,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  useWorkshopParts,
  useCreateWorkshopPart,
  useUpdateWorkshopPart,
  useDeleteWorkshopPart,
} from '@/hooks/useWorkshop';
import { WorkshopPartModal } from '@/components/workshop/WorkshopPartModal';
import type { WorkshopPart } from '@/types/workshop';
import { WORKSHOP_CATEGORIES } from '@/types/workshop';

export const WorkshopInventoryView: React.FC = () => {
  const { user } = useAuth();
  const companyId = user?.companyId || '';

  const { data: parts = [] } = useWorkshopParts(companyId);
  const createPartMutation = useCreateWorkshopPart();
  const updatePartMutation = useUpdateWorkshopPart();
  const deletePartMutation = useDeleteWorkshopPart();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPart, setEditingPart] = useState<WorkshopPart | null>(null);

  const filteredParts = parts.filter((part) => {
    const matchesSearch =
      part.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      part.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (part.material && part.material.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory =
      selectedCategory === 'all' || part.categoria === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const lowStockCount = parts.filter(
    (p) => Number(p.stock) <= Number(p.min_stock_alert)
  ).length;

  const totalInventoryValue = parts.reduce(
    (acc, p) => acc + Number(p.precio || 0) * Number(p.stock || 0),
    0
  );

  const handleSavePart = async (data: any) => {
    if (editingPart) {
      await updatePartMutation.mutateAsync({
        companyId,
        id: editingPart.id,
        data,
      });
    } else {
      await createPartMutation.mutateAsync({
        companyId,
        data,
      });
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Deseas eliminar este repuesto del container?')) {
      await deletePartMutation.mutateAsync({ companyId, id });
    }
  };

  const handleExportCsv = () => {
    if (parts.length === 0) return;
    const headers = ['ID', 'Nombre', 'SKU', 'Categoria', 'Precio', 'Stock', 'MinStock', 'Material'];
    const rows = parts.map((p) => [
      p.id,
      `"${p.nombre.replace(/"/g, '""')}"`,
      p.sku,
      p.categoria,
      p.precio,
      p.stock,
      p.min_stock_alert,
      `"${p.material || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `inventario_container_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
            <Package className="w-4 h-4" />
            <span>Tienda Física en Container & Lujos</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Inventario Container</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Gestión de bompers de acero 304, rines Alcoa, viseras drop visor, cornetas Hadley y luces LED.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            disabled={parts.length === 0}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5 border border-slate-700 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>
          <button
            onClick={() => {
              setEditingPart(null);
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Repuesto</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center font-bold">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Ítems en Catálogo</p>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">{parts.length} Referencias</h3>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center font-bold">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Stock Crítico</p>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              {lowStockCount} Bajo Umbral
            </h3>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Valorización Container</p>
            <h3 className="text-lg font-black text-slate-900 dark:text-white font-mono">
              ${totalInventoryValue.toLocaleString()}
            </h3>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por nombre, SKU, material..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-amber-500 text-slate-950 font-black'
                : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:text-white'
            }`}
          >
            Todas
          </button>
          {WORKSHOP_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-slate-950 font-black'
                  : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Parts Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Producto / Repuesto</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4 text-right">Precio Venta</th>
                <th className="py-3 px-4 text-center">Stock Físico</th>
                <th className="py-3 px-4">Material / Garantía</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredParts.length > 0 ? (
                filteredParts.map((part) => {
                  const isLow = Number(part.stock) <= Number(part.min_stock_alert);
                  return (
                    <tr key={part.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-950 border border-slate-800 shrink-0">
                            <img
                              src={part.imagen_url || '/images/showroom/detail_bumper_chrome.jpg'}
                              alt={part.nombre}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">{part.nombre}</p>
                            <p className="text-[10px] text-slate-400 line-clamp-1 max-w-xs">
                              {part.descripcion || 'Sin descripción'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-600 dark:text-slate-300">
                        {part.sku}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold">
                          {part.categoria}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                        ${part.precio.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono font-bold text-xs ${
                            isLow
                              ? 'bg-red-500/15 text-red-500 border border-red-500/30'
                              : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {isLow && <AlertTriangle className="w-3 h-3" />}
                          {part.stock} unid.
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500 text-[11px]">
                        <p className="font-medium text-slate-700 dark:text-slate-300">{part.material || '-'}</p>
                        <p className="text-[10px] text-slate-400">{part.garantia || '-'}</p>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setEditingPart(part);
                              setModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Editar repuesto"
                          >
                            <Wrench className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(part.id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                            title="Eliminar repuesto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No se encontraron repuestos con los filtros indicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <WorkshopPartModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingPart(null);
        }}
        onSave={handleSavePart}
        initialData={editingPart}
      />
    </div>
  );
};

export default WorkshopInventoryView;
