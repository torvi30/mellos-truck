import React from 'react';
import {
  Shield,
  Building2,
  Users,
  Database,
  CheckCircle2,
  ArrowUpRight,
  Clock,
  AlertTriangle,
  UserCheck,
  ClipboardList,
  LayoutGrid,
  QrCode,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Link, useNavigate } from 'react-router-dom';

export const OverviewView: React.FC = () => {
  const { user } = useAuth();
  const { data: company } = useCompany(user?.companyId || null);
  const navigate = useNavigate();

  // Limited View for Unassigned Tenant Admins
  if (!user?.companyId && user?.role !== 'superadmin') {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Pending Assignment Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-slate-100 to-amber-500/5 dark:from-amber-950/40 dark:via-slate-900/80 dark:to-slate-950 p-6 md:p-8 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 shadow-lg shadow-amber-500/10">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400 animate-ping" />
                Acción Requerida: Esperando Asignación de Empresa
              </div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                ¡Bienvenido, {user?.displayName || user?.email?.split('@')[0]}!
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Tu cuenta ha sido registrada con rol <strong className="text-indigo-600 dark:text-indigo-400">Administrador</strong>, pero aún no ha sido vinculada a una empresa u organización.
              </p>
            </div>
          </div>
        </div>

        {/* Status & Next Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Estado de la Cuenta y Pasos de Activación</CardTitle>
              <CardDescription>Lo que ocurre antes de que se habilite tu panel empresarial</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">1. Autenticación Completada</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Tus credenciales han sido verificadas a través de Firebase Authentication y registradas en la base de datos de la plataforma.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-500/30">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-200">2. Asignación de Empresa (Pendiente)</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                    Un Superadministrador de la plataforma debe vincular tu cuenta a tu empresa. Una vez asignada, obtendrás acceso completo al panel de tu empresa, gestión de empleados y configuración.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800 opacity-60">
                <UserCheck className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">3. Gestión Empresarial Desbloqueada</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Podrás gestionar miembros del equipo, configurar el logotipo y marca de la empresa y utilizar los módulos de negocio.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Acciones Disponibles</CardTitle>
              <CardDescription>Personaliza tu perfil de usuario</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Mientras esperas la asignación de tu empresa, puedes configurar tu nombre público y foto de perfil.
              </p>
              <Button
                onClick={() => navigate('/dashboard/profile')}
                className="w-full justify-center"
              >
                Configurar Mi Perfil
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-500/10 via-slate-100 to-purple-500/10 dark:from-indigo-950/60 dark:via-slate-900/80 dark:to-purple-950/40 p-6 md:p-8 backdrop-blur-md">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-medium mb-3">
            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
            Núcleo Multitenant &bull; Conexión Directa
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            ¡Bienvenido, {user?.displayName || user?.email?.split('@')[0]}!
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
            Estás operando bajo el rol <Badge role={user?.role} className="mx-1" /> dentro de{' '}
            <strong className="text-slate-900 dark:text-white font-medium bg-slate-200 dark:bg-slate-800/80 px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700">
              {user?.role === 'superadmin'
                ? 'TODAS_LAS_EMPRESAS (Control Global)'
                : company?.name
                ? `${company.name} (${user?.companyId})`
                : user?.companyId}
            </strong>. Todas las consultas están estrictamente verificadas y aisladas.
          </p>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider">Ámbito de Empresa</span>
            <Building2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p
            className="text-xl font-bold text-slate-900 dark:text-white mt-2 truncate"
            title={user?.role === 'superadmin' ? 'Control Global' : (company?.name || user?.companyId || 'Sin asignar')}
          >
            {user?.role === 'superadmin' ? 'Control Global' : (company?.name || user?.companyId)}
          </p>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 flex items-center gap-1 mt-1 font-medium">
            <CheckCircle2 className="w-3 h-3" /> Entorno Aislado
          </span>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider">Nivel de Acceso</span>
            <Shield className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-2 capitalize">{user?.role === 'superadmin' ? 'Superadmin' : user?.role === 'admin' ? 'Administrador' : 'Empleado'}</p>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">
            {user?.role === 'superadmin' ? 'Permisos Globales' : 'Restringido a Empresa'}
          </span>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider">Infraestructura</span>
            <Database className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-2">Firebase Cloud</p>
          <span className="text-[11px] text-indigo-600 dark:text-indigo-400 mt-1 block">Plan Spark (Sin Backend Intermedio)</span>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400 tracking-wider">Estado del Servidor</span>
            <Users className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <p className="text-xl font-bold text-slate-900 dark:text-white mt-2">TanStack Query</p>
          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 block">Caché con Validación Automática</span>
        </Card>
      </div>

      {/* Tenancy Architecture Audit Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Estado de la Arquitectura y Directivas</CardTitle>
            <CardDescription>Principios arquitectónicos activos aplicados en este entorno</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Multitenancy del Lado del Cliente (ADR 002)</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Conexión directa a Firestore sin servidores Node.js intermedios.
                  Todas las consultas ejecutan estrictamente con <code className="text-indigo-600 dark:text-indigo-300">.where('companyId', '==', currentUser.companyId)</code>.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Reglas de Seguridad RBAC con Consulta Dinámica (ADR 003)</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Las reglas de seguridad de Firestore leen dinámicamente <code className="text-indigo-600 dark:text-indigo-300">/users/$(request.auth.uid)</code> para validar la empresa y prevenir filtraciones cruzadas.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Protocolo de Planificación Modular (ADR 005)</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Toda funcionalidad sigue planes predefinidos en <code className="text-indigo-600 dark:text-indigo-300">docs/plans/</code> con listas de tareas y registros de ejecución.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions Card */}
        <Card>
          <CardHeader>
            <CardTitle>Accesos Rápidos</CardTitle>
            <CardDescription>Navegación directa según tu rol de acceso</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {user?.role === 'superadmin' && (
              <Link
                to="/dashboard/companies"
                className="flex items-center justify-between p-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-600/10 dark:hover:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-500/20 text-indigo-700 dark:text-indigo-300 transition text-xs font-medium group"
              >
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  <span>Gestionar Empresas y Plataforma</span>
                </div>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </Link>
            )}

            {(user?.role === 'admin' || user?.role === 'superadmin') && user?.companyId && (
              <Link
                to="/dashboard/team"
                className="flex items-center justify-between p-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 transition text-xs font-medium group"
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                  <span>Gestionar Miembros del Equipo</span>
                </div>
                <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
              </Link>
            )}

            {user?.companyId && (
              <>
                <Link
                  to="/dashboard/orders"
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 transition text-xs font-medium group"
                >
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Comandas y Pedidos Activos</span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </Link>

                <Link
                  to="/dashboard/tables"
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 transition text-xs font-medium group"
                >
                  <div className="flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Mapa y Estado de Mesas</span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </Link>

                <Link
                  to={`/menu/${user.companyId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 transition text-xs font-medium group"
                >
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Ver Carta Digital Pública (QR)</span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition" />
                </Link>
              </>
            )}

            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 mt-4">
              <p className="font-semibold text-slate-800 dark:text-slate-300 mb-1">Información de la Sesión</p>
              <p className="truncate">UID: <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{user?.uid}</span></p>
              <p className="truncate">Correo: <span className="text-slate-700 dark:text-slate-300">{user?.email}</span></p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
