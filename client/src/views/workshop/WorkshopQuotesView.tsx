import React, { useState } from 'react';
import {
  FileText,
  Search,
  MessageCircle,
  Truck,
  Wrench,
  Trash2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  useWorkshopQuotes,
  useUpdateWorkshopQuoteStatus,
  useDeleteWorkshopQuote,
  useCreateWorkOrder,
} from '@/hooks/useWorkshop';
import type { WorkshopQuote, QuoteStatus } from '@/types/workshop';

export const WorkshopQuotesView: React.FC = () => {
  const { user } = useAuth();
  const companyId = user?.companyId || '';

  const { data: quotes = [] } = useWorkshopQuotes(companyId);
  const updateStatusMutation = useUpdateWorkshopQuoteStatus();
  const deleteQuoteMutation = useDeleteWorkshopQuote();
  const createOrderMutation = useCreateWorkOrder();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const handleStatusChange = async (id: string, status: QuoteStatus) => {
    await updateStatusMutation.mutateAsync({ companyId, id, status });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Deseas eliminar esta solicitud de cotización?')) {
      await deleteQuoteMutation.mutateAsync({ companyId, id });
    }
  };

  const handleConvertToWorkOrder = async (quote: WorkshopQuote) => {
    if (
      window.confirm(
        `¿Deseas convertir la cotización de ${quote.client_name} en una orden de trabajo activa en Patio?`
      )
    ) {
      await createOrderMutation.mutateAsync({
        companyId,
        data: {
          cliente: quote.client_name,
          telefono: quote.phone,
          placa: quote.plate || 'SIN-PLACA',
          marca: quote.vehicle_type?.split(' ')[0] || 'Kenworth',
          linea: quote.vehicle_type?.split(' ').slice(1).join(' ') || 'Pesado',
          color: 'A definir',
          descripcion: `${quote.service}: ${quote.details || 'Sin detalles'}`,
          estado: 'Ingreso',
          costo_mano_obra: 1200000,
          costo_repuestos: 0,
          costo_total: 1200000,
          items: [],
        },
      });
      await updateStatusMutation.mutateAsync({
        companyId,
        id: quote.id,
        status: 'convertida',
      });
    }
  };

  const filteredQuotes = quotes.filter((q) => {
    const matchesSearch =
      q.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (q.plate && q.plate.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (q.vehicle_type && q.vehicle_type.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (q.service && q.service.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
            <FileText className="w-4 h-4" />
            <span>Pipeline Comercial de Taller</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Cotizaciones & Solicitudes Web</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Solicitudes de bompers, viseras y modificaciones recibidas desde la página web y clientes directos.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por cliente, placa, vehículo..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['all', 'nueva', 'contactado', 'convertida', 'descartada'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer capitalize ${
                statusFilter === st
                  ? 'bg-amber-500 text-slate-950 font-black'
                  : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:text-white'
              }`}
            >
              {st === 'all' ? 'Todas' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Quotes Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredQuotes.length > 0 ? (
          filteredQuotes.map((quote) => {
            const cleanPhone = quote.phone.replace(/\D/g, '');
            return (
              <div
                key={quote.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-amber-500/40 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-1.5 ${
                          quote.status === 'nueva'
                            ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                            : quote.status === 'contactado'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : quote.status === 'convertida'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                        }`}
                      >
                        {quote.status}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {quote.client_name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {quote.city || 'Ciudad no especificada'}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDelete(quote.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Eliminar cotización"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-100 dark:border-slate-800/80 text-xs space-y-1.5">
                    <p className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-amber-500" />
                      <span>{quote.vehicle_type}</span>
                      {quote.plate && (
                        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-black/40 text-amber-400 ml-1">
                          {quote.plate}
                        </span>
                      )}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 font-semibold">
                      {quote.service}
                    </p>
                    {quote.details && (
                      <p className="text-slate-500 dark:text-slate-400 text-[11px] italic">
                        "{quote.details}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <a
                      href={`https://wa.me/${cleanPhone}?text=Hola%20${encodeURIComponent(
                        quote.client_name
                      )},%20te%20escribimos%20de%20Mellos%20Truck%20respecto%20a%20tu%20cotizaci%C3%B3n%20para%20${encodeURIComponent(
                        quote.vehicle_type || ''
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (quote.status === 'nueva') {
                          handleStatusChange(quote.id, 'contactado');
                        }
                      }}
                      className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Contactar WhatsApp</span>
                    </a>

                    <div className="flex items-center gap-1">
                      {quote.status !== 'convertida' && (
                        <button
                          onClick={() => handleConvertToWorkOrder(quote)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-slate-950 font-bold text-[10px] uppercase tracking-wider transition flex items-center gap-1"
                          title="Convertir a Orden en Patio"
                        >
                          <Wrench className="w-3 h-3" />
                          <span>A Patio</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-16 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            No hay cotizaciones registradas en este estado.
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkshopQuotesView;
