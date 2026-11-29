import React, { useState } from 'react';
import {
  Wrench,
  Plus,
  Search,
  Truck,
  Sparkles,
  MessageCircle,
  Package,
  Trash2,
  ExternalLink,
  Receipt,
  ChevronRight,
  ChevronLeft,
  ClipboardCheck,
  Paintbrush,
  Download,
  Database,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import {
  useWorkOrders,
  useWorkshopParts,
  useCreateWorkOrder,
  useUpdateWorkOrder,
  useUpdateWorkOrderStage,
  useDeleteWorkOrder,
  useSeedWorkshopData,
} from '@/hooks/useWorkshop';
import { WorkOrderModal } from '@/components/workshop/WorkOrderModal';
import { InvoiceModal } from '@/components/workshop/InvoiceModal';
import type { WorkOrder, WorkOrderStage } from '@/types/workshop';
import { WORKSHOP_STAGES } from '@/types/workshop';

const STAGE_CONFIG: Record<
  WorkOrderStage,
  {
    title: string;
    subtitle: string;
    borderTop: string;
    headerBg: string;
    badgeBg: string;
    dotColor: string;
    icon: any;
    progress: number;
  }
> = {
  Ingreso: {
    title: 'INGRESO',
    subtitle: 'Diagnóstico & Desarme',
    borderTop: 'border-t-sky-500',
    headerBg: 'bg-sky-500/10',
    badgeBg: 'bg-sky-500/20 text-sky-400 border-sky-500/40',
    dotColor: 'bg-sky-400',
    icon: ClipboardCheck,
    progress: 20,
  },
  Taller: {
    title: 'TALLER',
    subtitle: 'Pailería & Acero Inox',
    borderTop: 'border-t-amber-500',
    headerBg: 'bg-amber-500/10',
    badgeBg: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
    dotColor: 'bg-amber-400',
    icon: Wrench,
    progress: 45,
  },
  Pintura: {
    title: 'PINTURA',
    subtitle: 'Poliuretano & Brillo',
    borderTop: 'border-t-purple-500',
    headerBg: 'bg-purple-500/10',
    badgeBg: 'bg-purple-500/20 text-purple-400 border-purple-500/40',
    dotColor: 'bg-purple-400',
    icon: Paintbrush,
    progress: 70,
  },
  Terminado: {
    title: 'TERMINADO',
    subtitle: 'Control Calidad & Showroom',
    borderTop: 'border-t-emerald-500',
    headerBg: 'bg-emerald-500/10',
    badgeBg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
    dotColor: 'bg-emerald-400',
    icon: Sparkles,
    progress: 90,
  },
  Entregado: {
    title: 'ENTREGADO',
    subtitle: 'Despachada a Ruta',
    borderTop: 'border-t-cyan-500',
    headerBg: 'bg-cyan-500/10',
    badgeBg: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40',
    dotColor: 'bg-cyan-400',
    icon: Truck,
    progress: 100,
  },
};

export const WorkshopKanbanView: React.FC = () => {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const { data: company } = useCompany(companyId);

  const { data: orders = [] } = useWorkOrders(companyId);
  const { data: parts = [] } = useWorkshopParts(companyId);

  const createOrderMutation = useCreateWorkOrder();
  const updateOrderMutation = useUpdateWorkOrder();
  const updateStageMutation = useUpdateWorkOrderStage();
  const deleteOrderMutation = useDeleteWorkOrder();
  const seedMutation = useSeedWorkshopData();

  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<WorkOrder | null>(null);
  const [invoiceOrder, setInvoiceOrder] = useState<WorkOrder | null>(null);

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    return (
      o.placa.toLowerCase().includes(q) ||
      o.cliente.toLowerCase().includes(q) ||
      o.marca.toLowerCase().includes(q) ||
      o.linea.toLowerCase().includes(q)
    );
  });

  const handleStageChange = async (orderId: string, currentStage: WorkOrderStage, direction: 'next' | 'prev') => {
    const idx = WORKSHOP_STAGES.indexOf(currentStage);
    const targetIdx = direction === 'next' ? idx + 1 : idx - 1;
    if (targetIdx >= 0 && targetIdx < WORKSHOP_STAGES.length) {
      const nextStage = WORKSHOP_STAGES[targetIdx];
      await updateStageMutation.mutateAsync({
        companyId,
        id: orderId,
        estado: nextStage,
      });
    }
  };

  const handleDelete = async (orderId: string) => {
    if (window.confirm('¿Seguro que deseas eliminar esta orden de trabajo de patio?')) {
      await deleteOrderMutation.mutateAsync({ companyId, id: orderId });
    }
  };

  const handleSaveOrder = async (orderData: any) => {
    if (editingOrder) {
      await updateOrderMutation.mutateAsync({
        companyId,
        id: editingOrder.id,
        data: orderData,
      });
    } else {
      await createOrderMutation.mutateAsync({
        companyId,
        data: orderData,
      });
    }
  };

  const handleSeedData = async () => {
    if (window.confirm('¿Deseas poblar el patio con órdenes y repuestos de demostración?')) {
      await seedMutation.mutateAsync(companyId);
    }
  };

  const handleExportCsv = () => {
    if (orders.length === 0) return;
    const headers = ['ID', 'Placa', 'Cliente', 'Telefono', 'Marca', 'Linea', 'Estado', 'Mano_Obra', 'Repuestos', 'Total', 'Fecha_Ingreso'];
    const rows = orders.map((o) => [
      o.id,
      o.placa,
      `"${o.cliente.replace(/"/g, '""')}"`,
      o.telefono,
      o.marca,
      o.linea,
      o.estado,
      o.costo_mano_obra,
      o.costo_repuestos,
      o.costo_total,
      o.fecha_ingreso || '',
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `patio_ordenes_${company?.companyTag || 'taller'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const companyTag = company?.companyTag || company?.slug || '';

  return (
    <div className="space-y-6">
      {/* Top Banner & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
            <Wrench className="w-4 h-4" />
            <span>Módulo de Taller & Patio de Pesados</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Patio de Transformaciones (Kanban)</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Trazabilidad en tiempo real de mulas en patio, asignación de repuestos del container y facturación proforma.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {orders.length === 0 && (
            <button
              onClick={handleSeedData}
              disabled={seedMutation.isPending}
              className="px-3.5 py-2 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 font-bold text-xs flex items-center gap-1.5 border border-indigo-500/40 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{seedMutation.isPending ? 'Poblando...' : 'Poblar Demo'}</span>
            </button>
          )}

          <button
            onClick={handleExportCsv}
            disabled={orders.length === 0}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-1.5 border border-slate-700 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={() => {
              setEditingOrder(null);
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Orden</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Buscar por placa (ej: WTL-892), cliente, modelo..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 items-start">
        {WORKSHOP_STAGES.map((stageKey) => {
          const cfg = STAGE_CONFIG[stageKey];
          const stageOrders = filteredOrders.filter((o) => o.estado === stageKey);

          return (
            <div
              key={stageKey}
              className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 shadow-md flex flex-col min-h-[460px] ${cfg.borderTop} border-t-4`}
            >
              {/* Column Header */}
              <div className={`p-3.5 border-b border-slate-100 dark:border-slate-800/80 ${cfg.headerBg} rounded-t-xl flex items-center justify-between`}>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${cfg.dotColor}`} />
                  <div>
                    <h3 className="text-xs font-black tracking-wider uppercase text-slate-900 dark:text-white">
                      {cfg.title}
                    </h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                      {cfg.subtitle}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${cfg.badgeBg}`}>
                  {stageOrders.length}
                </span>
              </div>

              {/* Column Cards Container */}
              <div className="p-3 space-y-3 flex-1 overflow-y-auto max-h-[640px]">
                {stageOrders.length > 0 ? (
                  stageOrders.map((order) => {
                    const stageIdx = WORKSHOP_STAGES.indexOf(order.estado);
                    return (
                      <div
                        key={order.id}
                        className="rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 p-3.5 shadow-xs hover:border-amber-500/40 transition group"
                      >
                        {/* Card Header: Plate & Brand */}
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="px-2 py-0.5 rounded bg-black text-amber-400 font-mono font-black text-xs tracking-wider border border-amber-500/30">
                              {order.placa}
                            </span>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white mt-1.5 truncate max-w-[140px]">
                              {order.marca} {order.linea}
                            </h4>
                          </div>

                          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                            <button
                              onClick={() => setInvoiceOrder(order)}
                              title="Generar Factura Proforma"
                              className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-amber-500 hover:bg-slate-300 dark:hover:bg-slate-700 transition"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingOrder(order);
                                setModalOpen(true);
                              }}
                              title="Editar orden"
                              className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-white hover:bg-slate-300 dark:hover:bg-slate-700 transition"
                            >
                              <Wrench className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(order.id)}
                              title="Eliminar"
                              className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-500 hover:text-red-400 hover:bg-slate-300 dark:hover:bg-slate-700 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Client info */}
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium mt-1 truncate">
                          {order.cliente} • <span className="font-mono">{order.telefono}</span>
                        </p>

                        {/* Description */}
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                          {order.descripcion}
                        </p>

                        {/* Parts & Cost Summary */}
                        <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Package className="w-3 h-3" />
                            {order.items?.length || 0} repuestos
                          </span>
                          <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                            ${(order.costo_total || 0).toLocaleString()}
                          </span>
                        </div>

                        {/* Magic link share button */}
                        {companyTag && order.slug && (
                          <div className="mt-2.5 pt-2 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-[10px]">
                            <a
                              href={`https://wa.me/${order.telefono}?text=Hola%20${encodeURIComponent(
                                order.cliente
                              )},%20puedes%20hacer%20seguimiento%20en%20vivo%20a%20tu%20camión%20en:%20${window.location.origin}/${companyTag}/galeria/${order.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-bold"
                            >
                              <MessageCircle className="w-3 h-3" />
                              <span>Enviar WhatsApp</span>
                            </a>
                            <a
                              href={`/${companyTag}/galeria/${order.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-400 hover:text-white flex items-center gap-1"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}

                        {/* Stage Transition Steppers */}
                        <div className="mt-3 flex items-center justify-between gap-1 pt-2 border-t border-slate-200 dark:border-slate-800">
                          <button
                            disabled={stageIdx === 0}
                            onClick={() => handleStageChange(order.id, order.estado, 'prev')}
                            className="p-1 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white disabled:opacity-30 cursor-pointer"
                            title="Mover a etapa anterior"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[10px] font-bold text-slate-500 uppercase">
                            {cfg.progress}%
                          </span>
                          <button
                            disabled={stageIdx === WORKSHOP_STAGES.length - 1}
                            onClick={() => handleStageChange(order.id, order.estado, 'next')}
                            className="p-1 rounded bg-amber-500 text-slate-950 hover:brightness-110 disabled:opacity-30 cursor-pointer font-bold"
                            title="Avanzar etapa en patio"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-10 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-400 text-xs">
                    Sin vehículos en {cfg.title.toLowerCase()}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Work Order Create / Edit Modal */}
      <WorkOrderModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingOrder(null);
        }}
        onSave={handleSaveOrder}
        initialData={editingOrder}
        availableParts={parts}
      />

      {/* Proforma Invoice Modal */}
      <InvoiceModal
        isOpen={Boolean(invoiceOrder)}
        onClose={() => setInvoiceOrder(null)}
        order={invoiceOrder}
        company={company || null}
      />
    </div>
  );
};

export default WorkshopKanbanView;
