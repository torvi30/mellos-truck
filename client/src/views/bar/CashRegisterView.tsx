import React, { useState } from 'react';
import {
  Banknote,
  LockKeyhole,
  Unlock,
  Clock,
  TrendingUp,
  Receipt,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCash } from '@/hooks/useCash';
import { useOrders } from '@/hooks/useOrders';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import type { CashSession } from '@/types/bar';

export const CashRegisterView: React.FC = () => {
  const { user } = useAuth();
  const { success, error: toastError } = useToast();

  const { sessions, openSession, hasOpenSession, isLoading, openCashSession, isOpening, closeCashSession, isClosing } =
    useCash();
  const { orders } = useOrders();

  const [openModal, setOpenModal] = useState(false);
  const [closeModal, setCloseModal] = useState(false);
  const [openingBalance, setOpeningBalance] = useState(0);
  const [closingBalance, setClosingBalance] = useState(0);
  const [sessionNotes, setSessionNotes] = useState('');

  const paidOrdersInSession = orders.filter(
    (o) => o.status === 'pagado' && openSession?.id
  );
  const sessionTotal = paidOrdersInSession.reduce((sum, o) => sum + o.total, 0);
  const sessionOrderCount = paidOrdersInSession.length;

  const handleOpenSession = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await openCashSession({
        openedByUid: user?.uid || '',
        openedByName: user?.displayName || user?.email || 'Usuario',
        openingBalance,
        notes: sessionNotes,
      });
      success('¡Caja abierta correctamente!');
      setOpenModal(false);
      setOpeningBalance(0);
      setSessionNotes('');
    } catch {
      toastError('Error al abrir la caja.');
    }
  };

  const handleCloseSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!openSession?.id) return;
    try {
      await closeCashSession({
        id: openSession.id,
        closedByUid: user?.uid || '',
        closingBalance,
        totalSales: sessionTotal,
        totalOrders: sessionOrderCount,
        notes: sessionNotes,
      });
      success('¡Caja cerrada correctamente!');
      setCloseModal(false);
      setClosingBalance(0);
      setSessionNotes('');
    } catch {
      toastError('Error al cerrar la caja.');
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
            <Banknote className="w-6 h-6 text-indigo-500" />
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Caja / POS
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Gestión de turnos de caja y registro de ventas
          </p>
        </div>
        {!hasOpenSession ? (
          <Button
            onClick={() => setOpenModal(true)}
            icon={<Unlock className="w-4 h-4" />}
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 min-h-[38px] active:scale-95"
          >
            Abrir Caja
          </Button>
        ) : (
          <Button
            onClick={() => { setCloseModal(true); setClosingBalance(openSession?.openingBalance || 0); }}
            icon={<LockKeyhole className="w-4 h-4" />}
            className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700 min-h-[38px] active:scale-95"
          >
            Cerrar Caja
          </Button>
        )}
      </div>

      {/* Current session status */}
      {hasOpenSession && openSession && (
        <div className="rounded-2xl border-2 border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/20 p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-bold text-emerald-800 dark:text-emerald-200">
              Caja ABIERTA
            </span>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {[
              { label: 'Apertura', value: `$${(openSession.openingBalance || 0).toLocaleString('es-CO')}`, icon: <Unlock className="w-4 h-4" /> },
              { label: 'Ventas sesión', value: `$${sessionTotal.toLocaleString('es-CO')}`, icon: <TrendingUp className="w-4 h-4" /> },
              { label: 'Pedidos pagados', value: sessionOrderCount, icon: <Receipt className="w-4 h-4" /> },
              { label: 'Cajero', value: openSession.openedByName || '—', icon: <Clock className="w-4 h-4" /> },
            ].map(({ label, value, icon }) => (
              <div key={label} className="bg-white/60 dark:bg-black/20 rounded-xl p-3 flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 mb-1">
                  {icon}
                  <span className="text-[11px] sm:text-xs font-medium truncate">{label}</span>
                </div>
                <p className="text-sm sm:text-base font-bold text-emerald-900 dark:text-emerald-100 truncate">{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sessions history */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Turnos</CardTitle>
          <CardDescription>Registro de cierres de caja anteriores.</CardDescription>
        </CardHeader>
        <CardContent>
          {sessions.filter((s) => s.status === 'cerrada').length === 0 ? (
            <div className="py-10 text-center text-slate-500 dark:text-slate-400">
              <Banknote className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm font-semibold">Sin historial de cierres aún.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <th className="pb-3 pr-4">Fecha apertura</th>
                    <th className="pb-3 pr-4">Cajero</th>
                    <th className="pb-3 pr-4">Apertura</th>
                    <th className="pb-3 pr-4">Ventas</th>
                    <th className="pb-3 pr-4">Pedidos</th>
                    <th className="pb-3">Cierre</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {sessions
                    .filter((s) => s.status === 'cerrada')
                    .map((session: CashSession) => (
                      <tr
                        key={session.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition"
                      >
                        <td className="py-3 pr-4 text-slate-700 dark:text-slate-200">
                          {typeof session.openedAt === 'string'
                            ? session.openedAt
                            : (session.openedAt as { toDate?: () => Date })?.toDate?.()?.toLocaleDateString('es-CO') || '—'}
                        </td>
                        <td className="py-3 pr-4">{session.openedByName || '—'}</td>
                        <td className="py-3 pr-4 font-mono">
                          ${(session.openingBalance || 0).toLocaleString('es-CO')}
                        </td>
                        <td className="py-3 pr-4 font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                          ${(session.totalSales || 0).toLocaleString('es-CO')}
                        </td>
                        <td className="py-3 pr-4">{session.totalOrders || 0}</td>
                        <td className="py-3 font-mono">
                          ${(session.closingBalance || 0).toLocaleString('es-CO')}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Open Session Modal */}
      <Modal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        title="Abrir Caja"
        description="Registra el saldo inicial y abre el turno de caja."
      >
        <form onSubmit={handleOpenSession} className="space-y-4">
          <Input
            label="Saldo inicial (efectivo en caja)"
            type="number"
            min={0}
            step={0.01}
            value={openingBalance}
            onChange={(e) => setOpeningBalance(Number(e.target.value))}
            required
          />
          <textarea
            value={sessionNotes}
            onChange={(e) => setSessionNotes(e.target.value)}
            placeholder="Notas del turno (opcional)..."
            rows={2}
            className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none resize-none"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpenModal(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isOpening} className="bg-emerald-600 hover:bg-emerald-700">
              Abrir Caja
            </Button>
          </div>
        </form>
      </Modal>

      {/* Close Session Modal */}
      <Modal
        isOpen={closeModal}
        onClose={() => setCloseModal(false)}
        title="Cerrar Caja"
        description={`Ventas del turno: $${sessionTotal.toLocaleString('es-CO')} (${sessionOrderCount} pedidos)`}
      >
        <form onSubmit={handleCloseSession} className="space-y-4">
          <Input
            label="Saldo de cierre (efectivo contado en caja)"
            type="number"
            min={0}
            step={0.01}
            value={closingBalance}
            onChange={(e) => setClosingBalance(Number(e.target.value))}
            required
          />
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Total ventas del turno:</span>
              <strong className="text-emerald-600 dark:text-emerald-400">${sessionTotal.toLocaleString('es-CO')}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Diferencia (cierre - apertura):</span>
              <strong>${(closingBalance - (openSession?.openingBalance || 0)).toLocaleString('es-CO')}</strong>
            </div>
          </div>
          <textarea
            value={sessionNotes}
            onChange={(e) => setSessionNotes(e.target.value)}
            placeholder="Notas del cierre (opcional)..."
            rows={2}
            className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none resize-none"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setCloseModal(false)}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isClosing} className="bg-rose-600 hover:bg-rose-700">
              Cerrar Caja
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CashRegisterView;
