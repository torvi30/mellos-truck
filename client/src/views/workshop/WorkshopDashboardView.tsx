import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import {
  useWorkOrders,
  useWorkshopParts,
  useWorkshopQuotes,
  useShowroomProjects,
} from '@/hooks/useWorkshop';
import {
  Wrench,
  Sparkles,
  FileText,
  AlertTriangle,
  ArrowUpRight,
  Truck,
  CheckCircle2,
  DollarSign,
  Activity,
} from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';

const BRAND_BAR_COLORS: Record<string, string> = {
  Kenworth: 'bg-amber-500',
  Mack: 'bg-orange-500',
  Peterbilt: 'bg-emerald-500',
  Freightliner: 'bg-cyan-500',
  International: 'bg-purple-500',
  Otros: 'bg-slate-500',
};

const STAGE_COLORS: Record<string, string> = {
  Ingreso: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
  Taller: 'text-amber-400 bg-amber-500/15 border-amber-500/30',
  Pintura: 'text-purple-400 bg-purple-500/15 border-purple-500/30',
  Terminado: 'text-emerald-400 bg-emerald-500/15 border-emerald-500/30',
  Entregado: 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30',
};

export const WorkshopDashboardView: React.FC = () => {
  const { user } = useAuth();
  const companyId = user?.companyId || null;
  const { data: company } = useCompany(companyId);

  const { data: orders = [], isLoading: loadingOrders } = useWorkOrders(companyId);
  const { data: parts = [], isLoading: loadingParts } = useWorkshopParts(companyId);
  const { data: quotes = [], isLoading: loadingQuotes } = useWorkshopQuotes(companyId);
  const { data: showrooms = [], isLoading: loadingShowrooms } = useShowroomProjects(companyId);

  const isLoading = loadingOrders || loadingParts || loadingQuotes || loadingShowrooms;

  const adminName = user?.displayName || user?.email?.split('@')[0] || 'Administrador';

  // Financial calculations
  const totalRev = orders.reduce((sum, o) => sum + (Number(o.costo_total) || 0), 0);
  const laborRev = orders.reduce((sum, o) => sum + (Number(o.costo_mano_obra) || 0), 0);
  const partsRev = orders.reduce((sum, o) => sum + (Number(o.costo_repuestos) || 0), 0);
  const avgTicket = orders.length > 0 ? Math.round(totalRev / orders.length) : 0;

  // Stock alert calculation
  const lowStockCount = parts.filter(
    (p) => Number(p.stock) <= Number(p.min_stock_alert ?? 3)
  ).length;

  // Brand stats calculation
  const brandCounts: Record<string, number> = {};
  orders.forEach((o) => {
    const b = o.marca || 'Kenworth';
    brandCounts[b] = (brandCounts[b] || 0) + 1;
  });
  const totalB = orders.length || 1;
  const brandList = Object.entries(brandCounts)
    .map(([brand, count]) => ({
      brand,
      count,
      pct: Math.round((count / totalB) * 100),
    }))
    .sort((a, b) => b.count - a.count);

  // Stage distribution
  const stages = ['Ingreso', 'Taller', 'Pintura', 'Terminado', 'Entregado'];
  const stageList = stages.map((st) => {
    const count = orders.filter((o) => o.estado === st).length;
    return {
      stage: st,
      count,
      pct: totalB > 0 ? Math.round((count / totalB) * 100) : 0,
    };
  });

  // Efficiency
  const delivered = orders.filter((o) => o.estado === 'Entregado').length;
  const ready = orders.filter((o) => o.estado === 'Terminado').length;
  const completionRate = orders.length > 0 ? Math.round((delivered / orders.length) * 100) : 0;

  // Recent active orders in patio
  const activeOrders = orders.filter((o) => !o.archivado).slice(0, 5);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-slate-400">
        <Spinner size="lg" className="text-amber-500" />
        <span className="text-xs uppercase tracking-wider text-slate-500 font-medium">
          Cargando métricas de patio y container...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Header de Bienvenida y Acciones Rápidas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
            Centro de Mando & Control Financiero • {company?.name || 'Taller Pesado'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Resumen General de Operaciones
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Bienvenido, <strong className="text-slate-200">{adminName}</strong>. Estado operativo y
            financiero de patio y container en tiempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/dashboard/workshop-patio"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition"
          >
            <Wrench className="w-4 h-4" />
            <span>Tablero Taller</span>
          </Link>
          <Link
            to="/dashboard/workshop-vehicles"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-carbon-850 text-slate-200 border border-white/10 hover:text-white hover:bg-carbon-800 transition"
          >
            <Truck className="w-4 h-4 text-amber-400" />
            <span>Flota de Mulas</span>
          </Link>
        </div>
      </div>

      {/* 2. Tarjetas KPI Principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Órdenes en Patio */}
        <div className="p-5 rounded-2xl bg-carbon-900 border border-white/10 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Wrench className="w-5 h-5" />
            </div>
            <Link
              to="/dashboard/workshop-patio"
              className="text-slate-500 hover:text-amber-400 transition"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Órdenes en Patio
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black text-white font-mono">{orders.length}</span>
            <span className="text-xs text-amber-400 font-bold">Activas</span>
          </div>
          <div className="w-full bg-carbon-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: '75%' }} />
          </div>
        </div>

        {/* Proyectos Showroom */}
        <div className="p-5 rounded-2xl bg-carbon-900 border border-white/10 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <Link
              to="/dashboard/workshop-showroom"
              className="text-slate-500 hover:text-purple-400 transition"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Showroom 4K
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black text-white font-mono">{showrooms.length}</span>
            <span className="text-xs text-purple-400 font-bold">Proyectos</span>
          </div>
          <div className="w-full bg-carbon-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-purple-500 h-full rounded-full" style={{ width: '60%' }} />
          </div>
        </div>

        {/* Cotizaciones Web */}
        <div className="p-5 rounded-2xl bg-carbon-900 border border-white/10 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <FileText className="w-5 h-5" />
            </div>
            <Link
              to="/dashboard/workshop-quotes"
              className="text-slate-500 hover:text-sky-400 transition"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Cotizaciones Web
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black text-white font-mono">{quotes.length}</span>
            <span className="text-xs text-sky-400 font-bold">Inbound</span>
          </div>
          <div className="w-full bg-carbon-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-sky-500 h-full rounded-full" style={{ width: '45%' }} />
          </div>
        </div>

        {/* Alerta Stock Container */}
        <div className="p-5 rounded-2xl bg-carbon-900 border border-white/10 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <Link
              to="/dashboard/workshop-inventory"
              className="text-slate-500 hover:text-rose-400 transition"
            >
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Alerta Stock Container
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-black text-white font-mono">{lowStockCount}</span>
            <span className="text-xs text-rose-400 font-bold">Repuestos Críticos</span>
          </div>
          <div className="w-full bg-carbon-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div
              className={`h-full rounded-full ${lowStockCount > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}
              style={{ width: lowStockCount > 0 ? '80%' : '100%' }}
            />
          </div>
        </div>
      </div>

      {/* 3. Panel Financiero y Eficiencia Operativa */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desglose Financiero */}
        <div className="lg:col-span-8 p-6 rounded-3xl bg-carbon-900 border border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-amber-500" />
              <h2 className="text-base font-black text-white uppercase tracking-wider">
                Métricas Financieras del Taller
              </h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400 uppercase bg-carbon-950 px-2.5 py-1 rounded-lg border border-white/5">
              COP • Moneda Oficial
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-carbon-950 border border-white/5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Facturación Total Patio
              </span>
              <p className="text-xl sm:text-2xl font-black text-amber-400 font-mono mt-1">
                ${totalRev.toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-500 mt-1 block">Todas las órdenes</span>
            </div>

            <div className="p-4 rounded-2xl bg-carbon-950 border border-white/5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Mano de Obra
              </span>
              <p className="text-xl sm:text-2xl font-black text-emerald-400 font-mono mt-1">
                ${laborRev.toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-500 mt-1 block">Pailería, soldadura, pintura</span>
            </div>

            <div className="p-4 rounded-2xl bg-carbon-950 border border-white/5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Repuestos Consumidos
              </span>
              <p className="text-xl sm:text-2xl font-black text-sky-400 font-mono mt-1">
                ${partsRev.toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-500 mt-1 block">Accesorios & acero inox</span>
            </div>

            <div className="p-4 rounded-2xl bg-carbon-950 border border-white/5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Ticket Promedio
              </span>
              <p className="text-xl sm:text-2xl font-black text-purple-400 font-mono mt-1">
                ${avgTicket.toLocaleString()}
              </p>
              <span className="text-[10px] text-slate-500 mt-1 block">Por tractomula atendida</span>
            </div>
          </div>

          {/* Marcas de Mulas Atendidas */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="uppercase tracking-wider">Distribución por Marcas de Mulas</span>
              <span className="text-slate-500 font-mono">{orders.length} Mulas Totales</span>
            </div>

            <div className="space-y-2">
              {brandList.map((item) => (
                <div key={item.brand} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">{item.brand}</span>
                    <span className="text-slate-400 font-mono">
                      {item.count} mulas ({item.pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-carbon-950 h-2 rounded-full overflow-hidden border border-white/5">
                    <div
                      className={`h-full rounded-full ${BRAND_BAR_COLORS[item.brand] || 'bg-amber-500'}`}
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Eficiencia Operativa y Etapas */}
        <div className="lg:col-span-4 p-6 rounded-3xl bg-carbon-900 border border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-black text-white uppercase tracking-wider">
                Eficiencia de Patio
              </h2>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-carbon-950 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Tasa de Cumplimiento
                </span>
                <span className="text-2xl font-black text-emerald-400 font-mono">
                  {completionRate}%
                </span>
              </div>
              <CheckCircle2 className="w-8 h-8 text-emerald-400/40" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-carbon-950 border border-white/5">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">
                  Listas Despacho
                </span>
                <span className="text-lg font-black text-white font-mono">{ready}</span>
              </div>
              <div className="p-3 rounded-xl bg-carbon-950 border border-white/5">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">
                  Entregadas
                </span>
                <span className="text-lg font-black text-cyan-400 font-mono">{delivered}</span>
              </div>
            </div>

            {/* Embudo de Etapas */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Mulas por Etapa Operativa
              </span>
              <div className="space-y-1.5">
                {stageList.map((st) => (
                  <div
                    key={st.stage}
                    className="flex items-center justify-between p-2 rounded-lg bg-carbon-950 border border-white/5 text-xs"
                  >
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        STAGE_COLORS[st.stage] || 'text-slate-400'
                      }`}
                    >
                      {st.stage}
                    </span>
                    <span className="font-mono text-white font-bold">{st.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Tabla de Órdenes Recientes en Patio */}
      <div className="p-6 rounded-3xl bg-carbon-900 border border-white/10 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-black text-white uppercase tracking-wider">
              Órdenes Activas en Patio
            </h2>
          </div>
          <Link
            to="/dashboard/workshop-patio"
            className="text-xs font-bold text-amber-400 hover:text-amber-300 transition flex items-center gap-1 uppercase tracking-wider"
          >
            <span>Ver Tablero Completo</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {activeOrders.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Truck className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-xs">No hay órdenes activas registradas en el patio actualmente.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-carbon-950 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="p-3 rounded-l-xl">Placa & Vehículo</th>
                  <th className="p-3">Cliente</th>
                  <th className="p-3">Etapa</th>
                  <th className="p-3">Avance</th>
                  <th className="p-3">Total COP</th>
                  <th className="p-3 rounded-r-xl text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {activeOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-carbon-850/50 transition">
                    <td className="p-3 font-mono font-bold text-white flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        {ord.placa}
                      </span>
                      <span className="text-slate-300">{ord.marca || 'Kenworth'}</span>
                    </td>
                    <td className="p-3 text-slate-300">{ord.cliente}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          STAGE_COLORS[ord.estado] || 'text-slate-400'
                        }`}
                      >
                        {ord.estado}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-carbon-950 h-1.5 rounded-full overflow-hidden border border-white/5">
                          <div
                            className="bg-amber-500 h-full rounded-full"
                            style={{ width: `${ord.progreso ?? 20}%` }}
                          />
                        </div>
                        <span className="font-mono text-slate-400 text-[10px]">
                          {ord.progreso ?? 20}%
                        </span>
                      </div>
                    </td>
                    <td className="p-3 font-mono font-bold text-amber-400">
                      ${Number(ord.costo_total || 0).toLocaleString()}
                    </td>
                    <td className="p-3 text-right">
                      <Link
                        to="/dashboard/workshop-patio"
                        className="px-2.5 py-1 rounded-lg bg-carbon-800 hover:bg-amber-500 hover:text-carbon-950 text-slate-200 font-bold transition inline-flex items-center gap-1"
                      >
                        <span>Abrir</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
export default WorkshopDashboardView;
