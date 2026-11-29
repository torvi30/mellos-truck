import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { RequireRole } from '@/components/auth/RequireRole';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { Spinner } from '@/components/ui/Spinner';

// Robust lazy loader that resolves both named export and default export
// Prevents React "Element type is invalid: Received a promise that resolves to: undefined"
const lazyComponent = <T extends Record<string, any>>(
  importer: () => Promise<T>,
  namedExport: string
) =>
  lazy(async () => {
    const mod = await importer();
    const component = mod[namedExport] || mod.default;
    if (!component) {
      throw new Error(`Failed to load lazy view "${namedExport}". Available exports: ${Object.keys(mod).join(', ')}`);
    }
    return { default: component };
  });

// ── Auth ─────────────────────────────────────────────────────────────────────
const LoginView = lazyComponent(() => import('@/views/auth/LoginView'), 'LoginView');

// ── Core Platform Views ───────────────────────────────────────────────────────
const SuperadminDashboardView = lazyComponent(
  () => import('@/views/admin/SuperadminDashboardView'),
  'SuperadminDashboardView'
);
const AdminDashboardView = lazyComponent(
  () => import('@/views/tenant/AdminDashboardView'),
  'AdminDashboardView'
);
const TenantSettingsView = lazyComponent(
  () => import('@/views/tenant/TenantSettingsView'),
  'TenantSettingsView'
);
const PublicLinksManagementView = lazyComponent(
  () => import('@/views/admin/PublicLinksManagementView'),
  'PublicLinksManagementView'
);
const EmployeeWorkspaceView = lazyComponent(
  () => import('@/views/tenant/EmployeeWorkspaceView'),
  'EmployeeWorkspaceView'
);
const UserProfileView = lazyComponent(
  () => import('@/views/user/UserProfileView'),
  'UserProfileView'
);

// ── Bar & Café Business Views ─────────────────────────────────────────────────
const MenuView = lazyComponent(() => import('@/views/bar/MenuView'), 'MenuView');
const TablesView = lazyComponent(() => import('@/views/bar/TablesView'), 'TablesView');
const OrdersView = lazyComponent(() => import('@/views/bar/OrdersView'), 'OrdersView');
const InventoryView = lazyComponent(() => import('@/views/bar/InventoryView'), 'InventoryView');
const CashRegisterView = lazyComponent(
  () => import('@/views/bar/CashRegisterView'),
  'CashRegisterView'
);
const ReportsView = lazyComponent(() => import('@/views/bar/ReportsView'), 'ReportsView');
const ReservationsView = lazyComponent(
  () => import('@/views/bar/ReservationsView'),
  'ReservationsView'
);

// ── Heavy Truck Workshop Business Views (ADR 013) ─────────────────────────────
const WorkshopDashboardView = lazyComponent(
  () => import('@/views/workshop/WorkshopDashboardView'),
  'WorkshopDashboardView'
);
const WorkshopKanbanView = lazyComponent(
  () => import('@/views/workshop/WorkshopKanbanView'),
  'WorkshopKanbanView'
);
const WorkshopInventoryView = lazyComponent(
  () => import('@/views/workshop/WorkshopInventoryView'),
  'WorkshopInventoryView'
);
const WorkshopVehiclesView = lazyComponent(
  () => import('@/views/workshop/WorkshopVehiclesView'),
  'WorkshopVehiclesView'
);
const WorkshopClientsView = lazyComponent(
  () => import('@/views/workshop/WorkshopClientsView'),
  'WorkshopClientsView'
);
const WorkshopQuotesView = lazyComponent(
  () => import('@/views/workshop/WorkshopQuotesView'),
  'WorkshopQuotesView'
);
const WorkshopShowroomView = lazyComponent(
  () => import('@/views/workshop/WorkshopShowroomView'),
  'WorkshopShowroomView'
);
const WorkshopMagicLinksView = lazyComponent(
  () => import('@/views/workshop/WorkshopMagicLinksView'),
  'WorkshopMagicLinksView'
);
const WorkshopLandingEditorView = lazyComponent(
  () => import('@/views/workshop/WorkshopLandingEditorView'),
  'WorkshopLandingEditorView'
);

// ── Public (no auth) ──────────────────────────────────────────────────────────
const PublicMenuView = lazyComponent(
  () => import('@/views/public/PublicMenuView'),
  'PublicMenuView'
);
const PublicWorkshopLandingView = lazyComponent(
  () => import('@/views/public/PublicWorkshopLandingView'),
  'PublicWorkshopLandingView'
);
const PublicWorkshopShowroomView = lazyComponent(
  () => import('@/views/public/PublicWorkshopShowroomView'),
  'PublicWorkshopShowroomView'
);

const ViewLoadingFallback = () => (
  <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-slate-400">
    <Spinner size="lg" className="text-indigo-500" />
    <span className="text-xs uppercase tracking-wider text-slate-500 font-medium">Cargando vista...</span>
  </div>
);

// Redirects index /dashboard to the primary view according to role and vertical
const DashboardIndexRedirect: React.FC = () => {
  const { user } = useAuth();
  const { data: company } = useCompany(user?.companyId || null);

  if (user?.role === 'superadmin' && !user.companyId) {
    return <Navigate to="/dashboard/companies" replace />;
  }
  if (company?.vertical === 'workshop' || company?.vertical === 'truck' || company?.vertical === 'taller') {
    return <Navigate to="/dashboard/workshop" replace />;
  }
  return <Navigate to="/dashboard/orders" replace />;
};

// TanStack Query client configuration with stale time defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <ToastProvider>
            <BrowserRouter>
              <Suspense fallback={<ViewLoadingFallback />}>
                <Routes>
                  {/* ── Public Routes ──────────────────────────────────────────── */}
                  <Route path="/login" element={<LoginView />} />

                  {/* Public QR Menu & Landing — no auth required (by ID or custom slug) */}
                  <Route path="/menu/:companyId" element={<PublicMenuView />} />
                  <Route path="/landing/:companyTag" element={<PublicMenuView />} />
                  <Route path="/:companyTag/landing" element={<PublicMenuView />} />

                  {/* Public Heavy Truck Workshop Landing & Magic Showroom (ADR 013) */}
                  <Route path="/:companyTag/taller" element={<PublicWorkshopLandingView />} />
                  <Route path="/:companyTag/galeria/:slug" element={<PublicWorkshopShowroomView />} />

                  {/* ── Authenticated Dashboard Shell ──────────────────────────── */}
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout />
                      </ProtectedRoute>
                    }
                  >
                    {/* Default redirect (Visión General removed) */}
                    <Route index element={<DashboardIndexRedirect />} />

                    {/* ── Platform Management (Superadmin only) ─────────────────── */}
                    <Route
                      path="companies"
                      element={
                        <RequireRole allowedRoles={['superadmin']}>
                          <SuperadminDashboardView />
                        </RequireRole>
                      }
                    />

                    {/* ── Team Management (Admin + Superadmin) ──────────────────── */}
                    <Route
                      path="team"
                      element={
                        <RequireRole allowedRoles={['admin', 'superadmin']}>
                          <AdminDashboardView />
                        </RequireRole>
                      }
                    />

                    {/* ── Tenant Settings (Admin + Superadmin) ──────────────────── */}
                    <Route
                      path="settings"
                      element={
                        <RequireRole allowedRoles={['admin', 'superadmin']}>
                          <TenantSettingsView />
                        </RequireRole>
                      }
                    />

                    {/* ── Public Links Management (Admin + Superadmin) ─────────── */}
                    <Route
                      path="public-links"
                      element={
                        <RequireRole allowedRoles={['admin', 'superadmin']}>
                          <PublicLinksManagementView />
                        </RequireRole>
                      }
                    />

                    {/* ── Employee Workspace (all roles) ────────────────────────── */}
                    <Route
                      path="workspace"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <EmployeeWorkspaceView />
                        </RequireRole>
                      }
                    />

                    {/* ── User Personal Profile ─────────────────────────────────── */}
                    <Route path="profile" element={<UserProfileView />} />

                    {/* ══════════════════════════════════════════════════════════════
                        BAR & CAFÉ BUSINESS MODULE ROUTES
                    ══════════════════════════════════════════════════════════════ */}

                    {/* Menu / Carta — Admin manages, all roles read */}
                    <Route
                      path="menu"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <MenuView />
                        </RequireRole>
                      }
                    />

                    {/* Tables / Mapa de mesas — All roles */}
                    <Route
                      path="tables"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <TablesView />
                        </RequireRole>
                      }
                    />

                    {/* Orders / Pedidos — All roles */}
                    <Route
                      path="orders"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <OrdersView />
                        </RequireRole>
                      }
                    />

                    {/* Inventory — Admin + Superadmin */}
                    <Route
                      path="inventory"
                      element={
                        <RequireRole allowedRoles={['admin', 'superadmin']}>
                          <InventoryView />
                        </RequireRole>
                      }
                    />

                    {/* Cash Register / POS — All roles */}
                    <Route
                      path="cash"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <CashRegisterView />
                        </RequireRole>
                      }
                    />

                    {/* Reports — Admin + Superadmin */}
                    <Route
                      path="reports"
                      element={
                        <RequireRole allowedRoles={['admin', 'superadmin']}>
                          <ReportsView />
                        </RequireRole>
                      }
                    />

                    {/* Reservations — All roles */}
                    <Route
                      path="reservations"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <ReservationsView />
                        </RequireRole>
                      }
                    />

                    {/* ══════════════════════════════════════════════════════════════
                        HEAVY TRUCK WORKSHOP BUSINESS MODULE ROUTES (ADR 013)
                    ══════════════════════════════════════════════════════════════ */}

                    {/* Workshop Executive Dashboard — All roles */}
                    <Route
                      path="workshop"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <WorkshopDashboardView />
                        </RequireRole>
                      }
                    />
                    <Route
                      path="workshop-dashboard"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <WorkshopDashboardView />
                        </RequireRole>
                      }
                    />

                    {/* Patio & Taller Kanban — All roles */}
                    <Route
                      path="workshop-patio"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <WorkshopKanbanView />
                        </RequireRole>
                      }
                    />

                    {/* Container Inventory — All roles */}
                    <Route
                      path="workshop-inventory"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <WorkshopInventoryView />
                        </RequireRole>
                      }
                    />

                    {/* Fleet Vehicles — All roles */}
                    <Route
                      path="workshop-vehicles"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <WorkshopVehiclesView />
                        </RequireRole>
                      }
                    />

                    {/* Workshop Clients — All roles */}
                    <Route
                      path="workshop-clients"
                      element={
                        <RequireRole allowedRoles={['user', 'admin', 'superadmin']}>
                          <WorkshopClientsView />
                        </RequireRole>
                      }
                    />

                    {/* Workshop Quotes Pipeline — Admin + Superadmin */}
                    <Route
                      path="workshop-quotes"
                      element={
                        <RequireRole allowedRoles={['admin', 'superadmin']}>
                          <WorkshopQuotesView />
                        </RequireRole>
                      }
                    />

                    {/* Showroom Studio 4K — Admin + Superadmin */}
                    <Route
                      path="workshop-showroom"
                      element={
                        <RequireRole allowedRoles={['admin', 'superadmin']}>
                          <WorkshopShowroomView />
                        </RequireRole>
                      }
                    />

                    {/* Magic Links Manager — Admin + Superadmin */}
                    <Route
                      path="workshop-magic-links"
                      element={
                        <RequireRole allowedRoles={['admin', 'superadmin']}>
                          <WorkshopMagicLinksView />
                        </RequireRole>
                      }
                    />

                    {/* Workshop Landing CMS Editor — Admin + Superadmin */}
                    <Route
                      path="workshop-landing-editor"
                      element={
                        <RequireRole allowedRoles={['admin', 'superadmin']}>
                          <WorkshopLandingEditorView />
                        </RequireRole>
                      }
                    />
                  </Route>

                  {/* ── Root & Fallback Redirection ────────────────────────────── */}
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="*" element={<Navigate to="/dashboard" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </ToastProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
