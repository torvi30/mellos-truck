import React, { useState } from 'react';
import {
  LayoutGrid,
  Plus,
  Pencil,
  Trash2,
  Users,
  MapPin,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTables } from '@/hooks/useTables';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import type { Table, TableStatus } from '@/types/bar';

type TableFormState = {
  number: number | string;
  name: string;
  capacity: number | string;
  location: string;
};

const defaultForm: TableFormState = { number: '1', name: 'Mesa 1', capacity: '4', location: '' };

const statusColors: Record<TableStatus, string> = {
  libre: 'bg-emerald-100 dark:bg-emerald-900/30 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200',
  ocupada: 'bg-rose-100 dark:bg-rose-900/30 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200',
  reservada: 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200',
};

const statusLabel: Record<TableStatus, string> = {
  libre: 'Libre',
  ocupada: 'Ocupada',
  reservada: 'Reservada',
};

export const TablesView: React.FC = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  const { tables, isLoading, createTable, isCreating, updateTable, setTableStatus, deleteTable } =
    useTables();

  const [modal, setModal] = useState<{ open: boolean; editing: Table | null }>({
    open: false,
    editing: null,
  });
  const [form, setForm] = useState<TableFormState>(defaultForm);

  const openCreate = () => {
    const nextNum = (tables.length + 1).toString();
    setForm({ ...defaultForm, number: nextNum, name: `Mesa ${nextNum}` });
    setModal({ open: true, editing: null });
  };

  const openEdit = (table: Table) => {
    setForm({
      number: table.number.toString(),
      name: table.name,
      capacity: table.capacity.toString(),
      location: table.location || '',
    });
    setModal({ open: true, editing: table });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: Omit<Table, 'id' | 'companyId' | 'createdAt' | 'updatedAt'> = {
        number: Number(form.number) || (tables.length + 1),
        name: form.name.trim() || `Mesa ${form.number}`,
        capacity: Number(form.capacity) || 4,
        location: form.location.trim(),
        status: modal.editing?.status || 'libre',
        currentOrderId: modal.editing?.currentOrderId || null,
      };

      if (modal.editing?.id) {
        await updateTable({ id: modal.editing.id, data: payload });
        success('Mesa actualizada.');
      } else {
        await createTable(payload);
        success('Mesa creada correctamente.');
      }
      setModal({ open: false, editing: null });
    } catch {
      toastError('Error al guardar la mesa.');
    }
  };

  const handleDelete = async (table: Table) => {
    if (!table.id) return;
    if (!confirm(`¿Eliminar "${table.name}"? Esta acción no se puede deshacer.`)) return;
    try {
      await deleteTable(table.id);
      success('Mesa eliminada.');
    } catch {
      toastError('Error al eliminar la mesa.');
    }
  };

  const handleStatusChange = async (table: Table, status: TableStatus) => {
    if (!table.id) return;
    try {
      await setTableStatus({ id: table.id, status, currentOrderId: status === 'libre' ? null : table.currentOrderId });
    } catch {
      toastError('Error al actualizar el estado de la mesa.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <Spinner size="lg" className="text-indigo-500" />
      </div>
    );
  }

  const libre = tables.filter((t) => t.status === 'libre').length;
  const ocupada = tables.filter((t) => t.status === 'ocupada').length;
  const reservada = tables.filter((t) => t.status === 'reservada').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-6 h-6 text-indigo-500" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Mapa de Mesas
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {tables.length} mesa(s) — {libre} libre(s), {ocupada} ocupada(s), {reservada} reservada(s)
          </p>
        </div>
        {isAdmin && (
          <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>
            Nueva Mesa
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: 'Libres', count: libre, color: 'emerald' },
          { label: 'Ocupadas', count: ocupada, color: 'rose' },
          { label: 'Reservadas', count: reservada, color: 'amber' },
        ].map(({ label, count, color }) => (
          <div
            key={label}
            className={`rounded-xl p-2.5 sm:p-4 text-center border bg-${color}-50 dark:bg-${color}-900/20 border-${color}-200 dark:border-${color}-800/40`}
          >
            <p className={`text-xl sm:text-2xl font-bold text-${color}-700 dark:text-${color}-300`}>{count}</p>
            <p className={`text-[11px] sm:text-xs font-medium text-${color}-600 dark:text-${color}-400 mt-0.5`}>{label}</p>
          </div>
        ))}
      </div>

      {/* Tables grid */}
      {tables.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-slate-500 dark:text-slate-400">
            <LayoutGrid className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">No hay mesas configuradas</p>
            {isAdmin && (
              <p className="text-sm mt-1">Agrega mesas para comenzar a tomar pedidos.</p>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {tables.map((table) => (
            <div
              key={table.id}
              className={`relative rounded-2xl border-2 p-4 flex flex-col gap-2 transition-all ${statusColors[table.status]}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-bold text-lg leading-tight">{table.name}</p>
                  <span className="text-xs font-semibold uppercase tracking-wider opacity-80">
                    {statusLabel[table.status]}
                  </span>
                </div>
                {isAdmin && (
                  <div className="flex flex-col gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEdit(table)}
                      icon={<Pencil className="w-3 h-3" />}
                      className="p-1 h-6 w-6"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(table)}
                      icon={<Trash2 className="w-3 h-3" />}
                      className="p-1 h-6 w-6 text-rose-600"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1 text-xs opacity-70">
                <Users className="w-3 h-3" />
                <span>{table.capacity} personas</span>
              </div>
              {table.location && (
                <div className="flex items-center gap-1 text-xs opacity-70">
                  <MapPin className="w-3 h-3" />
                  <span className="capitalize">{table.location}</span>
                </div>
              )}

              {/* Status change */}
              <div className="mt-auto pt-1">
                <select
                  value={table.status}
                  onChange={(e) => handleStatusChange(table, e.target.value as TableStatus)}
                  className="w-full text-xs rounded-lg px-2 py-2 sm:py-1.5 bg-white/60 dark:bg-black/30 border border-current/30 focus:outline-none cursor-pointer min-h-[36px]"
                >
                  <option value="libre">Libre</option>
                  <option value="ocupada">Ocupada</option>
                  <option value="reservada">Reservada</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        title={modal.editing ? 'Editar Mesa' : 'Nueva Mesa'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Número"
              type="number"
              min={1}
              value={form.number}
              onChange={(e) => setForm((f) => ({ ...f, number: e.target.value, name: f.name.startsWith('Mesa ') ? `Mesa ${e.target.value}` : f.name }))}
              placeholder="1"
              required
            />
            <Input
              label="Capacidad (personas)"
              type="number"
              min={1}
              value={form.capacity}
              onChange={(e) => setForm((f) => ({ ...f, capacity: e.target.value }))}
              placeholder="4"
              required
            />
          </div>
          <Input
            label="Nombre / Etiqueta"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            required
            placeholder="ej. Mesa 1, Terraza A"
          />
          <Input
            label="Ubicación (opcional)"
            value={form.location}
            onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            placeholder="ej. terraza, interior, barra"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModal({ open: false, editing: null })}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Guardar Mesa
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TablesView;
