import React, { useState } from 'react';
import {
  ClipboardList,
  Plus,
  Clock,
  CheckCircle2,
  ChefHat,
  Truck,
  CreditCard,
  XCircle,
  RotateCcw,
  QrCode,
  DollarSign,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import { useOrders } from '@/hooks/useOrders';
import { useTables } from '@/hooks/useTables';
import { useMenuItems, useMenuCategories } from '@/hooks/useMenu';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useToast } from '@/context/ToastContext';
import { TableQRGeneratorModal } from '@/components/bar/TableQRGeneratorModal';
import { DEFAULT_PRODUCT_IMAGE } from '@/services/cloudinaryService';
import type { Order, OrderItem, OrderStatus } from '@/types/bar';

const statusConfig: Record<
  OrderStatus,
  { label: string; color: string; icon: React.ReactNode }
> = {
  pendiente: {
    label: 'Pendiente',
    color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700',
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  en_preparacion: {
    label: 'En Preparación',
    color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 border-blue-300 dark:border-blue-700',
    icon: <ChefHat className="w-3.5 h-3.5" />,
  },
  listo: {
    label: 'Listo',
    color: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700',
    icon: <CheckCircle2 className="w-3.5 h-3.5" />,
  },
  entregado: {
    label: 'Entregado',
    color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-200 border-indigo-300 dark:border-indigo-700',
    icon: <Truck className="w-3.5 h-3.5" />,
  },
  pagado: {
    label: 'Pagado',
    color: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    icon: <CreditCard className="w-3.5 h-3.5" />,
  },
  cancelado: {
    label: 'Cancelado',
    color: 'bg-rose-100 dark:bg-rose-900/30 text-rose-800 dark:text-rose-200 border-rose-300 dark:border-rose-700',
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

const statusFlow: OrderStatus[] = ['pendiente', 'en_preparacion', 'listo', 'entregado', 'pagado'];

export const OrdersView: React.FC = () => {
  const { user } = useAuth();
  const { data: company } = useCompany(user?.companyId || null);
  const { success, error: toastError } = useToast();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  const { activeOrders, orders, isLoadingActive, createOrder, isCreating, setOrderStatus } =
    useOrders();
  const { tables } = useTables();
  const { categories } = useMenuCategories();
  const { items: menuItems } = useMenuItems();

  const [showAll, setShowAll] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [detailModal, setDetailModal] = useState<{ open: boolean; order: Order | null }>({
    open: false,
    order: null,
  });

  // Form state
  const [selectedTableId, setSelectedTableId] = useState('');
  const [orderDestination, setOrderDestination] = useState<'barra' | 'mesa'>('barra');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [orderNotes, setOrderNotes] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState('');
  const [modalPaymentMethod, setModalPaymentMethod] = useState<string>('Efectivo');

  // Quick Pay Modal state
  const [quickPayOrder, setQuickPayOrder] = useState<Order | null>(null);
  const [cardPaymentMethod, setCardPaymentMethod] = useState<string>('Efectivo');
  const [isSubmittingQuickPay, setIsSubmittingQuickPay] = useState(false);

  const displayedOrders = showAll ? orders : activeOrders;
  const isLoading = isLoadingActive;

  const totalItems = orderItems.reduce((sum, i) => sum + i.quantity, 0);
  const orderTotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const filteredMenuItems = selectedCatFilter
    ? menuItems.filter((m) => m.categoryId === selectedCatFilter && m.isAvailable)
    : menuItems.filter((m) => m.isAvailable);

  const addItemToOrder = (menuItem: { id?: string; name: string; price: number }) => {
    setOrderItems((prev) => {
      const existing = prev.find((i) => i.menuItemId === menuItem.id);
      if (existing) {
        return prev.map((i) =>
          i.menuItemId === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        { menuItemId: menuItem.id!, name: menuItem.name, price: menuItem.price, quantity: 1 },
      ];
    });
  };

  const removeItemFromOrder = (menuItemId: string) => {
    setOrderItems((prev) =>
      prev
        .map((i) => (i.menuItemId === menuItemId ? { ...i, quantity: i.quantity - 1 } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const handleCreateOrder = async (targetStatus: 'pendiente' | 'pagado' = 'pendiente') => {
    if (orderItems.length === 0) {
      toastError('Agrega al menos un producto al pedido.');
      return;
    }
    const finalTableId = orderDestination === 'barra' ? 'barra' : selectedTableId;
    if (orderDestination === 'mesa' && !selectedTableId) {
      toastError('Por favor selecciona una mesa del salón.');
      return;
    }
    const table = tables.find((t) => t.id === finalTableId);
    const tableName =
      orderDestination === 'barra'
        ? '🍸 Barra / Mostrador'
        : table?.name || `Mesa ${finalTableId}`;

    try {
      await createOrder({
        tableId: finalTableId,
        tableName,
        status: targetStatus,
        items: orderItems,
        total: orderTotal,
        notes: orderNotes,
        paymentMethod: targetStatus === 'pagado' ? modalPaymentMethod : undefined,
        origin: 'pos',
        createdByUid: user?.uid || '',
        createdByName: user?.displayName || user?.email || '',
      });
      success(
        targetStatus === 'pagado'
          ? `¡Venta de $${orderTotal.toLocaleString('es-CO')} en Barra cobrada y registrada en caja!`
          : `¡Pedido creado para ${tableName}!`
      );
      setCreateModal(false);
      setOrderItems([]);
      setSelectedTableId('');
      setOrderNotes('');
      setOrderDestination('barra');
    } catch {
      toastError('Error al crear el pedido.');
    }
  };

  const handleConfirmQuickPay = async () => {
    if (!quickPayOrder?.id) return;
    setIsSubmittingQuickPay(true);
    try {
      await setOrderStatus({
        id: quickPayOrder.id,
        status: 'pagado',
        extraData: {
          paymentMethod: cardPaymentMethod,
          paidAt: new Date().toISOString(),
        },
      });
      success(`¡Cobro de $${quickPayOrder.total.toLocaleString('es-CO')} registrado con éxito en Caja!`);
      setQuickPayOrder(null);
    } catch {
      toastError('Error al registrar el cobro.');
    } finally {
      setIsSubmittingQuickPay(false);
    }
  };

  const handleAdvanceStatus = async (order: Order) => {
    const idx = statusFlow.indexOf(order.status);
    if (idx < 0 || idx >= statusFlow.length - 1) return;
    const next = statusFlow[idx + 1];
    try {
      await setOrderStatus({ id: order.id!, status: next });
      success(`Pedido actualizado a: ${statusConfig[next].label}`);
    } catch {
      toastError('Error al actualizar el estado.');
    }
  };

  const handleCancel = async (order: Order) => {
    if (!confirm('¿Cancelar este pedido?')) return;
    try {
      await setOrderStatus({ id: order.id!, status: 'cancelado' });
      success('Pedido cancelado.');
    } catch {
      toastError('Error al cancelar el pedido.');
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
            <ClipboardList className="w-6 h-6 text-indigo-500" />
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Pedidos
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Gestiona los pedidos de tus clientes en tiempo real
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <Button
            variant="outline"
            onClick={() => setQrModalOpen(true)}
            icon={<QrCode className="w-4 h-4 text-indigo-400" />}
            className="flex-1 sm:flex-initial text-xs py-2 min-h-[38px] active:scale-95"
          >
            QR de Mesas
          </Button>
          <Button
            variant="secondary"
            onClick={() => setShowAll((v) => !v)}
            icon={<RotateCcw className="w-4 h-4" />}
            className="flex-1 sm:flex-initial text-xs py-2 min-h-[38px] active:scale-95"
          >
            {showAll ? 'Ver activos' : 'Actualizar'}
          </Button>
          <Button
            onClick={() => setCreateModal(true)}
            icon={<Plus className="w-4 h-4" />}
            className="w-full sm:w-auto text-xs py-2 min-h-[38px] font-bold active:scale-95"
          >
            + Nuevo Pedido
          </Button>
        </div>
      </div>

      {/* Orders list */}
      {displayedOrders.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-slate-500 dark:text-slate-400">
            <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-semibold">
              {showAll ? 'Sin pedidos en el historial' : 'No hay pedidos activos'}
            </p>
            <p className="text-sm mt-1">Crea un nuevo pedido para comenzar.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayedOrders.map((order) => {
            const cfg = statusConfig[order.status];
            const nextStatus = statusFlow[statusFlow.indexOf(order.status) + 1];
            return (
              <Card key={order.id} className="flex flex-col">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base">{order.tableName}</CardTitle>
                      <CardDescription className="text-xs mt-0.5">
                        {order.items.length} ítem(s) — Total:{' '}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          ${order.total.toLocaleString('es-CO')}
                        </strong>
                      </CardDescription>
                    </div>
                    <span
                      className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full border ${cfg.color}`}
                    >
                      {cfg.icon} {cfg.label}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-3">
                  {/* Items summary */}
                  <div className="space-y-1">
                    {order.items.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex justify-between text-xs text-slate-700 dark:text-slate-300">
                        <span>
                          {item.quantity}× {item.name}
                        </span>
                        <span className="text-slate-500">${(item.price * item.quantity).toLocaleString('es-CO')}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-xs text-slate-400">+{order.items.length - 3} más...</p>
                    )}
                  </div>

                  {order.notes && (
                    <p className="text-xs italic text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2">
                      Nota: {order.notes}
                    </p>
                  )}

                  {/* Actions */}
                  {order.status !== 'pagado' && order.status !== 'cancelado' && (
                    <div className="flex gap-2 mt-auto pt-2 border-t border-slate-100 dark:border-slate-800">
                      {nextStatus && (
                        <Button
                          size="sm"
                          onClick={() => handleAdvanceStatus(order)}
                          icon={statusConfig[nextStatus].icon}
                          className="flex-1 py-2 text-xs font-semibold min-h-[38px] active:scale-95"
                        >
                          {statusConfig[nextStatus].label}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        onClick={() => {
                          setQuickPayOrder(order);
                          setCardPaymentMethod('Efectivo');
                        }}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white min-h-[38px] px-3 active:scale-95 text-xs font-bold shadow-xs shadow-emerald-600/30"
                        icon={<DollarSign className="w-3.5 h-3.5" />}
                      >
                        Cobrar
                      </Button>
                      {isAdmin && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleCancel(order)}
                          className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 min-h-[38px] px-2.5 active:scale-95"
                          icon={<XCircle className="w-3.5 h-3.5" />}
                          title="Cancelar pedido"
                        >
                          <span className="hidden sm:inline">Cancelar</span>
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Order Modal */}
      <Modal
        isOpen={createModal}
        onClose={() => {
          setCreateModal(false);
          setOrderItems([]);
          setSelectedTableId('');
          setOrderNotes('');
          setOrderDestination('barra');
        }}
        title="Nuevo Pedido"
        description="Selecciona barra o mesa, agrega productos y cobra de inmediato o deja la orden abierta."
      >
        <div className="space-y-4">
          {/* Order Destination Selector: Barra vs Mesa */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Destino del Pedido
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setOrderDestination('barra');
                  setSelectedTableId('barra');
                }}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  orderDestination === 'barra'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/30'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>🍸 Barra / Mostrador</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOrderDestination('mesa');
                  setSelectedTableId(tables[0]?.id || '');
                }}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  orderDestination === 'mesa'
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/30'
                    : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span>🍽️ Mesa de Salón</span>
              </button>
            </div>
          </div>

          {/* Table select if mesa */}
          {orderDestination === 'mesa' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Selecciona la Mesa
              </label>
              <select
                value={selectedTableId}
                onChange={(e) => setSelectedTableId(e.target.value)}
                className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none cursor-pointer"
                required
              >
                <option value="">Selecciona una mesa</option>
                {tables.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Category filter */}
          <div className="flex gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setSelectedCatFilter('')}
              className={`text-xs px-2.5 py-1 rounded-full border transition cursor-pointer ${
                !selectedCatFilter
                  ? 'bg-indigo-600 text-white border-indigo-600 font-semibold'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              Todos ({menuItems.length})
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCatFilter(c.id!)}
                className={`text-xs px-2.5 py-1 rounded-full border transition cursor-pointer ${
                  selectedCatFilter === c.id
                    ? 'bg-indigo-600 text-white border-indigo-600 font-semibold'
                    : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Menu items with thumbnails */}
          <div className="max-h-56 overflow-y-auto space-y-1.5 border border-slate-200 dark:border-slate-700/80 rounded-xl p-2 bg-slate-50/50 dark:bg-slate-950/40">
            {filteredMenuItems.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">Sin productos disponibles en esta categoría</p>
            ) : (
              filteredMenuItems.map((item) => {
                const inOrder = orderItems.find((i) => i.menuItemId === item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition gap-2.5 shadow-xs"
                  >
                    {/* Thumbnail Image */}
                    <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 overflow-hidden shrink-0">
                      <img
                        src={item.imageUrl || DEFAULT_PRODUCT_IMAGE}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {item.name}
                      </p>
                      <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        ${item.price.toLocaleString('es-CO')}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {inOrder && (
                        <>
                          <button
                            type="button"
                            onClick={() => removeItemFromOrder(item.id!)}
                            className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-rose-100 dark:hover:bg-rose-900/50 hover:text-rose-600 transition active:scale-95 cursor-pointer"
                            aria-label="Disminuir"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-slate-900 dark:text-white font-mono">
                            {inOrder.quantity}
                          </span>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => addItemToOrder(item)}
                        className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm font-bold hover:bg-indigo-500 transition active:scale-95 cursor-pointer shadow-xs shadow-indigo-600/30"
                        aria-label="Aumentar"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Order summary */}
          {orderItems.length > 0 && (
            <div className="bg-slate-100/80 dark:bg-slate-800/60 rounded-xl p-3 text-xs space-y-1.5 border border-slate-200 dark:border-slate-700/60">
              <div className="flex justify-between items-center font-bold text-slate-900 dark:text-white pb-1 border-b border-slate-200 dark:border-slate-700">
                <span>Resumen: {totalItems} ítem(s)</span>
                <span className="text-indigo-600 dark:text-indigo-400">
                  {orderDestination === 'barra' ? '🍸 Venta en Barra' : `🍽️ ${tables.find(t => t.id === selectedTableId)?.name || 'Mesa'}`}
                </span>
              </div>
              {orderItems.map((i) => (
                <div key={i.menuItemId} className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span className="truncate pr-2">
                    {i.quantity}× {i.name}
                  </span>
                  <span className="shrink-0 font-medium">${(i.price * i.quantity).toLocaleString('es-CO')}</span>
                </div>
              ))}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-1.5 flex justify-between font-extrabold text-sm text-slate-900 dark:text-white">
                <span>Total a Pagar</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-black">
                  ${orderTotal.toLocaleString('es-CO')}
                </span>
              </div>
            </div>
          )}

          {/* Payment Method Selector for Direct Checkout */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Método de Pago (para cobro inmediato)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Efectivo', label: '💵 Efectivo' },
                { id: 'Transferencia', label: '📱 Nequi / Transf.' },
                { id: 'Tarjeta', label: '💳 Datáfono' },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModalPaymentMethod(m.id)}
                  className={`py-1.5 px-2 rounded-lg border text-xs font-semibold text-center transition cursor-pointer ${
                    modalPaymentMethod === m.id
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            value={orderNotes}
            onChange={(e) => setOrderNotes(e.target.value)}
            placeholder="Notas del pedido (opcional)..."
            rows={2}
            className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none resize-none"
          />

          {/* Modal Action Buttons: Crear Pedido vs Cobrar Ahora */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setCreateModal(false);
                setOrderItems([]);
                setSelectedTableId('');
                setOrderNotes('');
                setOrderDestination('barra');
              }}
              className="sm:order-1 text-xs"
            >
              Cancelar
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={() => handleCreateOrder('pendiente')}
              disabled={isCreating || orderItems.length === 0}
              className="flex-1 sm:order-2 text-xs py-2.5 font-bold"
            >
              Crear Pedido (${orderTotal.toLocaleString('es-CO')})
            </Button>

            <Button
              type="button"
              onClick={() => handleCreateOrder('pagado')}
              disabled={isCreating || orderItems.length === 0}
              className="flex-1 sm:order-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs py-2.5 font-bold shadow-md shadow-emerald-600/20 active:scale-95"
              icon={<DollarSign className="w-4 h-4" />}
            >
              ⚡ Cobrar Ahora (${orderTotal.toLocaleString('es-CO')})
            </Button>
          </div>
        </div>
      </Modal>

      {/* Quick Pay Modal for Existing Orders */}
      <Modal
        isOpen={!!quickPayOrder}
        onClose={() => setQuickPayOrder(null)}
        title="Cobrar Pedido"
        description={`Registrar cobro para ${quickPayOrder?.tableName || 'el pedido'}`}
      >
        {quickPayOrder && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex justify-between items-center">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total a Cobrar</p>
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  ${quickPayOrder.total.toLocaleString('es-CO')}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {quickPayOrder.items.length} productos • {quickPayOrder.tableName}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>

            {/* Payment method selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Selecciona Método de Pago
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'Efectivo', label: '💵 Efectivo' },
                  { id: 'Transferencia', label: '📱 Nequi / Transf.' },
                  { id: 'Tarjeta', label: '💳 Datáfono' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setCardPaymentMethod(m.id)}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center justify-center text-center gap-1 transition-all cursor-pointer ${
                      cardPaymentMethod === m.id
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setQuickPayOrder(null)}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleConfirmQuickPay}
                isLoading={isSubmittingQuickPay}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5"
                icon={<DollarSign className="w-4 h-4" />}
              >
                Confirmar Cobro (${quickPayOrder.total.toLocaleString('es-CO')})
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Detail Modal */}
      <Modal
        isOpen={detailModal.open}
        onClose={() => setDetailModal({ open: false, order: null })}
        title="Detalle del Pedido"
      >
        {detailModal.order && (
          <div className="space-y-3 text-sm">
            <p>
              <strong>Mesa:</strong> {detailModal.order.tableName}
            </p>
            <p>
              <strong>Estado:</strong>{' '}
              {statusConfig[detailModal.order.status].label}
            </p>
            <p>
              <strong>Total:</strong> ${detailModal.order.total.toLocaleString('es-CO')}
            </p>
          </div>
        )}
      </Modal>

      {/* Table QR Generator Modal */}
      <TableQRGeneratorModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        companyId={user?.companyId || ''}
        companyName={company?.name || 'Mi Establecimiento'}
        companyTag={company?.companyTag || company?.slug || ''}
        initialTableCount={tables.length || 10}
      />
    </div>
  );
};

export default OrdersView;
