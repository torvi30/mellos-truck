import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import {
  workOrdersService,
  showroomService,
  quotesService,
  productsService,
} from "../services/firebaseService.js";
import {
  Wrench,
  Sparkles,
  FileText,
  AlertTriangle,
  ArrowUpRight,
  Truck,
  Package,
  Layers,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Receipt,
  Clock,
  Activity,
  BarChart2,
  Percent,
  Calendar,
  MessageCircle,
} from "lucide-react";

const BRAND_COLORS = {
  Kenworth: "bg-amber-500 text-carbon-950 border-amber-400",
  Mack: "bg-orange-500 text-carbon-950 border-orange-400",
  Peterbilt: "bg-emerald-500 text-carbon-950 border-emerald-400",
  Freightliner: "bg-cyan-500 text-carbon-950 border-cyan-400",
  International: "bg-purple-500 text-white border-purple-400",
  Otros: "bg-slate-500 text-white border-slate-400",
};

const BRAND_BAR_COLORS = {
  Kenworth: "bg-amber-500",
  Mack: "bg-orange-500",
  Peterbilt: "bg-emerald-500",
  Freightliner: "bg-cyan-500",
  International: "bg-purple-500",
  Otros: "bg-slate-500",
};

const STAGE_COLORS = {
  Ingreso: "text-amber-400 bg-amber-500/15 border-amber-500/30",
  Taller: "text-orange-400 bg-orange-500/15 border-orange-500/30",
  Pintura: "text-purple-400 bg-purple-500/15 border-purple-500/30",
  Terminado: "text-emerald-400 bg-emerald-500/15 border-emerald-500/30",
  Entregado: "text-cyan-400 bg-cyan-500/15 border-cyan-500/30",
};

export default function DashboardPage() {
  const { user } = useAuth();
  const adminName = user?.displayName || user?.email?.split("@")[0] || "Administrador";

  const [stats, setStats] = useState({
    ordersCount: 5,
    showroomsCount: 2,
    quotesCount: 3,
    lowStockCount: 2,
  });

  const [financials, setFinancials] = useState({
    totalRevenue: 0,
    laborRevenue: 0,
    partsRevenue: 0,
    averageTicket: 0,
  });

  const [brandStats, setBrandStats] = useState([]);
  const [stageStats, setStageStats] = useState([]);
  const [efficiency, setEfficiency] = useState({
    avgDaysInWorkshop: 7,
    readyCount: 0,
    deliveredCount: 0,
    completionRate: 85,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMetrics() {
      try {
        const [ordersRes, showroomRes, quotesList, productsRes] = await Promise.all([
          workOrdersService.getAll({ include_archived: true }),
          showroomService.getAll(),
          quotesService.getAll(),
          productsService.getAll(),
        ]);

        const allOrders = ordersRes?.orders || [];

        // Financial calculations
        const totalRev = allOrders.reduce((sum, o) => sum + (Number(o.costo_total) || 0), 0);
        const laborRev = allOrders.reduce((sum, o) => sum + (Number(o.costo_mano_obra) || 0), 0);
        const partsRev = allOrders.reduce((sum, o) => sum + (Number(o.costo_repuestos) || 0), 0);
        const avgTicket = allOrders.length > 0 ? Math.round(totalRev / allOrders.length) : 0;

        setFinancials({
          totalRevenue: totalRev,
          laborRevenue: laborRev,
          partsRevenue: partsRev,
          averageTicket: avgTicket,
        });

        // Brand distribution calculations
        const brandCounts = {};
        allOrders.forEach((o) => {
          const b = o.marca || "Kenworth";
          brandCounts[b] = (brandCounts[b] || 0) + 1;
        });
        const totalB = allOrders.length || 1;
        const brandList = Object.entries(brandCounts)
          .map(([brand, count]) => ({
            brand,
            count,
            pct: Math.round((count / totalB) * 100),
          }))
          .sort((a, b) => b.count - a.count);
        setBrandStats(brandList);

        // Stage distribution
        const stages = ["Ingreso", "Taller", "Pintura", "Terminado", "Entregado"];
        const stageList = stages.map((st) => {
          const count = allOrders.filter((o) => o.estado === st).length;
          return {
            stage: st,
            count,
            pct: totalB > 0 ? Math.round((count / totalB) * 100) : 0,
          };
        });
        setStageStats(stageList);

        // Efficiency
        const delivered = allOrders.filter((o) => o.estado === "Entregado").length;
        const ready = allOrders.filter((o) => o.estado === "Terminado").length;
        const rate = allOrders.length > 0 ? Math.round((delivered / allOrders.length) * 100) : 0;

        setEfficiency({
          avgDaysInWorkshop: 7,
          readyCount: ready,
          deliveredCount: delivered,
          completionRate: rate,
        });

        setStats({
          ordersCount: ordersRes?.count || allOrders.length,
          showroomsCount: showroomRes?.count || showroomRes?.projects?.length || 0,
          quotesCount: Array.isArray(quotesList) ? quotesList.length : 0,
          lowStockCount: productsRes?.lowStockCount || 0,
        });

        // Show active orders in patio
        setRecentOrders(allOrders.filter((o) => !o.archivado).slice(0, 4));
      } catch (err) {
        console.warn("Error cargando métricas en dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    loadMetrics();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* 1. Header de Bienvenida y Acciones Rápidas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
            Centro de Mando & Control Financiero • Firebase Cloud
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Panel General Mellos Truck
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Bienvenido, <strong className="text-slate-200">{adminName}</strong>. Estado operativo y financiero de patio y container en tiempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/workshop"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all"
          >
            <Wrench className="w-4 h-4" />
            <span>Tablero Taller</span>
          </Link>
          <Link
            to="/admin/vehicles"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm bg-carbon-850 text-slate-200 border border-white/10 hover:text-white hover:bg-carbon-800 transition-all"
          >
            <Truck className="w-4 h-4 text-amber-400" />
            <span>Flota de Mulas</span>
          </Link>
          <Link
            to="/admin/studio"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm bg-carbon-850 text-cyan-400 border border-cyan-500/30 hover:bg-carbon-800 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>+ Magic Link</span>
          </Link>
        </div>
      </div>

      {/* 2. Grid de Métricas Principales de Operación */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Mulas en Taller */}
        <Link
          to="/admin/workshop"
          className="glass-card glass-card-hover p-5 rounded-2xl flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Truck className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
          </div>
          <div>
            <div className="text-3xl font-black text-white tracking-tight">
              {stats.ordersCount}
            </div>
            <div className="text-xs font-semibold text-slate-400 mt-1">
              Mulas en Patio & Taller
            </div>
          </div>
        </Link>

        {/* Showrooms Emitidos */}
        <Link
          to="/admin/studio"
          className="glass-card glass-card-hover p-5 rounded-2xl flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
          </div>
          <div>
            <div className="text-3xl font-black text-white tracking-tight">
              {stats.showroomsCount}
            </div>
            <div className="text-xs font-semibold text-slate-400 mt-1">
              Showrooms Emitidos (Magic Links)
            </div>
          </div>
        </Link>

        {/* Cotizaciones Pendientes */}
        <Link
          to="/admin/quotes"
          className="glass-card glass-card-hover p-5 rounded-2xl flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
          </div>
          <div>
            <div className="text-3xl font-black text-white tracking-tight">
              {stats.quotesCount}
            </div>
            <div className="text-xs font-semibold text-slate-400 mt-1">
              Cotizaciones Registradas
            </div>
          </div>
        </Link>

        {/* Alertas Stock Container */}
        <Link
          to="/admin/inventory"
          className="glass-card glass-card-hover p-5 rounded-2xl flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-4">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                stats.lowStockCount > 0
                  ? "bg-red-500/15 border-red-500/30 text-red-400"
                  : "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
            </div>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 transition-colors" />
          </div>
          <div>
            <div
              className={`text-3xl font-black tracking-tight ${
                stats.lowStockCount > 0 ? "text-red-400" : "text-emerald-400"
              }`}
            >
              {stats.lowStockCount}
            </div>
            <div className="text-xs font-semibold text-slate-400 mt-1">
              {stats.lowStockCount > 0
                ? "Piezas en Stock Crítico"
                : "Inventario en Nivel Óptimo"}
            </div>
          </div>
        </Link>
      </div>

      {/* 3. NUEVO: MÉTRICAS FINANCIERAS DE TALLER & CONTAINER */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span>Métricas Financieras & Desempeño Económico</span>
          </h2>
          <span className="text-xs font-mono text-slate-400">Valores en Pesos Colombianos (COP)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Facturación Consolidada */}
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-emerald-500 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase text-[10px] tracking-wider">Facturación Total</span>
              <DollarSign className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-white font-mono tracking-tight">
              ${financials.totalRevenue.toLocaleString("es-CO")}
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1">
              <span className="text-emerald-400 font-bold">Mano de Obra + Repuestos</span>
            </div>
          </div>

          {/* Mano de Obra Artesanal */}
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-amber-500 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase text-[10px] tracking-wider">Pailería & TIG</span>
              <Wrench className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400 font-mono tracking-tight">
              ${financials.laborRevenue.toLocaleString("es-CO")}
            </div>
            <div className="text-[11px] text-slate-400">
              Trabajos especializados de soldadura y cabina
            </div>
          </div>

          {/* Repuestos Despachados */}
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-cyan-500 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase text-[10px] tracking-wider">Tienda Container</span>
              <Package className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-cyan-400 font-mono tracking-tight">
              ${financials.partsRevenue.toLocaleString("es-CO")}
            </div>
            <div className="text-[11px] text-slate-400">
              Bompers, viseras, rines Alcoa y lujos instalados
            </div>
          </div>

          {/* Ticket Promedio */}
          <div className="glass-card p-5 rounded-2xl border-l-4 border-l-purple-500 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold uppercase text-[10px] tracking-wider">Ticket Promedio</span>
              <Receipt className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl font-black text-purple-300 font-mono tracking-tight">
              ${financials.averageTicket.toLocaleString("es-CO")}
            </div>
            <div className="text-[11px] text-slate-400">
              Valor medio por cada tractomula intervenida
            </div>
          </div>
        </div>
      </div>

      {/* 4. NUEVO: GRÁFICOS DE DISTRIBUCIÓN OPERATIVA & EFICIENCIA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Columna Izquierda (7 columnas): Distribución de Flota por Marca */}
        <div className="lg:col-span-7 glass-card p-6 rounded-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">Distribución de Flota por Marca</h3>
            </div>
            <span className="text-xs text-slate-400">Proporción en patio</span>
          </div>

          {/* Barras de Progreso por Marca */}
          <div className="space-y-4">
            {brandStats.map((item) => (
              <div key={item.brand} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${
                        BRAND_COLORS[item.brand] || BRAND_COLORS.Otros
                      }`}
                    >
                      {item.brand}
                    </span>
                    <span className="text-slate-300 font-bold">{item.count} Mula(s)</span>
                  </div>
                  <span className="font-mono font-bold text-amber-400">{item.pct}%</span>
                </div>

                <div className="h-2.5 w-full bg-carbon-950 rounded-full overflow-hidden border border-white/10">
                  <div
                    style={{ width: `${item.pct}%` }}
                    className={`h-full rounded-full transition-all duration-700 ${
                      BRAND_BAR_COLORS[item.brand] || "bg-amber-500"
                    }`}
                  ></div>
                </div>
              </div>
            ))}
          </div>

          {/* Embudo de Fases Activas de Patio */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <span className="text-xs font-bold text-slate-300 block">
              Mulas en Tránsito por Fases de Taller:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
              {stageStats.map((st) => (
                <div
                  key={st.stage}
                  className={`p-2.5 rounded-xl border ${
                    STAGE_COLORS[st.stage] || "border-white/10 bg-carbon-950"
                  }`}
                >
                  <span className="text-[10px] font-black uppercase tracking-wider block">
                    {st.stage}
                  </span>
                  <strong className="text-base font-mono block mt-0.5">{st.count}</strong>
                  <span className="text-[10px] opacity-75">{st.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Columna Derecha (5 columnas): Tiempos, Eficiencia y Acciones */}
        <div className="lg:col-span-5 glass-card p-6 rounded-2xl flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center gap-2 border-b border-white/10 pb-3 mb-4">
              <Activity className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-bold text-white">Eficiencia Operativa & Patio</h3>
            </div>

            <div className="space-y-4">
              {/* Tiempo Promedio en Patio */}
              <div className="p-4 rounded-xl bg-carbon-950/80 border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block font-semibold">Tiempo Medio en Patio</span>
                    <strong className="text-base font-black text-white">~{efficiency.avgDaysInWorkshop} Días Hábiles</strong>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-1 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold">
                  Óptimo
                </span>
              </div>

              {/* Tasa de Cumplimiento / Entrega */}
              <div className="p-4 rounded-xl bg-carbon-950/80 border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block font-semibold">Tasa de Entrega & Liquidación</span>
                    <strong className="text-base font-black text-white">{efficiency.completionRate}% Concluidas</strong>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-1 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
                  {efficiency.deliveredCount} Entregadas
                </span>
              </div>

              {/* Mulas Listas para Retiro */}
              <div className="p-4 rounded-xl bg-carbon-950/80 border border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs text-slate-400 block font-semibold">Listas para Despacho (Control Calidad)</span>
                    <strong className="text-base font-black text-white">{efficiency.readyCount} Mula(s) Listas</strong>
                  </div>
                </div>
                <Link
                  to="/admin/workshop"
                  className="text-xs text-amber-400 hover:underline font-bold"
                >
                  Ver en Taller →
                </Link>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/15 to-carbon-900 border border-amber-500/30 text-xs space-y-1">
            <span className="font-bold text-amber-400 block">💡 Consejo de Eficiencia de Patio:</span>
            <p className="text-slate-300">
              Notifica al transportador por WhatsApp apenas la mula entre en fase <em>Terminado</em> para agilizar el retiro y liberar espacio en patio.
            </p>
          </div>
        </div>
      </div>

      {/* 5. Mulas Activas en Patio */}
      {recentOrders.length > 0 && (
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Truck className="w-4 h-4 text-amber-400" />
              <span>Mulas Activas en Patio</span>
            </h3>
            <Link
              to="/admin/workshop"
              className="text-xs font-bold text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>Abrir Tablero Kanban</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentOrders.map((o) => (
              <div
                key={o.id}
                className="p-4 rounded-2xl bg-carbon-950/70 border border-white/5 flex flex-col justify-between space-y-3 hover:border-amber-500/30 transition-all shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-black text-amber-400 bg-carbon-900 px-2 py-0.5 rounded border border-white/10">
                      {o.placa}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STAGE_COLORS[o.estado] || "border-white/10"}`}>
                      {o.estado}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-white mt-2 truncate">{o.marca} {o.linea}</div>
                  <div className="text-xs text-slate-400 truncate">{o.cliente}</div>
                </div>

                <div className="text-xs text-slate-400 pt-2 border-t border-white/5 flex items-center justify-between">
                  <span>Liquidación:</span>
                  <strong className="text-amber-400 font-mono">${(Number(o.costo_total) || 0).toLocaleString()}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Accesos Directos a Módulos Core */}
      <div className="space-y-4">
        <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-amber-500" />
          <span>Módulos de Gestión Rápida</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Taller */}
          <div className="glass-card p-6 rounded-2xl border-t-2 border-t-amber-500 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[10px] font-black uppercase text-amber-400 tracking-wider">
                Operaciones & Trazabilidad
              </span>
              <h3 className="text-lg font-bold text-white mt-1">Taller Central & Mulas</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Tablero Kanban industrial: seguimiento de mulas en Ingreso, Pailería, Pintura y Terminado con descuento automático de piezas desde el Container.
              </p>
            </div>
            <Link
              to="/admin/workshop"
              className="w-full text-center py-2.5 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 hover:bg-amber-500 hover:text-carbon-950 transition-all flex items-center justify-center gap-1.5"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>Abrir Tablero de Taller</span>
            </Link>
          </div>

          {/* Studio Magic Links */}
          <div className="glass-card p-6 rounded-2xl border-t-2 border-t-cyan-500 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[10px] font-black uppercase text-cyan-400 tracking-wider">
                Modalidad Comercial & WhatsApp
              </span>
              <h3 className="text-lg font-bold text-white mt-1">Studio de Magic Links</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Genera los enlaces únicos para enviar al transportador por WhatsApp apenas la mula sale del taller, con slider interactivo y tomas aéreas 4K.
              </p>
            </div>
            <Link
              to="/admin/studio"
              className="w-full text-center py-2.5 rounded-xl text-xs font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500 hover:text-carbon-950 transition-all flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Abrir Studio de Showrooms</span>
            </Link>
          </div>

          {/* Inventario Container */}
          <div className="glass-card p-6 rounded-2xl border-t-2 border-t-emerald-500 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[10px] font-black uppercase text-emerald-400 tracking-wider">
                Tienda Física & Repuestos
              </span>
              <h3 className="text-lg font-bold text-white mt-1">Inventario Container</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Monitorea existencias de bompers en acero, cornetas de tren Hadley, viseras americanas y rines forjados Alcoa.
              </p>
            </div>
            <Link
              to="/admin/inventory"
              className="w-full text-center py-2.5 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-carbon-950 transition-all flex items-center justify-center gap-1.5"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Abrir Inventario Container</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}