import React, { useState, useRef, useEffect } from 'react';
import {
  UtensilsCrossed,
  Plus,
  Pencil,
  Trash2,
  Tag,
  DollarSign,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight,
  ImageIcon,
  Upload,
  Building2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useMenuCategories, useMenuItems } from '@/hooks/useMenu';
import { useCompanies } from '@/hooks/useCompanies';
import { uploadToCloudinary, DEFAULT_PRODUCT_IMAGE } from '@/services/cloudinaryService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import type { MenuCategory, MenuItem } from '@/types/bar';

type CategoryFormState = {
  name: string;
  description: string;
  sortOrder: number | string;
  isActive: boolean;
};

type ItemFormState = {
  categoryId: string;
  categoryName: string;
  name: string;
  description: string;
  price: number | string;
  imageUrl: string;
  isAvailable: boolean;
  sortOrder: number | string;
};

const defaultCategoryForm: CategoryFormState = {
  name: '',
  description: '',
  sortOrder: '1',
  isActive: true,
};

const defaultItemForm = (categoryId = ''): ItemFormState => ({
  categoryId,
  categoryName: '',
  name: '',
  description: '',
  price: '',
  imageUrl: DEFAULT_PRODUCT_IMAGE,
  isAvailable: true,
  sortOrder: '1',
});

export const MenuView: React.FC = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
  const isSuperadmin = user?.role === 'superadmin';

  const { companies } = useCompanies();
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');

  useEffect(() => {
    if (isSuperadmin && companies.length > 0 && !selectedCompanyId) {
      setSelectedCompanyId(companies[0].id);
    }
  }, [isSuperadmin, companies, selectedCompanyId]);

  const activeCompanyId = isSuperadmin ? selectedCompanyId : (user?.companyId || '');

  const { categories, isLoading: catLoading, createCategory, updateCategory, deleteCategory } =
    useMenuCategories(activeCompanyId);
  const { items, isLoading: itemLoading, createItem, isCreating, updateItem, deleteItem } =
    useMenuItems(activeCompanyId);

  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set());
  const [catModal, setCatModal] = useState<{ open: boolean; editing: MenuCategory | null }>({
    open: false,
    editing: null,
  });
  const [itemModal, setItemModal] = useState<{
    open: boolean;
    editing: MenuItem | null;
    prefillCategoryId: string;
  }>({ open: false, editing: null, prefillCategoryId: '' });

  const [catForm, setCatForm] = useState<CategoryFormState>(defaultCategoryForm);
  const [itemForm, setItemForm] = useState<ItemFormState>(defaultItemForm());
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isLoading = catLoading || itemLoading;

  const toggleCat = (id: string) => {
    setExpandedCats((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const url = await uploadToCloudinary(file);
      setItemForm((f) => ({ ...f, imageUrl: url }));
      success('Imagen de producto subida a Cloudinary.');
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      toastError(err instanceof Error ? err.message : 'Error al subir la imagen a Cloudinary');
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // ── Category handlers ────────────────────────────────────────────────
  const openCreateCategory = () => {
    setCatForm({
      name: '',
      description: '',
      sortOrder: (categories.length + 1).toString(),
      isActive: true,
    });
    setCatModal({ open: true, editing: null });
  };

  const openEditCategory = (cat: MenuCategory) => {
    setCatForm({
      name: cat.name,
      description: cat.description || '',
      sortOrder: (cat.sortOrder ?? 0).toString(),
      isActive: cat.isActive,
    });
    setCatModal({ open: true, editing: cat });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) {
      toastError('El nombre de la categoría es obligatorio.');
      return;
    }
    try {
      const parsedSortOrder =
        catForm.sortOrder === '' ? categories.length + 1 : Number(catForm.sortOrder) || 1;
      const sanitizedForm = {
        name: catForm.name.trim(),
        description: catForm.description?.trim() || '',
        sortOrder: parsedSortOrder,
        isActive: Boolean(catForm.isActive),
      };

      if (catModal.editing?.id) {
        await updateCategory({ id: catModal.editing.id, data: sanitizedForm });
        success('Categoría actualizada correctamente.');
      } else {
        await createCategory(sanitizedForm);
        success('Categoría creada correctamente.');
      }
      setCatModal({ open: false, editing: null });
    } catch (err) {
      console.error('Error saving category:', err);
      toastError(err instanceof Error ? err.message : 'Error al guardar la categoría.');
    }
  };

  const handleDeleteCategory = async (cat: MenuCategory) => {
    if (!cat.id) return;
    if (!confirm(`¿Eliminar la categoría "${cat.name}"? Los ítems de esta categoría quedarán sin categoría.`)) return;
    try {
      await deleteCategory(cat.id);
      success('Categoría eliminada.');
    } catch {
      toastError('Error al eliminar la categoría.');
    }
  };

  // ── Item handlers ────────────────────────────────────────────────────
  const openCreateItem = (categoryId: string, categoryName: string) => {
    const catItemCount = items.filter((i) => i.categoryId === categoryId).length;
    setItemForm({
      ...defaultItemForm(categoryId),
      categoryName,
      sortOrder: (catItemCount + 1).toString(),
      imageUrl: DEFAULT_PRODUCT_IMAGE,
    });
    setItemModal({ open: true, editing: null, prefillCategoryId: categoryId });
  };

  const openEditItem = (item: MenuItem) => {
    setItemForm({
      categoryId: item.categoryId,
      categoryName: item.categoryName || '',
      name: item.name,
      description: item.description || '',
      price: (item.price ?? 0).toString(),
      imageUrl: item.imageUrl || DEFAULT_PRODUCT_IMAGE,
      isAvailable: item.isAvailable,
      sortOrder: (item.sortOrder ?? 0).toString(),
    });
    setItemModal({ open: true, editing: item, prefillCategoryId: item.categoryId });
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name.trim()) {
      toastError('El nombre del producto es obligatorio.');
      return;
    }
    if (!itemForm.categoryId) {
      toastError('Debes seleccionar una categoría.');
      return;
    }
    try {
      const catName = categories.find((c) => c.id === itemForm.categoryId)?.name || '';
      const payload = {
        categoryId: itemForm.categoryId,
        categoryName: catName,
        name: itemForm.name.trim(),
        description: itemForm.description?.trim() || '',
        price: itemForm.price === '' ? 0 : Number(itemForm.price) || 0,
        sortOrder: itemForm.sortOrder === '' ? 1 : Number(itemForm.sortOrder) || 1,
        imageUrl: itemForm.imageUrl?.trim() || DEFAULT_PRODUCT_IMAGE,
        isAvailable: Boolean(itemForm.isAvailable),
      };
      if (itemModal.editing?.id) {
        await updateItem({ id: itemModal.editing.id, data: payload });
        success('Producto actualizado correctamente.');
      } else {
        await createItem(payload);
        success('Producto creado correctamente.');
      }
      setItemModal({ open: false, editing: null, prefillCategoryId: '' });
    } catch (err) {
      console.error('Error saving menu item:', err);
      toastError(err instanceof Error ? err.message : 'Error al guardar el producto.');
    }
  };

  const handleDeleteItem = async (item: MenuItem) => {
    if (!item.id) return;
    if (!confirm(`¿Eliminar "${item.name}" del menú?`)) return;
    try {
      await deleteItem(item.id);
      success('Producto eliminado.');
    } catch {
      toastError('Error al eliminar el producto.');
    }
  };

  const toggleItemAvailability = async (item: MenuItem) => {
    if (!item.id) return;
    try {
      await updateItem({ id: item.id, data: { isAvailable: !item.isAvailable } });
    } catch {
      toastError('Error al actualizar disponibilidad.');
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
            <UtensilsCrossed className="w-6 h-6 text-indigo-500" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Carta / Menú
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Gestiona categorías y productos de tu carta. {items.length} producto(s) en{' '}
            {categories.length} categoría(s).
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openCreateCategory} icon={<Plus className="w-4 h-4" />}>
            Nueva Categoría
          </Button>
        )}
      </div>

      {/* Superadmin Tenant Selector */}
      {isSuperadmin && (
        <div className="bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-200 dark:border-indigo-800/40 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Empresa Seleccionada (Modo Superadmin)
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Selecciona la empresa cuyo menú y categorías deseas gestionar:
              </p>
            </div>
          </div>
          <div className="w-full sm:w-auto min-w-[260px]">
            <select
              value={selectedCompanyId}
              onChange={(e) => setSelectedCompanyId(e.target.value)}
              className="w-full text-sm font-medium rounded-lg border border-indigo-200 dark:border-indigo-700/60 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 px-3.5 py-2 shadow-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.vertical})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Category list */}
      {categories.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-slate-500 dark:text-slate-400">
            <UtensilsCrossed className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No hay categorías en la carta</p>
            {isAdmin && (
              <p className="text-sm mt-1">Crea una categoría para comenzar a agregar productos.</p>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {categories.map((cat) => {
            const catItems = items.filter((i) => i.categoryId === cat.id);
            const isOpen = expandedCats.has(cat.id!);
            return (
              <Card key={cat.id} className="overflow-hidden">
                {/* Category header */}
                <div
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                  onClick={() => toggleCat(cat.id!)}
                >
                  <div className="flex items-center gap-3">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    )}
                    <Tag className="w-4 h-4 text-indigo-500" />
                    <span className="font-semibold text-slate-900 dark:text-white">{cat.name}</span>
                    <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                      {catItems.length} ítem(s)
                    </span>
                    {!cat.isActive && (
                      <span className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                        Inactiva
                      </span>
                    )}
                  </div>
                  {isAdmin && (
                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openCreateItem(cat.id!, cat.name)}
                        icon={<Plus className="w-3.5 h-3.5" />}
                      >
                        Producto
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditCategory(cat)}
                        icon={<Pencil className="w-3.5 h-3.5" />}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCategory(cat)}
                        className="text-rose-600 dark:text-rose-400 hover:text-rose-700"
                        icon={<Trash2 className="w-3.5 h-3.5" />}
                      />
                    </div>
                  )}
                </div>

                {/* Items grid */}
                {isOpen && (
                  <div className="border-t border-slate-200 dark:border-slate-800">
                    {catItems.length === 0 ? (
                      <p className="text-xs text-slate-400 p-4 pl-12">
                        Sin productos en esta categoría.{' '}
                        {isAdmin && (
                          <button
                            className="text-indigo-500 hover:underline cursor-pointer"
                            onClick={() => openCreateItem(cat.id!, cat.name)}
                          >
                            Agregar uno
                          </button>
                        )}
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
                        {catItems.map((item) => (
                          <div
                            key={item.id}
                            className={`relative rounded-xl border p-3 flex flex-col gap-2 transition ${
                              item.isAvailable
                                ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60'
                                : 'border-slate-200 dark:border-slate-700/40 bg-slate-50 dark:bg-slate-900/20 opacity-60'
                            }`}
                          >
                            {/* Item image */}
                            <div className="w-full h-28 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 flex items-center justify-center">
                              <img
                                src={item.imageUrl || DEFAULT_PRODUCT_IMAGE}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                                }}
                              />
                            </div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                  {item.name}
                                </p>
                                {item.description && (
                                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                                    {item.description}
                                  </p>
                                )}
                              </div>
                              <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 shrink-0 flex items-center gap-0.5">
                                <DollarSign className="w-3 h-3" />
                                {item.price.toLocaleString('es-CO')}
                              </span>
                            </div>
                            {isAdmin && (
                              <div className="flex items-center gap-1 pt-1 border-t border-slate-100 dark:border-slate-800">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => toggleItemAvailability(item)}
                                  icon={
                                    item.isAvailable ? (
                                      <EyeOff className="w-3.5 h-3.5" />
                                    ) : (
                                      <Eye className="w-3.5 h-3.5" />
                                    )
                                  }
                                  className="text-slate-500 text-xs"
                                >
                                  {item.isAvailable ? 'Ocultar' : 'Mostrar'}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openEditItem(item)}
                                  icon={<Pencil className="w-3.5 h-3.5" />}
                                />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteItem(item)}
                                  className="text-rose-600 dark:text-rose-400 hover:text-rose-700"
                                  icon={<Trash2 className="w-3.5 h-3.5" />}
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Category Modal */}
      <Modal
        isOpen={catModal.open}
        onClose={() => setCatModal({ open: false, editing: null })}
        title={catModal.editing ? 'Editar Categoría' : 'Nueva Categoría'}
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <Input
            label="Nombre"
            value={catForm.name}
            onChange={(e) => setCatForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Input
            label="Descripción (opcional)"
            value={catForm.description || ''}
            onChange={(e) => setCatForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Input
            label="Orden de visualización (posición)"
            type="number"
            value={catForm.sortOrder}
            onChange={(e) => setCatForm((f) => ({ ...f, sortOrder: e.target.value }))}
            placeholder="ej. 1"
          />
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={catForm.isActive}
              onChange={(e) => setCatForm((f) => ({ ...f, isActive: e.target.checked }))}
              className="rounded"
            />
            Categoría activa
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setCatModal({ open: false, editing: null })}>
              Cancelar
            </Button>
            <Button type="submit">Guardar Categoría</Button>
          </div>
        </form>
      </Modal>

      {/* Item Modal */}
      <Modal
        isOpen={itemModal.open}
        onClose={() => setItemModal({ open: false, editing: null, prefillCategoryId: '' })}
        title={itemModal.editing ? 'Editar Producto' : 'Nuevo Producto'}
      >
        <form onSubmit={handleSaveItem} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Categoría
            </label>
            <select
              value={itemForm.categoryId}
              onChange={(e) => setItemForm((f) => ({ ...f, categoryId: e.target.value }))}
              className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
              required
            >
              <option value="">Selecciona una categoría</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Nombre del producto"
            value={itemForm.name}
            onChange={(e) => setItemForm((f) => ({ ...f, name: e.target.value }))}
            required
          />
          <Input
            label="Descripción"
            value={itemForm.description || ''}
            onChange={(e) => setItemForm((f) => ({ ...f, description: e.target.value }))}
          />
          <Input
            label="Precio"
            type="number"
            min={0}
            step={0.01}
            value={itemForm.price}
            onChange={(e) => setItemForm((f) => ({ ...f, price: e.target.value }))}
            placeholder="0.00"
            required
          />
          {/* Cloudinary Image Section */}
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800 shrink-0 relative flex items-center justify-center">
              <img
                src={itemForm.imageUrl || DEFAULT_PRODUCT_IMAGE}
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
                Sube una foto o se aplicará la predeterminada del catálogo.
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
                {itemForm.imageUrl !== DEFAULT_PRODUCT_IMAGE && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setItemForm((f) => ({ ...f, imageUrl: DEFAULT_PRODUCT_IMAGE }))}
                    className="text-xs text-slate-500"
                  >
                    Quitar
                  </Button>
                )}
              </div>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={itemForm.isAvailable}
              onChange={(e) => setItemForm((f) => ({ ...f, isAvailable: e.target.checked }))}
              className="rounded"
            />
            Disponible en carta
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setItemModal({ open: false, editing: null, prefillCategoryId: '' })}
            >
              Cancelar
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Guardar Producto
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MenuView;
