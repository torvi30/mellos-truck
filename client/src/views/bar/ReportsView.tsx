import React, { useMemo, useState } from 'react';
import { BarChart2, TrendingUp, Receipt, DollarSign, Calendar } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useOrders } from '@/hooks/useOrders';
import { useCash } from '@/hooks/useCash';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';

type PresetType = 'today' | '7days' | 'month' | 'custom';

export const ReportsView: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  const getTodayStr = () => new Date().toISOString().split('T')[0];
  const getNDaysAgoStr = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().split('T')[0];
  };
  const getFirstOfMonthStr = () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  };

  const [preset, setPreset] = useState<PresetType>('month');
  const [dateFrom, setDateFrom] = useState(getFirstOfMonthStr());
  const [dateTo, setDateTo] = useState(getTodayStr());

  const handlePresetSelect = (selectedPreset: PresetType) => {
    setPreset(selectedPreset);
    const today = getTodayStr();

    if (selectedPreset === 'today') {
      setDateFrom(today);
      setDateTo(today);
    } else if (selectedPreset === '7days') {
      setDateFrom(getNDaysAgoStr(7));
      setDateTo(today);
    } else if (selectedPreset === 'month') {
      setDateFrom(getFirstOfMonthStr());
      setDateTo(today);
    }
  };

  const handleDateChange = (from: string, to: string) => {
    setDateFrom(from);
    setDateTo(to);
    setPreset('custom');
  };

  const { orders, isLoading: ordersLoading } = useOrders();
  const { sessions, isLoading: cashLoading } = useCash();

  const isLoading = ordersLoading || cashLoading;

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.status !== 'pagado') return false;
      const orderDate =
        typeof o.createdAt === 'string'
          ? o.createdAt.split('T')[0]
          : (o.createdAt as { toDate?: () => Date })?.toDate?.()?.toISOString().split('T')[0] || '';
      return orderDate >= dateFrom && orderDate <= dateTo;
    });
  }, [orders, dateFrom, dateTo]);

  const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
  const totalOrders = filteredOrders.length;
  const avgTicket = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Top products
  const productSales = useMemo(() => {
    const map: Record<string, { name: string; quantity: number; revenue: number }> = {};
    filteredOrders.forEach((order) => {
      order.items.forEach((item) => {
        if (!map[item.name]) map[item.name] = { name: item.name, quantity: 0, revenue: 0 };
        map[item.name].quantity += item.quantity;
        map[item.name].revenue += item.price * item.quantity;
      });
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 10);
  }, [filteredOrders]);

  // Daily breakdown
  const dailyMap = useMemo(() => {
    const map: Record<string, { count: number; revenue: number }> = {};
    filteredOrders.forEach((o) => {
      const d =
        typeof o.createdAt === 'string'
          ? o.createdAt.split('T')[0]
          : (o.createdAt as { toDate?: () => Date })?.toDate?.()?.toISOString().split('T')[0] || 'N/A';
      if (!map[d]) map[d] = { count: 0, revenue: 0 };
      map[d].count++;
      map[d].revenue += o.total;
    });
    return Object.entries(map)
      .sort(([a], [b]) => b.localeCompare(a))
      .slice(0, 14);
  }, [filteredOrders]);

  if (!isAdmin) {
    return (
      <div className="p-8 text-center text-slate-500 dark:text-slate-400">
        <BarChart2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="font-semibold">Acceso restringido</p>
        <p className="text-sm mt-1">Solo administradores pueden ver los reportes.</p>
      </div>
    );
  }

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
      <div>
        <div className="flex items-center gap-2">
          <BarChart2 className="w-6 h-6 text-indigo-500" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Reportes y Estadísticas
          </h1>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Análisis de ventas y rendimiento operativo.
        </p>
      </div>

      {/* Date range filter presets & inputs */}
      <Card>
        <CardContent className="pt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mr-1">
              Rango rápido:
            </span>
            <Button
              type="button"
              size="sm"
              variant={preset === 'today' ? 'primary' : 'outline'}
              onClick={() => handlePresetSelect('today')}
            >
              Hoy
            </Button>
            <Button
              type="button"
              size="sm"
              variant={preset === '7days' ? 'primary' : 'outline'}
              onClick={() => handlePresetSelect('7days')}
            >
              Últimos 7 días
            </Button>
            <Button
              type="button"
              size="sm"
              variant={preset === 'month' ? 'primary' : 'outline'}
              onClick={() => handlePresetSelect('month')}
            >
              Último mes
            </Button>
            <Button
              type="button"
              size="sm"
              variant={preset === 'custom' ? 'primary' : 'outline'}
              onClick={() => handlePresetSelect('custom')}
            >
              Personalizado
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row items-end gap-4 pt-1">
            <Input
              label="Desde"
              type="date"
              value={dateFrom}
              onChange={(e) => handleDateChange(e.target.value, dateTo)}
            />
            <Input
              label="Hasta"
              type="date"
              value={dateTo}
              onChange={(e) => handleDateChange(dateFrom, e.target.value)}
            />
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 pb-2">
              <Calendar className="w-4 h-4 text-indigo-500" />
              <span>
                {filteredOrders.length} pedido(s) en el período
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: 'Ingresos Totales',
            value: `$${totalRevenue.toLocaleString('es-CO')}`,
            icon: <DollarSign className="w-5 h-5 text-emerald-500" />,
            color: 'emerald',
          },
          {
            label: 'Pedidos Pagados',
            value: totalOrders,
            icon: <Receipt className="w-5 h-5 text-indigo-500" />,
            color: 'indigo',
          },
          {
            label: 'Ticket Promedio',
            value: `$${avgTicket.toLocaleString('es-CO', { maximumFractionDigits: 0 })}`,
            icon: <TrendingUp className="w-5 h-5 text-purple-500" />,
            color: 'purple',
          },
        ].map(({ label, value, icon, color }) => (
          <Card key={label}>
            <CardContent className="pt-4">
              <div className={`flex items-center gap-3 p-3 rounded-xl bg-${color}-50 dark:bg-${color}-900/20`}>
                {icon}
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
                  <p className={`text-xl font-bold text-${color}-700 dark:text-${color}-300`}>
                    {value}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top products */}
        <Card>
          <CardHeader>
            <CardTitle>Productos Más Vendidos</CardTitle>
            <CardDescription>Ranking por ingreso generado en el período.</CardDescription>
          </CardHeader>
          <CardContent>
            {productSales.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">Sin datos en el período seleccionado.</p>
            ) : (
              <div className="space-y-2">
                {productSales.map((p, idx) => {
                  const pct = totalRevenue > 0 ? (p.revenue / totalRevenue) * 100 : 0;
                  return (
                    <div key={p.name} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-slate-900 dark:text-white">
                          {idx + 1}. {p.name}
                        </span>
                        <span className="text-slate-500 dark:text-slate-400">
                          {p.quantity} und — ${p.revenue.toLocaleString('es-CO')}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Daily breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Desglose Diario</CardTitle>
            <CardDescription>Ventas por día en el período seleccionado.</CardDescription>
          </CardHeader>
          <CardContent>
            {dailyMap.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">Sin datos en el período seleccionado.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                      <th className="pb-2 pr-4">Fecha</th>
                      <th className="pb-2 pr-4">Pedidos</th>
                      <th className="pb-2">Ventas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {dailyMap.map(([date, { count, revenue }]) => (
                      <tr key={date} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition">
                        <td className="py-2 pr-4 text-slate-700 dark:text-slate-200">{date}</td>
                        <td className="py-2 pr-4 text-slate-500 dark:text-slate-400">{count}</td>
                        <td className="py-2 font-semibold text-emerald-600 dark:text-emerald-400">
                          ${revenue.toLocaleString('es-CO')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Cash sessions summary */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen de Turnos de Caja</CardTitle>
          <CardDescription>{sessions.filter((s) => s.status === 'cerrada').length} turno(s) cerrado(s).</CardDescription>
        </CardHeader>
        <CardContent>
          {sessions.filter((s) => s.status === 'cerrada').length === 0 ? (
            <p className="text-sm text-slate-400 py-4 text-center">Sin turnos cerrados todavía.</p>
          ) : (
            <div className="text-xs space-y-1">
              <div className="flex justify-between font-semibold text-slate-900 dark:text-white pb-1 border-b border-slate-200 dark:border-slate-800">
                <span>Total ventas registradas en turnos:</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  ${sessions
                    .filter((s) => s.status === 'cerrada')
                    .reduce((sum, s) => sum + (s.totalSales || 0), 0)
                    .toLocaleString('es-CO')}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Total pedidos en turnos:</span>
                <span>
                  {sessions
                    .filter((s) => s.status === 'cerrada')
                    .reduce((sum, s) => sum + (s.totalOrders || 0), 0)}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ReportsView;
