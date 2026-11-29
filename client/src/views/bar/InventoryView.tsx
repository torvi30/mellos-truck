import React, { useState, useRef } from 'react';
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  AlertTriangle,
  TrendingDown,
  Upload,
  Image as ImageIcon,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useInventory } from '@/hooks/useInventory';
import { uploadToCloudinary, DEFAULT_PRODUCT_IMAGE } from '@/services/cloudinaryService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import type { InventoryItem, InventoryUnit } from '@/types/bar';

type FormState = Omit<InventoryItem, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>;

const defaultForm: FormState = {
  name: '',
  unit: 'unidad',
  currentStock: 0,
  minStock: 1,
  costPerUnit: 0,
  imageUrl: DEFAULT_PRODUCT_IMAGE,
  supplier: '',
  notes: '',
};

const UNITS: InventoryUnit[] = ['unidad', 'kg', 'g', 'l', 'ml', 'caja', 'bolsa', 'paquete'];

export const InventoryView: React.FC = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  const { items, isLoading, lowStockItems, createItem, isCreating, updateItem, deleteItem } =
    useInventory();

  const [modal, setModal] = useState<{ open: boolean; editing: InventoryItem | null }>({
    open: false,
    editing: null,
  });
  const [form, setForm] = useState<FormState>(defaultForm);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stockAdjust, setStockAdjust] = useState<{ open: boolean; item: InventoryItem | null }>({
    open: false,
    item: null,
  });
  const [adjustment, setAdjustment] = useState(0);

  const openCreate = () => {
    setForm({ ...defaultForm, imageUrl: DEFAULT_PRODUCT_IMAGE });
    setModal({ open: true, editing: null });
  };

  const openEdit = (item: InventoryItem) => {
    setForm({
      name: item.name || '',
      unit: item.unit || 'unidad',
      currentStock: Number(item.currentStock) || 0,
      minStock: Number(item.minStock) || 1,
      costPerUnit: Number(item.costPerUnit) || 0,
      imageUrl: item.imageUrl || DEFAULT_PRODUCT_IMAGE,
      supplier: item.supplier || '',
      notes: item.notes || '',
    });
    setModal({ open: true, editing: item });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const url = await uploadToCloudinary(file);
      setForm((f) => ({ ...f, imageUrl: url }));
      success('Imagen subida a Cloudinary exitosamente.');
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      toastError(err instanceof Error ? err.message : 'Error al subir imagen a Cloudinary');
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: FormState = {
        name: form.name.trim(),
        unit: form.unit,
        currentStock: Number(form.currentStock) || 0,
        minStock: Number(form.minStock) || 1,
        costPerUnit: Number(form.costPerUnit) || 0,
        imageUrl: form.imageUrl?.trim() || DEFAULT_PRODUCT_IMAGE,
        supplier: form.supplier?.trim() || '',
        notes: form.notes?.trim() || '',
      };

      if (modal.editing?.id) {
        await updateItem({ id: modal.editing.id, data: payload });
        success('Producto / artículo actualizado.');
      } else {
        await createItem(payload);
        success('Producto / artículo guardado en inventario.');
      }
      setModal({ open: false, editing: null });
    } catch (err) {
      console.error('Error saving inventory item:', err);
      toastError(err instanceof Error ? err.message : 'Error al guardar el artículo.');
    }
  };

  const handleDelete = async (item: InventoryItem) => {
    if (!item.id) return;
    if (!confirm(`¿Eliminar "${item.name}" del inventario?`)) return;
    try {
      await deleteItem(item.id);
      success('Artículo eliminado.');
    } catch (err) {
      console.error('Error deleting inventory item:', err);
      toastError('Error al eliminar el artículo.');
    }
  };

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockAdjust.item?.id) return;
    const newStock = Math.max(0, (Number(stockAdjust.item.currentStock) || 0) + adjustment);
    try {
      await updateItem({ id: stockAdjust.item.id, data: { currentStock: newStock } });
      success(`Stock ajustado a ${newStock} ${stockAdjust.item.unit}(s).`);
      setStockAdjust({ open: false, item: null });
      setAdjustment(0);
    } catch (err) {
      console.error('Error adjusting stock:', err);
      toastError('Error al ajustar el stock.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" className="text-indigo-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Package className="w-6 h-6 text-indigo-500" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Inventario de Productos
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {items.length} producto(s) en inventario —{' '}
            {lowStockItems.length > 0 && (
              <span className="text-rose-600 dark:text-rose-400 font-semibold">
                {lowStockItems.length} bajo stock mínimo
              </span>
            )}
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>
            Nuevo Producto
          </Button>
        )}
      </div>

      {/* Low stock alert */}
      {lowStockItems.length > 0 && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800/50 text-rose-800 dark:text-rose-200">
          <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">¡Alerta de Stock Bajo!</p>
            <p className="text-xs mt-0.5">
              {lowStockItems.map((i) => i.name).join(', ')} — están por debajo del mínimo requerido.
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Productos y Artículos</CardTitle>
          <CardDescription>Control de existencias, costos y reposición de mercancía.</CardDescription>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <div className="py-12 text-center text-slate-500 dark:text-slate-400">
              <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold">Sin productos en inventario</p>
              {isAdmin && (
                <p className="text-sm mt-1">Agrega productos para comenzar el control de stock.</p>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th className="pb-3 pr-4">Producto</th>
                    <th className="pb-3 pr-4">Stock</th>
                    <th className="pb-3 pr-4">Mínimo</th>
                    <th className="pb-3 pr-4">Unidad</th>
                    <th className="pb-3 pr-4">Costo/U</th>
                    <th className="pb-3 pr-4">Proveedor</th>
                    {isAdmin && <th className="pb-3 text-right">Acciones</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {items.map((item) => {
                    const isLow = Number(item.currentStock) <= Number(item.minStock);
                    const imgSrc = item.imageUrl || DEFAULT_PRODUCT_IMAGE;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                              <img
                                src={imgSrc}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                                }}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                {isLow && <TrendingDown className="w-3.5 h-3.5 text-rose-500 shrink-0" />}
                                <span
                                  className={`font-medium truncate ${
                                    isLow
                                      ? 'text-rose-700 dark:text-rose-400'
                                      : 'text-slate-900 dark:text-white'
                                  }`}
                                >
                                  {item.name}
                                </span>
                              </div>
                              {item.notes && (
                                <p className="text-[11px] text-slate-400 truncate max-w-xs">{item.notes}</p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td
                          className={`py-3 pr-4 font-semibold ${
                            isLow ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {item.currentStock}
                        </td>
                        <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">
                          {item.minStock}
                        </td>
                        <td className="py-3 pr-4 text-slate-500 dark:text-slate-400 capitalize">
                          {item.unit}
                        </td>
                        <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">
                          ${(Number(item.costPerUnit) || 0).toLocaleString('es-CO')}
                        </td>
                        <td className="py-3 pr-4 text-slate-500 dark:text-slate-400">
                          {item.supplier || '—'}
                        </td>
                        {isAdmin && (
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => { setStockAdjust({ open: true, item }); setAdjustment(0); }}
                                icon={<Package className="w-3.5 h-3.5" />}
                              >
                                Ajustar
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEdit(item)}
                                icon={<Pencil className="w-3.5 h-3.5" />}
                              />
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDelete(item)}
                                className="text-rose-600 dark:text-rose-400"
                                icon={<Trash2 className="w-3.5 h-3.5" />}
                              />
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Modal with Cloudinary Upload */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        title={modal.editing ? 'Editar Producto / Artículo' : 'Nuevo Producto / Artículo'}
        description="Registra la información del producto, imagen y cantidades de stock."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Cloudinary Image Section */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 shrink-0 relative flex items-center justify-center">
              <img
                src={form.imageUrl || DEFAULT_PRODUCT_IMAGE}
                alt="Vista previa"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                }}
              />
              {isUploadingImage && (
                <div className="absolute inset-0 bg-slate-950/70 flex items-center justify-center">
                  <Spinner size="sm" className="text-indigo-400" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <span className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Imagen del Producto (Cloudinary)
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Sube una imagen o se aplicará la predeterminada del catálogo.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/jpg"
                className="hidden"
                onChange={handleImageUpload}
                disabled={isUploadingImage}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isUploadingImage}
                  onClick={() => fileInputRef.current?.click()}
                  icon={isUploadingImage ? <Upload className="w-3.5 h-3.5 animate-bounce" /> : <ImageIcon className="w-3.5 h-3.5" />}
                >
                  {isUploadingImage ? 'Subiendo...' : 'Subir Imagen'}
                </Button>
                {form.imageUrl !== DEFAULT_PRODUCT_IMAGE && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setForm((f) => ({ ...f, imageUrl: DEFAULT_PRODUCT_IMAGE }))}
                    className="text-xs text-slate-500"
                  >
                    Quitar
                  </Button>
                )}
              </div>
            </div>
          </div>

          <Input
            label="Nombre del producto / artículo"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
            placeholder="ej. Cerveza Artesanal IPA 330ml"
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Unidad de Medida
              </label>
              <select
                value={form.unit}
                onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value as InventoryUnit }))}
                className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
              >
                {UNITS.map((u) => (
                  <option key={u} value={u} className="capitalize">
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Costo por unidad ($)"
              type="number"
              min={0}
              step={0.01}
              value={form.costPerUnit}
              onChange={(e) => setForm((f) => ({ ...f, costPerUnit: Number(e.target.value) }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Stock inicial / actual"
              type="number"
              min={0}
              value={form.currentStock}
              onChange={(e) => setForm((f) => ({ ...f, currentStock: Number(e.target.value) }))}
              required
            />
            <Input
              label="Stock mínimo de alerta"
              type="number"
              min={0}
              value={form.minStock}
              onChange={(e) => setForm((f) => ({ ...f, minStock: Number(e.target.value) }))}
              required
            />
          </div>

          <Input
            label="Proveedor (opcional)"
            value={form.supplier || ''}
            onChange={(e) => setForm((f) => ({ ...f, supplier: e.target.value }))}
            placeholder="ej. Distribuidora Nacional de Bebidas"
          />

          <Input
            label="Notas adicionales (opcional)"
            value={form.notes || ''}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="ej. Lote A-12, mantener refrigerado"
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModal({ open: false, editing: null })}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Guardar Artículo
            </Button>
          </div>
        </form>
      </Modal>

      {/* Stock Adjust Modal */}
      <Modal
        isOpen={stockAdjust.open}
        onClose={() => setStockAdjust({ open: false, item: null })}
        title={`Ajustar Stock — ${stockAdjust.item?.name}`}
        description={`Stock actual: ${stockAdjust.item?.currentStock} ${stockAdjust.item?.unit}(s)`}
      >
        <form onSubmit={handleAdjustStock} className="space-y-4">
          <Input
            label="Cantidad a agregar o restar (negativo para descontar)"
            type="number"
            value={adjustment}
            onChange={(e) => setAdjustment(Number(e.target.value))}
          />
          {stockAdjust.item && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Nuevo stock resultante:{' '}
              <strong className="text-slate-900 dark:text-white">
                {Math.max(0, (Number(stockAdjust.item.currentStock) || 0) + adjustment)} {stockAdjust.item.unit}(s)
              </strong>
            </p>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setStockAdjust({ open: false, item: null })}>
              Cancelar
            </Button>
            <Button type="submit">Aplicar Ajuste</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default InventoryView;
