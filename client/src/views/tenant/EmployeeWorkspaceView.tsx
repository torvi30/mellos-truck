import React from 'react';
import {
  Building2,
  CheckCircle,
  LayoutGrid,
  ClipboardList,
  UtensilsCrossed,
  Banknote,
  CalendarCheck,
  ArrowRight,
  QrCode,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export const EmployeeWorkspaceView: React.FC = () => {
  const { user } = useAuth();
  const { data: company } = useCompany(user?.companyId || null);

  const operations = [
    {
      title: 'Tomar Pedidos',
      desc: 'Gestiona comandas y estados de pedidos en tiempo real.',
      to: '/dashboard/orders',
      icon: <ClipboardList className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
      color: 'indigo',
    },
    {
      title: 'Mapa de Mesas',
      desc: 'Visualiza ocupación, mesas libres y reservas activas.',
      to: '/dashboard/tables',
      icon: <LayoutGrid className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
      color: 'emerald',
    },
    {
      title: 'Carta y Productos',
      desc: 'Consulta precios, ingredientes y disponibilidad.',
      to: '/dashboard/menu',
      icon: <UtensilsCrossed className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
      color: 'amber',
    },
    {
      title: 'Turno de Caja',
      desc: 'Registra apertura, cobros y cierre del turno.',
      to: '/dashboard/cash',
      icon: <Banknote className="w-5 h-5 text-teal-600 dark:text-teal-400" />,
      color: 'teal',
    },
    {
      title: 'Reservas de Mesas',
      desc: 'Consulta clientes y asignaciones para hoy.',
      to: '/dashboard/reservations',
      icon: <CalendarCheck className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
      color: 'purple',
    },
    {
      title: 'Menú Digital QR',
      desc: 'Enlace público para que los clientes vean la carta.',
      to: user?.companyId ? `/menu/${user.companyId}` : '#',
      external: true,
      icon: <QrCode className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
      color: 'rose',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Espacio de Trabajo del Empleado</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Área de operaciones para miembros del equipo en{' '}
            <strong className="text-indigo-600 dark:text-indigo-300 font-semibold">{company?.name || user?.companyId}</strong>
            {company?.name && <span className="font-mono text-slate-400 text-[11px] ml-1">({user?.companyId})</span>}
          </p>
        </div>
        <Badge role="user">Usuario Estándar</Badge>
      </div>

      {/* Operational Modules Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-tight">Operaciones Diarias</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {operations.map((op) => (
            <Link
              key={op.title}
              to={op.to}
              target={op.external ? '_blank' : undefined}
              rel={op.external ? 'noopener noreferrer' : undefined}
              className="group p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:border-indigo-500/50 hover:shadow-md transition-all flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between">
                <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800">{op.icon}</div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
              </div>
              <div>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {op.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{op.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Resumen del Espacio de Trabajo</CardTitle>
            <CardDescription>
              Tu cuenta está estrictamente aislada y verificada bajo los permisos de tu empresa.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Building2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                <span>Empresa Asignada:</span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-300">{company?.name || user?.companyId}</span>
                {company?.name && <span className="text-[10px] font-mono text-slate-500">[{user?.companyId}]</span>}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Tienes acceso operativo estándar a los recursos pertenecientes a {company?.name ? `"${company.name}"` : 'esta empresa'}. El acceso a datos de otras empresas está bloqueado a nivel de base de datos.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider">
                Capacidades Asignadas
              </h4>
              <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  Visualizar paneles y recursos de {company?.name || user?.companyId}
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  Tomar pedidos, gestionar mesas y consultar comandas
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  Apertura y cierre de turnos de caja en tiempo real
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  Autenticación segura mediante Correo / Google SSO
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Detalles del Perfil</CardTitle>
            <CardDescription>Tu identidad en la organización</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Nombre:</span>
              <span className="font-medium text-slate-900 dark:text-white">{user?.displayName || 'Usuario Estándar'}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Correo Electrónico:</span>
              <span className="font-medium text-slate-700 dark:text-slate-200">{user?.email}</span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block">Nivel de Seguridad:</span>
              <Badge role="user" className="mt-1" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmployeeWorkspaceView;
