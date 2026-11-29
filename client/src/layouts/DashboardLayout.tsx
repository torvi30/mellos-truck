import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  Building2,
  Users,
  LogOut,
  Menu,
  X,
  Shield,
  Layers,
  ChevronRight,
  Settings,
  User,
  Crown,
  AlertCircle,
  UtensilsCrossed,
  LayoutGrid,
  ClipboardList,
  Package,
  Banknote,
  BarChart2,
  CalendarCheck,
  Globe,
  ChevronsUpDown,
  Wrench,
  Truck,
  FileText,
  Sparkles,
  Link2,
  Activity,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany, useCompanies } from '@/hooks/useCompanies';
import { Badge } from '@/components/ui/Badge';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/utils';

export const DashboardLayout: React.FC = () => {
  const { user, logout, switchSuperadminCompany } = useAuth();
  const { data: company } = useCompany(user?.companyId || null);
  const { companies = [] } = useCompanies();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navLinks = [
    {
      to: '/dashboard/companies',
      label: 'Empresas y Usuarios',
      icon: <Building2 className="w-4 h-4" />,
      roles: ['superadmin'],
    },
    {
      to: '/dashboard/team',
      label: 'Equipo y Empleados',
      icon: <Users className="w-4 h-4" />,
      roles: ['admin', 'superadmin'],
      requiresCompany: true,
    },
    {
      to: '/dashboard/workspace',
      label: 'Mi Espacio de Trabajo',
      icon: <Layers className="w-4 h-4" />,
      roles: ['user'],
      requiresCompany: true,
    },
    // ══ Bar & Café Business Modules ══
    {
      to: '/dashboard/menu',
      label: 'Carta / Menú',
      icon: <UtensilsCrossed className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'bar',
    },
    {
      to: '/dashboard/tables',
      label: 'Mapa de Mesas',
      icon: <LayoutGrid className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'bar',
    },
    {
      to: '/dashboard/orders',
      label: 'Pedidos',
      icon: <ClipboardList className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'bar',
    },
    {
      to: '/dashboard/reservations',
      label: 'Reservas',
      icon: <CalendarCheck className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'bar',
    },
    {
      to: '/dashboard/cash',
      label: 'Caja / POS',
      icon: <Banknote className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'bar',
    },
    {
      to: '/dashboard/inventory',
      label: 'Inventario',
      icon: <Package className="w-4 h-4" />,
      roles: ['superadmin', 'admin'],
      requiresCompany: true,
      section: 'bar',
    },
    {
      to: '/dashboard/reports',
      label: 'Reportes',
      icon: <BarChart2 className="w-4 h-4" />,
      roles: ['superadmin', 'admin'],
      requiresCompany: true,
      section: 'bar',
    },
    // ══ Heavy Truck Workshop Modules (ADR 013) ══
    {
      to: '/dashboard/workshop',
      label: 'Resumen General',
      icon: <Activity className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'workshop',
    },
    {
      to: '/dashboard/workshop-patio',
      label: 'Patio & Taller (Kanban)',
      icon: <Wrench className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'workshop',
    },
    {
      to: '/dashboard/workshop-inventory',
      label: 'Inventario Container',
      icon: <Package className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'workshop',
    },
    {
      to: '/dashboard/workshop-vehicles',
      label: 'Flota de Mulas',
      icon: <Truck className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'workshop',
    },
    {
      to: '/dashboard/workshop-clients',
      label: 'Clientes del Taller',
      icon: <Users className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
      requiresCompany: true,
      section: 'workshop',
    },
    {
      to: '/dashboard/workshop-quotes',
      label: 'Cotizaciones Web',
      icon: <FileText className="w-4 h-4" />,
      roles: ['superadmin', 'admin'],
      requiresCompany: true,
      section: 'workshop',
    },
    {
      to: '/dashboard/workshop-showroom',
      label: 'Showroom Studio 4K',
      icon: <Sparkles className="w-4 h-4" />,
      roles: ['superadmin', 'admin'],
      requiresCompany: true,
      section: 'workshop',
    },
    {
      to: '/dashboard/workshop-magic-links',
      label: 'Gestor Magic Links',
      icon: <Link2 className="w-4 h-4" />,
      roles: ['superadmin', 'admin'],
      requiresCompany: true,
      section: 'workshop',
    },
    {
      to: '/dashboard/workshop-landing-editor',
      label: 'Editor de Página Web',
      icon: <Globe className="w-4 h-4" />,
      roles: ['admin', 'superadmin'],
      requiresCompany: true,
      section: 'workshop',
    },
    {
      to: '/dashboard/public-links',
      label: 'Páginas y Enlaces Web',
      icon: <Globe className="w-4 h-4" />,
      roles: ['admin', 'superadmin'],
      requiresCompany: true,
    },
    {
      to: '/dashboard/settings',
      label: 'Configuración de Empresa',
      icon: <Settings className="w-4 h-4" />,
      roles: ['admin', 'superadmin'],
      requiresCompany: true,
    },
    {
      to: '/dashboard/profile',
      label: 'Mi Perfil',
      icon: <User className="w-4 h-4" />,
      roles: ['superadmin', 'admin', 'user'],
    },
  ];

  const isWorkshop = company?.vertical === 'workshop' || company?.vertical === 'truck' || company?.vertical === 'taller';
  const isBar = !isWorkshop;
  const isGlobalSuperadmin = user?.role === 'superadmin' && !user?.companyId;

  const visibleLinks = navLinks.filter((link) => {
    if (!user) return false;
    if (!link.roles.includes(user.role)) return false;
    if (link.requiresCompany && user.role !== 'superadmin' && !user.companyId) {
      return false; // Hide tenant-specific routes until company is bound
    }
    if ('section' in link) {
      if (link.section === 'bar' && !isBar && !isGlobalSuperadmin) return false;
      if (link.section === 'workshop' && !isWorkshop && !isGlobalSuperadmin) return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* Superadmin Top Accent Bar */}
      {user?.role === 'superadmin' && (
        <div className="h-1 bg-gradient-to-r from-amber-500 via-indigo-500 to-purple-500 w-full fixed top-0 left-0 z-50 shadow-[0_0_12px_rgba(245,158,11,0.5)]" />
      )}

      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-30 md:hidden transition-opacity"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-3.5 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/10 dark:bg-indigo-600/20 border border-indigo-500/20 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 overflow-hidden">
            {company?.logoUrl ? (
              <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
            ) : company?.name ? (
              <span className="font-bold text-xs">{company.name.substring(0, 2).toUpperCase()}</span>
            ) : (
              <Building2 className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <span className="font-semibold text-sm block text-slate-900 dark:text-white truncate max-w-[170px]">
              {user?.role === 'superadmin' && !user.companyId
                ? 'SaaS Core Platform'
                : (company?.name || 'SaaS Core')}
            </span>
            {user?.role === 'superadmin' ? (
              <div className="relative flex items-center mt-0.5">
                <select
                  value={user?.companyId || ''}
                  onChange={(e) => switchSuperadminCompany(e.target.value || null)}
                  className="text-[11px] font-semibold py-0.5 pl-1.5 pr-5 rounded border bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700/60 text-amber-900 dark:text-amber-200 max-w-[145px] truncate appearance-none cursor-pointer focus:outline-none"
                  title="Cambiar empresa como superadmin"
                >
                  <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                    👑 Global
                  </option>
                  {companies.map((c) => (
                    <option
                      key={c.id}
                      value={c.id}
                      className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      🏢 {c.name}
                    </option>
                  ))}
                </select>
                <ChevronsUpDown className="w-3 h-3 text-slate-400 pointer-events-none absolute right-1" />
              </div>
            ) : user?.companyId ? (
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate block">
                {user.companyId}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Sidebar Navigation */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95 backdrop-blur-xl flex flex-col justify-between transition-transform duration-300 md:static md:translate-x-0',
          mobileMenuOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col flex-1 p-5">
          {/* Brand header */}
          <div className="flex items-center gap-3 pb-6 border-b border-slate-200 dark:border-slate-800/80">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 border border-indigo-500/20 dark:border-indigo-500/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-md shadow-indigo-600/5 shrink-0 overflow-hidden">
              {company?.logoUrl ? (
                <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
              ) : company?.name ? (
                <span className="font-bold text-sm tracking-wider text-indigo-600 dark:text-indigo-400">
                  {company.name.substring(0, 2).toUpperCase()}
                </span>
              ) : (
                <Building2 className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <h2
                className="text-sm font-bold text-slate-900 dark:text-white tracking-tight truncate max-w-[155px]"
                title={user?.role === 'superadmin' && !user.companyId ? 'SaaS Core Platform' : (company?.name || 'SaaS Core Platform')}
              >
                {user?.role === 'superadmin' && !user.companyId
                  ? 'SaaS Core Platform'
                  : (company?.name || 'SaaS Core Platform')}
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate">
                {user?.role === 'superadmin' && !user.companyId
                  ? 'Control Global'
                  : (company?.companyTag ? `@${company.companyTag}` : 'Portal Empresarial')}
              </p>
            </div>
          </div>

          {/* Tenant context card */}
          <div className="my-5 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-500 dark:text-slate-400">
                Ámbito / Empresa
              </span>
              <Badge role={user?.role}>{user?.role === 'superadmin' ? 'Superadmin' : user?.role === 'admin' ? 'Administrador' : 'Empleado'}</Badge>
            </div>
            <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {user?.role === 'superadmin' ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-1.5 truncate text-[11px]">
                      <Crown className="w-3.5 h-3.5 shrink-0" />
                      {user.companyId ? (company?.name || 'Empresa activa') : 'Control Global'}
                    </span>
                    {user.companyId && (
                      <button
                        type="button"
                        onClick={() => switchSuperadminCompany(null)}
                        className="text-[10px] text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                        title="Restablecer a Control Global"
                      >
                        (Global)
                      </button>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <select
                      value={user?.companyId || ''}
                      onChange={(e) => switchSuperadminCompany(e.target.value || null)}
                      className="w-full text-xs font-medium py-1.5 pl-2 pr-6 rounded-lg border bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-amber-500 appearance-none cursor-pointer"
                      title="Seleccionar empresa"
                    >
                      <option value="">👑 Control Global (Todas)</option>
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          🏢 {c.name}
                        </option>
                      ))}
                    </select>
                    <ChevronsUpDown className="w-3 h-3 text-slate-400 pointer-events-none absolute right-2" />
                  </div>
                </div>
              ) : user?.companyId ? (
                <div className="space-y-0.5">
                  <div className="font-semibold text-slate-900 dark:text-white truncate flex items-center gap-1.5" title={company?.name || user.companyId}>
                    <Building2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">{company?.name || user.companyId}</span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    ID: {user.companyId}
                  </div>
                </div>
              ) : (
                <span className="text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1 truncate">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> Esperando Empresa
                </span>
              )}
            </div>
          </div>

          {/* Navigation links */}
          <nav className="space-y-1">
            <span className="text-[10px] uppercase font-semibold tracking-wider text-slate-400 dark:text-slate-500 px-3 py-1 block">
              Menú Principal
            </span>
            {visibleLinks
              .filter((link) => !('section' in link))
              .map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all duration-150',
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-600/20 dark:text-indigo-300 dark:border-indigo-500/30 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/50'
                  )
                }
              >
                <div className="flex items-center gap-2.5">
                  {link.icon}
                  <span>{link.label}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 opacity-40" />
              </NavLink>
            ))}

            {/* Heavy Truck Workshop Section (ADR 013) */}
            {visibleLinks.some((l) => 'section' in l && l.section === 'workshop') && (
              <>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-amber-600 dark:text-amber-400 px-3 pt-4 pb-1 block border-t border-slate-100 dark:border-slate-800 mt-2">
                  🛠️ Taller & Patio Pesado
                </span>
                {visibleLinks
                  .filter((link) => 'section' in link && link.section === 'workshop')
                  .map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all duration-150',
                        isActive
                          ? 'bg-amber-500/15 text-amber-700 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30 shadow-xs font-bold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/50'
                      )
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      {link.icon}
                      <span>{link.label}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                  </NavLink>
                ))}
              </>
            )}

            {/* Bar & Café Operations Section */}
            {visibleLinks.some((l) => 'section' in l && l.section === 'bar') && (
              <>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-indigo-400 dark:text-indigo-500 px-3 pt-4 pb-1 block border-t border-slate-100 dark:border-slate-800 mt-2">
                  🍺 Operaciones
                </span>
                {visibleLinks
                  .filter((link) => 'section' in link && link.section === 'bar')
                  .map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all duration-150',
                        isActive
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-600/20 dark:text-indigo-300 dark:border-indigo-500/30 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/50'
                      )
                    }
                  >
                    <div className="flex items-center gap-2.5">
                      {link.icon}
                      <span>{link.label}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                  </NavLink>
                ))}
              </>
            )}
          </nav>
        </div>

        {/* User profile & Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50/80 dark:bg-slate-950/40">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0 overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.displayName || 'Avatar'} className="w-full h-full object-cover" />
                ) : (
                  user?.displayName?.[0] || user?.email?.[0]?.toUpperCase() || 'U'
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-900 dark:text-slate-200 truncate">
                  {user?.displayName || user?.email}
                </p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Suspended Tenant Warning Banner */}
        {company && company.isActive === false && user?.role !== 'superadmin' && (
          <div className="bg-amber-500/15 border-b border-amber-500/30 px-6 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between gap-3 sticky top-0 z-30 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                <strong>Atención:</strong> La empresa <strong>{company.name}</strong> se encuentra en estado inactivo o suspendido. Algunas funciones operativas pueden estar restringidas.
              </span>
            </div>
          </div>
        )}

        {/* Top Header */}
        <header className="hidden md:flex items-center justify-between px-6 lg:px-8 py-3.5 border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/40 backdrop-blur-md sticky top-0 z-20 transition-colors">
          <div className="flex items-center gap-2.5">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Contexto:</span>
            {user?.role === 'superadmin' ? (
              <div className="flex items-center gap-2">
                <div className="relative flex items-center">
                  <div className="absolute left-2.5 pointer-events-none flex items-center text-amber-600 dark:text-amber-400">
                    {user.companyId ? (
                      <Building2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    ) : (
                      <Crown className="w-3.5 h-3.5 shrink-0" />
                    )}
                  </div>
                  <select
                    value={user.companyId || ''}
                    onChange={(e) => switchSuperadminCompany(e.target.value || null)}
                    className={cn(
                      'text-xs font-semibold pl-8 pr-7 py-1.5 rounded-lg border transition-all cursor-pointer appearance-none shadow-xs max-w-[280px] truncate focus:outline-none focus:ring-2',
                      user.companyId
                        ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-300 dark:border-indigo-600/50 text-indigo-900 dark:text-indigo-200 focus:ring-indigo-500/30'
                        : 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 dark:border-amber-600/40 text-amber-900 dark:text-amber-200 focus:ring-amber-500/30'
                    )}
                    title="Seleccionar empresa para administrar o monitorear como Superadmin"
                  >
                    <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold">
                      👑 Panel Superadmin (Global / Todas)
                    </option>
                    {companies.length > 0 && (
                      <optgroup label="── Empresas Registradas ──" className="bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400">
                        {companies.map((c) => (
                          <option
                            key={c.id}
                            value={c.id}
                            className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
                          >
                            🏢 {c.name} {c.companyTag ? `(@${c.companyTag})` : ''} {c.isActive === false ? '(Suspendida)' : ''}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                  <div className="absolute right-2 pointer-events-none flex items-center text-slate-400 dark:text-slate-500">
                    <ChevronsUpDown className="w-3.5 h-3.5" />
                  </div>
                </div>

                {user.companyId && (
                  <button
                    type="button"
                    onClick={() => switchSuperadminCompany(null)}
                    className="px-2 py-1 text-[11px] font-medium text-amber-700 dark:text-amber-300 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/60 rounded-md border border-amber-300 dark:border-amber-700/60 transition flex items-center gap-1 cursor-pointer active:scale-95"
                    title="Volver a la vista Superadmin Global"
                  >
                    <Crown className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                    <span className="hidden lg:inline">Restablecer</span> Global
                  </button>
                )}
              </div>
            ) : user?.companyId ? (
              <span className="text-xs font-medium text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800/60 px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700/60 flex items-center gap-1.5 max-w-sm">
                <Building2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate">
                  Empresa: <strong className="font-semibold text-slate-900 dark:text-white">{company?.name || user.companyId}</strong>
                </span>
                <span className="text-[10px] font-mono text-slate-500 shrink-0">[{user.companyId}]</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-md border border-amber-300 dark:border-amber-800/60 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>Esperando Asignación de Empresa</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 lg:gap-4">
            {/* Theme Toggle Button */}
            <ThemeToggle />

            {user?.role === 'superadmin' && (
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-gradient-to-r from-amber-500/15 via-indigo-500/15 to-purple-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/40 dark:border-amber-500/40 shadow-xs dark:shadow-[0_0_15px_rgba(245,158,11,0.25)]">
                <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 animate-pulse" />
                <span className="tracking-wider uppercase">SUPERADMINISTRADOR</span>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <Shield className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Rol: <strong className="text-slate-900 dark:text-slate-200 capitalize">{user?.role === 'superadmin' ? 'Superadmin' : user?.role === 'admin' ? 'Administrador' : 'Empleado'}</strong></span>
            </div>

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </div>
        </header>

        {/* View body */}
        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
