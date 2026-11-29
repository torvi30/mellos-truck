import React, { useState } from 'react';
import {
  CalendarCheck,
  Plus,
  Pencil,
  Trash2,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  PhoneCall,
} from 'lucide-react';
import { useReservations } from '@/hooks/useReservations';
import { useTables } from '@/hooks/useTables';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import type { Reservation, ReservationStatus } from '@/types/bar';

type FormState = Omit<Reservation, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>;

const defaultForm = (): FormState => ({
  guestName: '',
  guestPhone: '',
  guestEmail: '',
  partySize: 2,
  tableId: '',
  tableName: '',
  date: new Date().toISOString().split('T')[0],
  time: '19:00',
  status: 'pendiente',
  notes: '',
});

const statusConfig: Record<ReservationStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pendiente: {
    label: 'Pendiente',
    color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border-amber-300',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  confirmada: {
    label: 'Confirmada',
    color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200 border-emerald-300',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  cancelada: {
    label: 'Cancelada',
    color: 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-200 border-rose-300',
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
  completada: {
    label: 'Completada',
    color: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
};

export const ReservationsView: React.FC = () => {
  const { success, error: toastError } = useToast();

  const { reservations, isLoading, todayReservations, createReservation, isCreating, setReservationStatus, updateReservation, deleteReservation } =
    useReservations();
  const { tables } = useTables();

  const [modal, setModal] = useState<{ open: boolean; editing: Reservation | null }>({
    open: false,
    editing: null,
  });
  const [form, setForm] = useState<FormState>(defaultForm());
  const [filterDate, setFilterDate] = useState('');

  const openCreate = () => {
    setForm(defaultForm());
    setModal({ open: true, editing: null });
  };

  const openEdit = (r: Reservation) => {
    setForm({
      guestName: r.guestName,
      guestPhone: r.guestPhone || '',
      guestEmail: r.guestEmail || '',
      partySize: r.partySize,
      tableId: r.tableId || '',
      tableName: r.tableName || '',
      date: r.date,
      time: r.time,
      status: r.status,
      notes: r.notes || '',
    });
    setModal({ open: true, editing: r });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedTable = tables.find((t) => t.id === form.tableId);
    const payload = { ...form, tableName: selectedTable?.name || form.tableName || '' };
    try {
      if (modal.editing?.id) {
        await updateReservation({ id: modal.editing.id, data: payload });
        success('Reserva actualizada.');
      } else {
        await createReservation(payload);
        success('¡Reserva creada correctamente!');
      }
      setModal({ open: false, editing: null });
    } catch {
      toastError('Error al guardar la reserva.');
    }
  };

  const handleDelete = async (r: Reservation) => {
    if (!r.id) return;
    if (!confirm(`¿Eliminar la reserva de "${r.guestName}"?`)) return;
    try {
      await deleteReservation(r.id);
      success('Reserva eliminada.');
    } catch {
      toastError('Error al eliminar.');
    }
  };

  const handleStatus = async (r: Reservation, status: ReservationStatus) => {
    if (!r.id) return;
    try {
      await setReservationStatus({ id: r.id, status });
    } catch {
      toastError('Error al actualizar el estado.');
    }
  };

  const displayedReservations = filterDate
    ? reservations.filter((r) => r.date === filterDate)
    : reservations;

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
            <CalendarCheck className="w-6 h-6 text-indigo-500" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Reservas
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {todayReservations.length} reserva(s) para hoy — {reservations.length} total
          </p>
        </div>
        <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>
          Nueva Reserva
        </Button>
      </div>

      {/* Date filter */}
      <div className="flex items-center gap-3">
        <Input
          label=""
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="max-w-xs"
        />
        {filterDate && (
          <Button variant="ghost" size="sm" onClick={() => setFilterDate('')}>
            Ver todas
          </Button>
        )}
      </div>

      {/* Reservations list */}
      {displayedReservations.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-slate-500 dark:text-slate-400">
            <CalendarCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">
              {filterDate ? 'Sin reservas para esta fecha' : 'No hay reservas registradas'}
            </p>
            <p className="text-sm mt-1">Crea una nueva reserva para comenzar.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedReservations.map((r) => {
            const cfg = statusConfig[r.status];
            return (
              <Card key={r.id} className="flex flex-col">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{r.guestName}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        {r.date} a las {r.time}
                      </CardDescription>
                    </div>
                    <span
                      className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${cfg.color}`}
                    >
                      {cfg.icon} {cfg.label}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-2">
                  <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {r.partySize} persona(s)
                    </span>
                    {r.tableName && (
                      <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                        {r.tableName}
                      </span>
                    )}
                  </div>
                  {r.guestPhone && (
                    <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <PhoneCall className="w-3 h-3" /> {r.guestPhone}
                    </span>
                  )}
                  {r.notes && (
                    <p className="text-xs italic text-slate-400 dark:text-slate-500">{r.notes}</p>
                  )}

                  {/* Status actions */}
                  <div className="flex items-center gap-1 mt-auto pt-2 border-t border-slate-100 dark:border-slate-800 flex-wrap">
                    {r.status === 'pendiente' && (
                      <Button
                        size="sm"
                        onClick={() => handleStatus(r, 'confirmada')}
                        icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        className="text-xs"
                      >
                        Confirmar
                      </Button>
                    )}
                    {(r.status === 'pendiente' || r.status === 'confirmada') && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleStatus(r, 'cancelada')}
                        className="text-rose-600 dark:text-rose-400 text-xs"
                        icon={<XCircle className="w-3.5 h-3.5" />}
                      >
                        Cancelar
                      </Button>
                    )}
                    {r.status === 'confirmada' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleStatus(r, 'completada')}
                        className="text-slate-600 dark:text-slate-400 text-xs"
                        icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                      >
                        Completar
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => openEdit(r)}
                      icon={<Pencil className="w-3 h-3" />}
                    />
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(r)}
                      className="text-rose-600 dark:text-rose-400"
                      icon={<Trash2 className="w-3 h-3" />}
                    />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, editing: null })}
        title={modal.editing ? 'Editar Reserva' : 'Nueva Reserva'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Nombre del cliente"
            value={form.guestName}
            onChange={(e) => setForm((f) => ({ ...f, guestName: e.target.value }))}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Teléfono"
              type="tel"
              value={form.guestPhone || ''}
              onChange={(e) => setForm((f) => ({ ...f, guestPhone: e.target.value }))}
            />
            <Input
              label="N° de personas"
              type="number"
              min={1}
              value={form.partySize}
              onChange={(e) => setForm((f) => ({ ...f, partySize: Number(e.target.value) }))}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Fecha"
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              required
            />
            <Input
              label="Hora"
              type="time"
              value={form.time}
              onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Mesa (opcional)
            </label>
            <select
              value={form.tableId || ''}
              onChange={(e) => setForm((f) => ({ ...f, tableId: e.target.value }))}
              className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Sin mesa asignada</option>
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} (cap. {t.capacity})
                </option>
              ))}
            </select>
          </div>
          {modal.editing && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Estado
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ReservationStatus }))}
                className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
              >
                <option value="pendiente">Pendiente</option>
                <option value="confirmada">Confirmada</option>
                <option value="cancelada">Cancelada</option>
                <option value="completada">Completada</option>
              </select>
            </div>
          )}
          <textarea
            value={form.notes || ''}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            placeholder="Notas o peticiones especiales..."
            rows={2}
            className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none resize-none"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setModal({ open: false, editing: null })}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isCreating}>
              Guardar Reserva
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ReservationsView;
