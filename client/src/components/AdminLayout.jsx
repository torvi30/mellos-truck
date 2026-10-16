import React, { useState, useEffect, useRef } from "react";
import { NavLink, Outlet, useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import {
  vehiclesService,
  clientsService,
  productsService,
  workOrdersService,
  quotesService,
} from "../services/firebaseService.js";
import {
  LayoutDashboard,
  Wrench,
  FileText,
  Package,
  Users,
  Truck,
  Image,
  Sparkles,
  Sliders,
  Crosshair,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Shield,
  Hammer,
  Search,
  Bell,
  PanelLeftClose,
  PanelLeft,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  Clock,
  User,
  ArrowRight,
  Command,
} from "lucide-react";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user, switchRole, isWorkshop } = useAuth();

  // Estados de navegación e interfaz
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Buscador Global (Omnibar)
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef(null);
  const searchContainerRef = useRef(null);
  const notificationsRef = useRef(null);
  const userMenuRef = useRef(null);

  // Datos globales cargados para búsqueda y alertas
  const [searchData, setSearchData] = useState({
    vehicles: [],
    clients: [],
    products: [],
    orders: [],
  });
  const [notifications, setNotifications] = useState([]);

  const navItems = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
    { to: "/admin/workshop", label: "Taller & Patio", icon: Wrench },
    { to: "/admin/hotspots", label: "Puntos Interactivos 360°", icon: Crosshair },
    { to: "/admin/quotes", label: "Cotizaciones", icon: FileText },
    { to: "/admin/inventory", label: "Inventario Container", icon: Package },
    { to: "/admin/clients", label: "Clientes", icon: Users },
    { to: "/admin/vehicles", label: "Flota de Mulas", icon: Truck },
    { to: "/admin/gallery", label: "Galería Multimedia", icon: Image },
    { to: "/admin/studio", label: "Magic Links Studio", icon: Sparkles },
    { to: "/admin/landing", label: "Editor Portada CMS", icon: Sliders },
  ];

  const MODULE_TITLES = {
    "/admin": { label: "Dashboard Ejecutivo", icon: LayoutDashboard },
    "/admin/workshop": { label: "Taller & Patio Kanban", icon: Wrench },
    "/admin/hotspots": { label: "Puntos Interactivos 360° en Mulas", icon: Crosshair },
    "/admin/quotes": { label: "Cotizaciones de Transportadores", icon: FileText },
    "/admin/inventory": { label: "Inventario Container 4K", icon: Package },
    "/admin/clients": { label: "Directorio de Clientes", icon: Users },
    "/admin/vehicles": { label: "Flota de Tractomulas", icon: Truck },
    "/admin/gallery": { label: "Galería Multimedia 4K", icon: Image },
    "/admin/studio": { label: "Magic Links Studio", icon: Sparkles },
    "/admin/landing": { label: "Editor CMS de Portada", icon: Sliders },
  };

  const currentModule = MODULE_TITLES[location.pathname] || {
    label: "Panel Administrativo",
    icon: Shield,
  };

  // Carga de datos globales para buscador y notificaciones en vivo
  useEffect(() => {
    async function loadGlobalContext() {
      try {
        const [vData, cData, pData, oData, qData] = await Promise.all([
          vehiclesService.getAll().catch(() => []),
          clientsService.getAll().catch(() => []),
          productsService.getAll().catch(() => ({ products: [] })),
          workOrdersService.getAll().catch(() => ({ orders: [] })),
          quotesService.getAll().catch(() => ({ quotes: [] })),
        ]);

        const vehicles = Array.isArray(vData) ? vData : [];
        const clients = Array.isArray(cData) ? cData : [];
        const products = pData.products || [];
        const orders = oData.orders || [];
        const quotes = qData.quotes || [];

        setSearchData({ vehicles, clients, products, orders });

        // Generar alertas inteligentes en tiempo real
        const alerts = [];

        // 1. Cotizaciones pendientes
        const pendingQuotes = quotes.filter((q) => q.status === "pending" || !q.status);
        if (pendingQuotes.length > 0) {
          alerts.push({
            id: "alert-quotes",
            title: `${pendingQuotes.length} Cotización(es) Pendiente(s)`,
            desc: "Nuevas solicitudes de transportadores recibidas desde la web.",
            to: "/admin/quotes",
            type: "warning",
            icon: FileText,
          });
        }

        // 2. Stock bajo en Tienda Container
        const lowStock = products.filter(
          (p) => Number(p.stock || 0) <= Number(p.min_stock_alert || 3)
        );
        if (lowStock.length > 0) {
          alerts.push({
            id: "alert-stock",
            title: `${lowStock.length} Pieza(s) con Stock Bajo`,
            desc: `Requiere reposición: ${lowStock[0].nombre} (Quedan ${lowStock[0].stock})`,
            to: "/admin/inventory",
            type: "danger",
            icon: Package,
          });
        }

        // 3. Mulas activas en Patio
        const activeOrders = orders.filter((o) => o.estado !== "Entregado" && !o.archivado);
        if (activeOrders.length > 0) {
          alerts.push({
            id: "alert-orders",
            title: `${activeOrders.length} Tractomula(s) en Adecuación`,
            desc: "Órdenes de trabajo activas en patio de taller.",
            to: "/admin/workshop",
            type: "info",
            icon: Wrench,
          });
        }

        setNotifications(alerts);
      } catch (err) {
        console.warn("Contexto global admin:", err);
      }
    }

    loadGlobalContext();
  }, [location.pathname]);

  // Atajo de teclado (Ctrl + K o Cmd + K) para enfocar el buscador
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setNotificationsOpen(false);
        setUserMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Cierre al hacer clic fuera de popovers
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Resultados de búsqueda reactivos en vivo
  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { vehicles: [], clients: [], products: [], orders: [] };

    const matchedVehicles = searchData.vehicles
      .filter(
        (v) =>
          (v.plate || "").toLowerCase().includes(q) ||
          (v.brand || "").toLowerCase().includes(q) ||
          (v.line || "").toLowerCase().includes(q) ||
          (v.client_name || "").toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedClients = searchData.clients
      .filter(
        (c) =>
          (c.name || "").toLowerCase().includes(q) ||
          (c.phone || "").toLowerCase().includes(q) ||
          (c.city || "").toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedProducts = searchData.products
      .filter(
        (p) =>
          (p.nombre || "").toLowerCase().includes(q) ||
          (p.sku || "").toLowerCase().includes(q) ||
          (p.categoria || "").toLowerCase().includes(q)
      )
      .slice(0, 3);

    const matchedOrders = searchData.orders
      .filter(
        (o) =>
          (o.placa || "").toLowerCase().includes(q) ||
          (o.cliente || "").toLowerCase().includes(q) ||
          (o.descripcion || "").toLowerCase().includes(q)
      )
      .slice(0, 3);

    return {
      vehicles: matchedVehicles,
      clients: matchedClients,
      products: matchedProducts,
      orders: matchedOrders,
    };
  }, [searchQuery, searchData]);

  const totalResultsCount =
    searchResults.vehicles.length +
    searchResults.clients.length +
    searchResults.products.length +
    searchResults.orders.length;

  const handleLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  const handleSelectSearchResult = (to) => {
    setSearchQuery("");
    setSearchOpen(false);
    navigate(to);
  };

  return (
    <div className="min-h-screen bg-carbon-950 text-slate-100 flex flex-col md:flex-row">
      {/* 1. Header Móvil (< 768px) */}
      <header className="md:hidden sticky top-0 z-50 bg-carbon-900/95 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between">
        <Link to="/admin" className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-carbon-950 text-sm shadow-md ${
              isWorkshop
                ? "bg-gradient-to-br from-orange-500 to-amber-500"
                : "bg-gradient-to-br from-amber-400 to-amber-600"
            }`}
          >
            MT
          </div>
          <div>
            <div className="font-extrabold text-sm tracking-wider text-white font-display">
              MELLOS <span className="text-amber-400">TRUCK</span>
            </div>
            <div className="text-[10px] font-bold text-amber-500 tracking-wide uppercase">
              {isWorkshop ? "🛠️ Modo Patio" : "👔 Gerencia Pro"}
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => switchRole(isWorkshop ? "admin" : "workshop")}
            className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center gap-1 cursor-pointer"
          >
            {isWorkshop ? <Hammer className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
            <span>{isWorkshop ? "Patio" : "Gerencia"}</span>
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-lg bg-carbon-800 text-slate-300 hover:text-white border border-white/5 cursor-pointer"
            aria-label="Abrir menú"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* 2. Menú desplegable Móvil */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-[57px] z-40 bg-carbon-950/95 backdrop-blur-lg p-4 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                      isActive
                        ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold"
                        : "text-slate-400 hover:text-white hover:bg-carbon-900"
                    }`
                  }
                >
                  <Icon className="w-4 h-4 text-amber-400" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="pt-6 border-t border-white/10 space-y-2">
            <Link
              to="/"
              target="_blank"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-semibold bg-carbon-800 text-slate-300 border border-white/10 hover:bg-carbon-700"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              <span>Ver Vitrina Pública</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Sidebar de Escritorio (>= 768px, con soporte de colapso) */}
      <aside
        className={`hidden md:flex flex-col bg-carbon-900 border-r border-white/10 shrink-0 h-screen sticky top-0 overflow-y-auto transition-all duration-300 ${
          sidebarCollapsed ? "w-20" : "w-64 lg:w-72"
        }`}
      >
        {/* Identidad de Marca */}
        <div className={`p-4 border-b border-white/10 flex items-center ${sidebarCollapsed ? "justify-center" : "justify-between"}`}>
          <Link to="/admin" className="flex items-center gap-3 group">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-carbon-950 text-base shadow-lg transition-transform group-hover:scale-105 shrink-0 ${
                isWorkshop
                  ? "bg-gradient-to-br from-orange-500 to-amber-500 shadow-orange-500/20"
                  : "bg-gradient-to-br from-amber-400 to-amber-600 shadow-amber-500/20"
              }`}
            >
              MT
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <h2 className="font-extrabold text-base tracking-wider text-white leading-tight font-display">
                  MELLOS <span className="text-amber-400">TRUCK</span>
                </h2>
                <p className="text-[10px] font-bold text-amber-500 tracking-wider uppercase">
                  {isWorkshop ? "TALLER & PATIO" : "GERENCIA & VENTAS"}
                </p>
              </div>
            )}
          </Link>
        </div>

        {/* Selector de Rol Operativo */}
        <div className="p-3">
          {sidebarCollapsed ? (
            <button
              onClick={() => switchRole(isWorkshop ? "admin" : "workshop")}
              className={`w-full py-2 rounded-xl flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${
                isWorkshop
                  ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                  : "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
              }`}
              title={isWorkshop ? "Cambiar a Gerencia" : "Cambiar a Patio"}
            >
              {isWorkshop ? <Hammer className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
            </button>
          ) : (
            <div className="bg-carbon-950 p-1 rounded-xl border border-white/10 flex gap-1">
              <button
                onClick={() => switchRole("admin")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  !isWorkshop
                    ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Gerencia</span>
              </button>
              <button
                onClick={() => switchRole("workshop")}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  isWorkshop
                    ? "bg-orange-500 text-white shadow-md shadow-orange-500/20"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Hammer className="w-3.5 h-3.5" />
                <span>Taller</span>
              </button>
            </div>
          )}
        </div>

        {/* Enlaces de Navegación */}
        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={sidebarCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl text-sm font-medium transition-all ${
                    sidebarCollapsed ? "justify-center p-3" : "px-3.5 py-2.5"
                  } ${
                    isActive
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold shadow-sm"
                      : "text-slate-400 hover:text-slate-100 hover:bg-carbon-800/60"
                  }`
                }
              >
                <Icon className="w-4 h-4 text-amber-400 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer del Sidebar */}
        <div className="p-3 border-t border-white/10 space-y-2">
          {!sidebarCollapsed ? (
            <>
              <div className="px-2.5 py-1.5 rounded-lg bg-carbon-950 border border-white/5 flex items-center justify-between">
                <div className="truncate">
                  <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                    Conectado
                  </div>
                  <div className="text-xs font-bold text-slate-200 truncate">
                    {user?.displayName || user?.email || "admin@mellostrucks.com"}
                  </div>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              </div>

              <div className="flex gap-2">
                <Link
                  to="/"
                  target="_blank"
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold bg-carbon-800 text-slate-300 border border-white/5 hover:bg-carbon-700 hover:text-white transition-colors"
                  title="Abrir vitrina pública en nueva pestaña"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                  <span>Ver Web</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-3 py-2 rounded-lg text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition-colors cursor-pointer"
                  title="Cerrar sesión"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Link
                to="/"
                target="_blank"
                className="p-2 rounded-xl bg-carbon-800 text-amber-400 hover:bg-carbon-700"
                title="Ver Vitrina Pública"
              >
                <ExternalLink className="w-4 h-4" />
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 cursor-pointer"
                title="Cerrar Sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* 4. Contenedor Principal con Top Navbar Ejecutivo */}
      <div className="flex-1 min-w-0 bg-carbon-950 flex flex-col h-screen overflow-hidden">
        {/* ========================================================================= */}
        {/* TOP NAVBAR EJECUTIVO (Barra Superior de Comando en Escritorio)            */}
        {/* ========================================================================= */}
        <header className="hidden md:flex sticky top-0 z-30 bg-carbon-900/90 backdrop-blur-md border-b border-white/10 px-6 py-2.5 items-center justify-between gap-4 shrink-0 shadow-lg">
          {/* Lado Izquierdo: Botón Colapsar Sidebar + Breadcrumbs */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-carbon-800 transition-colors cursor-pointer"
              title={sidebarCollapsed ? "Expandir menú lateral" : "Colapsar menú lateral"}
            >
              {sidebarCollapsed ? (
                <PanelLeft className="w-4 h-4 text-amber-400" />
              ) : (
                <PanelLeftClose className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {/* Breadcrumb de Ubicación */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold flex items-center gap-1">
                <span>Mellos Admin</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <div className="flex items-center gap-1.5 font-black text-amber-400 bg-carbon-950 px-2.5 py-1 rounded-lg border border-white/5 shadow-sm">
                <currentModule.icon className="w-3.5 h-3.5" />
                <span>{currentModule.label}</span>
              </div>
            </div>
          </div>

          {/* Centro: Buscador Global Omnibar (Ctrl + K) */}
          <div className="relative flex-1 max-w-md" ref={searchContainerRef}>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Buscar placa, transportador, pieza o taller... (Ctrl + K)"
                className="w-full pl-10 pr-16 py-1.5 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/60 transition-colors shadow-inner"
              />
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {searchQuery ? (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setSearchOpen(false);
                    }}
                    className="text-slate-400 hover:text-white p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-mono font-bold text-slate-400 bg-carbon-800 rounded border border-white/10">
                    ⌘K
                  </kbd>
                )}
              </div>
            </div>

            {/* Dropdown Flotante de Resultados de Búsqueda */}
            {searchOpen && searchQuery && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-carbon-900 border border-white/15 rounded-2xl shadow-2xl p-2 z-50 max-h-96 overflow-y-auto custom-scrollbar animate-fade-in space-y-2">
                {totalResultsCount === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400 space-y-1">
                    <p className="font-semibold text-white">Sin resultados para "{searchQuery}"</p>
                    <p className="text-[11px] text-slate-500">
                      Busca por número de placa (ej. WTL-892), nombre de cliente o repuesto.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Resultados de Mulas / Flota */}
                    {searchResults.vehicles.length > 0 && (
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 px-2 py-1 block">
                          Flota de Tractomulas ({searchResults.vehicles.length})
                        </span>
                        <div className="space-y-0.5">
                          {searchResults.vehicles.map((v) => (
                            <button
                              key={v.id}
                              onClick={() => handleSelectSearchResult("/admin/vehicles")}
                              className="w-full p-2 rounded-xl hover:bg-carbon-950 flex items-center justify-between text-left text-xs transition-colors cursor-pointer group"
                            >
                              <div className="flex items-center gap-2.5 truncate">
                                <Truck className="w-4 h-4 text-amber-400 shrink-0" />
                                <div className="truncate">
                                  <div className="font-bold text-white group-hover:text-amber-400 transition-colors">
                                    <span className="font-mono text-amber-400 mr-1.5">[{v.plate}]</span>
                                    {v.brand} {v.line}
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate">
                                    {v.client_name || "Particular"} • {v.color || "Color Estándar"}
                                  </div>
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-amber-400 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Resultados de Clientes */}
                    {searchResults.clients.length > 0 && (
                      <div className="pt-1 border-t border-white/5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400 px-2 py-1 block">
                          Clientes & Transportadores ({searchResults.clients.length})
                        </span>
                        <div className="space-y-0.5">
                          {searchResults.clients.map((c) => (
                            <button
                              key={c.id}
                              onClick={() => handleSelectSearchResult("/admin/clients")}
                              className="w-full p-2 rounded-xl hover:bg-carbon-950 flex items-center justify-between text-left text-xs transition-colors cursor-pointer group"
                            >
                              <div className="flex items-center gap-2.5 truncate">
                                <User className="w-4 h-4 text-cyan-400 shrink-0" />
                                <div className="truncate">
                                  <div className="font-bold text-white group-hover:text-cyan-400 transition-colors">
                                    {c.name}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {c.phone || "Sin teléfono"} • {c.city || "Colombia"}
                                  </div>
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-cyan-400 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Resultados de Inventario */}
                    {searchResults.products.length > 0 && (
                      <div className="pt-1 border-t border-white/5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 px-2 py-1 block">
                          Piezas Tienda Container ({searchResults.products.length})
                        </span>
                        <div className="space-y-0.5">
                          {searchResults.products.map((p) => (
                            <button
                              key={p.id}
                              onClick={() => handleSelectSearchResult("/admin/inventory")}
                              className="w-full p-2 rounded-xl hover:bg-carbon-950 flex items-center justify-between text-left text-xs transition-colors cursor-pointer group"
                            >
                              <div className="flex items-center gap-2.5 truncate">
                                <Package className="w-4 h-4 text-emerald-400 shrink-0" />
                                <div className="truncate">
                                  <div className="font-bold text-white group-hover:text-emerald-400 transition-colors truncate">
                                    {p.nombre}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-mono">
                                    SKU: {p.sku} • Stock: {p.stock} • ${Number(p.precio || 0).toLocaleString()}
                                  </div>
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-emerald-400 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Resultados de Órdenes de Patio */}
                    {searchResults.orders.length > 0 && (
                      <div className="pt-1 border-t border-white/5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-orange-400 px-2 py-1 block">
                          Órdenes de Trabajo en Taller ({searchResults.orders.length})
                        </span>
                        <div className="space-y-0.5">
                          {searchResults.orders.map((o) => (
                            <button
                              key={o.id}
                              onClick={() => handleSelectSearchResult("/admin/workshop")}
                              className="w-full p-2 rounded-xl hover:bg-carbon-950 flex items-center justify-between text-left text-xs transition-colors cursor-pointer group"
                            >
                              <div className="flex items-center gap-2.5 truncate">
                                <Wrench className="w-4 h-4 text-orange-400 shrink-0" />
                                <div className="truncate">
                                  <div className="font-bold text-white group-hover:text-orange-400 transition-colors">
                                    Placa: {o.placa} ({o.estado || "En Patio"})
                                  </div>
                                  <div className="text-[10px] text-slate-400 truncate">
                                    {o.cliente || "Cliente"} • {o.descripcion || "Mano de obra"}
                                  </div>
                                </div>
                              </div>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-orange-400 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Lado Derecho: Estado Cloud + Notificaciones + Ver Web + Perfil */}
          <div className="flex items-center gap-3">
            {/* Estado de Conexión en Vivo */}
            <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-bold text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Firebase Online</span>
            </div>

            {/* Campana de Notificaciones 🔔 */}
            <div className="relative" ref={notificationsRef}>
              <button
                onClick={() => {
                  setNotificationsOpen(!notificationsOpen);
                  setUserMenuOpen(false);
                }}
                className="relative p-2 rounded-xl bg-carbon-950 border border-white/10 text-slate-300 hover:text-white hover:border-amber-500/40 transition-all cursor-pointer"
                title="Notificaciones y Alertas del Sistema"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-carbon-950 font-black text-[9px] flex items-center justify-center shadow-md animate-pulse">
                    {notifications.length}
                  </span>
                )}
              </button>

              {/* Popover de Notificaciones */}
              {notificationsOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-carbon-900 border border-white/15 rounded-2xl shadow-2xl p-3 z-50 animate-fade-in space-y-2.5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-400" />
                      <span className="font-black text-xs text-white">Centro de Alertas</span>
                    </div>
                    <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full font-bold">
                      {notifications.length} Activas
                    </span>
                  </div>

                  <div className="space-y-1.5 max-h-72 overflow-y-auto custom-scrollbar">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-4">
                        No hay alertas pendientes en este momento.
                      </p>
                    ) : (
                      notifications.map((n) => {
                        const Icon = n.icon || Bell;
                        return (
                          <div
                            key={n.id}
                            onClick={() => {
                              setNotificationsOpen(false);
                              navigate(n.to);
                            }}
                            className="p-2.5 rounded-xl bg-carbon-950/80 border border-white/5 hover:border-amber-500/30 transition-all cursor-pointer space-y-1 group"
                          >
                            <div className="flex items-center gap-2">
                              <Icon className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <h4 className="font-bold text-xs text-white group-hover:text-amber-400 transition-colors">
                                {n.title}
                              </h4>
                            </div>
                            <p className="text-[11px] text-slate-400 pl-5.5 leading-snug">
                              {n.desc}
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Enlace Directo a Ver la Web */}
            <Link
              to="/"
              target="_blank"
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-carbon-950 border border-white/10 text-slate-300 hover:text-white hover:border-amber-500/40 transition-all"
              title="Abrir vitrina pública en nueva pestaña"
            >
              <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              <span>Ver Web</span>
            </Link>

            {/* Perfil de Usuario & Menú de Sesión */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => {
                  setUserMenuOpen(!userMenuOpen);
                  setNotificationsOpen(false);
                }}
                className="flex items-center gap-2 p-1.5 pr-2.5 rounded-xl bg-carbon-950 border border-white/10 hover:border-amber-500/40 transition-all cursor-pointer"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-400 to-amber-600 text-carbon-950 font-black text-xs flex items-center justify-center shadow">
                  MT
                </div>
                <div className="hidden xl:block text-left text-xs leading-none">
                  <span className="font-bold text-white block">
                    {user?.displayName || "Admin Mellos"}
                  </span>
                  <span className="text-[10px] text-amber-400 font-semibold">
                    {isWorkshop ? "Modo Patio" : "Gerencia Pro"}
                  </span>
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {/* Popover de Menú de Usuario */}
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-carbon-900 border border-white/15 rounded-2xl shadow-2xl p-2 z-50 animate-fade-in space-y-1">
                  <div className="p-2 border-b border-white/10">
                    <p className="text-[11px] text-slate-400 font-medium">Sesión iniciada como:</p>
                    <p className="text-xs font-bold text-white truncate">
                      {user?.email || "admin@mellostrucks.com"}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      switchRole(isWorkshop ? "admin" : "workshop");
                      setUserMenuOpen(false);
                    }}
                    className="w-full p-2 rounded-xl hover:bg-carbon-950 flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {isWorkshop ? (
                      <>
                        <Shield className="w-3.5 h-3.5 text-amber-400" />
                        <span>Cambiar a Modo Gerencia</span>
                      </>
                    ) : (
                      <>
                        <Hammer className="w-3.5 h-3.5 text-orange-400" />
                        <span>Cambiar a Modo Patio</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full p-2 rounded-xl hover:bg-red-500/10 flex items-center gap-2 text-xs font-bold text-red-400 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ========================================================================= */}
        {/* ÁREA DE CONTENIDO PRINCIPAL                                               */}
        {/* ========================================================================= */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}