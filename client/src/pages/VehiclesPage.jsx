import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import ImageUploader from "../components/ImageUploader";
import {
  vehiclesService,
  clientsService,
  workOrdersService,
} from "../services/firebaseService.js";
import { showSuccessToast, showErrorToast, showConfirmAlert } from "../utils/alerts";
import {
  Truck,
  Plus,
  Search,
  User,
  Hash,
  Palette,
  Calendar,
  X,
  FileText,
  Wrench,
  Trash2,
  ExternalLink,
  ArrowRight,
  Clock,
  Sparkles,
  Phone,
  Layers,
  Gauge,
  Printer,
  Edit3,
  LayoutGrid,
  List,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Activity,
  Flame,
  Zap,
  DollarSign,
  Share2,
} from "lucide-react";

const DEFAULT_TRUCK_IMAGES = {
  Kenworth: "/images/showroom/kenworth_after.jpg",
  Mack: "/images/showroom/mack_truck_custom.jpg",
  Peterbilt: "/images/showroom/peterbilt_truck_custom.jpg",
  Freightliner: "/images/showroom/kenworth_before.jpg",
  International: "/images/showroom/detail_bumper_chrome.jpg",
};

const SUGGESTED_LINES = {
  Kenworth: ["T800 Aerocab", "W900L Custom", "T680 Next Gen", "T880 Heavy Duty"],
  Freightliner: ["Cascadia Evolution", "Coronado SD", "Classic XL 120", "Columbia 120"],
  Mack: ["Anthem Elite", "Pinnacle Rawhide", "Super-Liner 600", "Vision Elite"],
  Peterbilt: ["389 Pride & Class", "579 Ultraloft", "379 Extended Hood"],
  International: ["LT Series", "Eagle 9900i", "LoneStar Harley", "ProStar+"],
};

const AVAILABLE_ACCESSORIES = [
  'Bomper 20" Inox 304',
  'Bomper 18" Biselado',
  "Visera Gangsta Espejo",
  "Cornetas Hadley 24V",
  "Rines Alcoa Pulidos",
  "Tapas Tuerca Spikes",
  "Tanques Pulidos Espejo",
  "Luces Galoneras LED",
  'Salidas de Escape 7"',
  "Tapicería Cuero Diamantado",
  "Deflector Aerodinámico",
];

export default function VehiclesPage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [clients, setClients] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filtros y vistas
  const [search, setSearch] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all"); // "all" | "workshop" | "road"
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "table"

  // Modales
  const [showFormModal, setShowFormModal] = useState(false);
  const [editVehicle, setEditVehicle] = useState(null);
  const [selectedVehicleDetail, setSelectedVehicleDetail] = useState(null);

  // Formulario de creación / edición
  const initialFormState = {
    client_id: "",
    plate: "",
    city: "Bogotá D.C.",
    brand: "Kenworth",
    line: "T800 Aerocab",
    model: "2024",
    vehicle_type: "Tractomula",
    color: "",
    engine: "Cummins ISX 450 HP",
    transmission: "Eaton Fuller 18 Vel",
    traction: "6x4 Doble Troque",
    accessories: [],
    image_url: "",
    notes: "",
  };

  const [form, setForm] = useState(initialFormState);

  const vehicleTypes = [
    "Tractomula",
    "Camión Pesado",
    "Volqueta Doble Troque",
    "Turbo",
    "Furgón Refrigerado",
    "Remolque / Tráiler",
  ];

  const loadData = async () => {
    setLoading(true);
    try {
      const [vData, cData, oData] = await Promise.all([
        vehiclesService.getAll(),
        clientsService.getAll(),
        workOrdersService.getAll({ include_archived: true }),
      ]);
      setVehicles(Array.isArray(vData) ? vData : []);
      setClients(Array.isArray(cData) ? cData : []);
      setOrders(oData.orders || []);
    } catch (error) {
      console.error("Error cargando flota desde Firebase:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getVehicleOrders = (plate) => {
    if (!plate) return [];
    const cleanPlate = plate.toUpperCase().trim();
    return orders.filter((o) => (o.placa || "").toUpperCase().trim() === cleanPlate);
  };

  // Métricas calculadas para el cuadro de mando ejecutivo
  const stats = useMemo(() => {
    const total = vehicles.length;
    let inWorkshop = 0;
    let onRoad = 0;
    let totalInvested = 0;

    vehicles.forEach((v) => {
      const vOrders = getVehicleOrders(v.plate);
      const active = vOrders.some((o) => o.estado !== "Entregado" && !o.archivado);
      if (active) inWorkshop++;
      else onRoad++;

      vOrders.forEach((o) => {
        totalInvested += Number(o.costo_total || 0);
      });
    });

    return { total, inWorkshop, onRoad, totalInvested };
  }, [vehicles, orders]);

  // Filtrado reactivo multidimensional
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      // 1. Filtro por marca
      if (selectedBrand !== "all" && (v.brand || "").toLowerCase() !== selectedBrand.toLowerCase()) {
        return false;
      }

      // 2. Filtro por estado operativo
      const vOrders = getVehicleOrders(v.plate);
      const active = vOrders.some((o) => o.estado !== "Entregado" && !o.archivado);
      if (selectedStatus === "workshop" && !active) return false;
      if (selectedStatus === "road" && active) return false;

      // 3. Filtro por término de búsqueda
      const term = search.trim().toLowerCase();
      if (!term) return true;

      return (
        (v.plate || "").toLowerCase().includes(term) ||
        (v.brand || "").toLowerCase().includes(term) ||
        (v.line || "").toLowerCase().includes(term) ||
        (v.client_name || "").toLowerCase().includes(term) ||
        (v.city || "").toLowerCase().includes(term) ||
        (v.engine || "").toLowerCase().includes(term) ||
        (v.notes || "").toLowerCase().includes(term)
      );
    });
  }, [vehicles, search, selectedBrand, selectedStatus, orders]);

  // Apertura de modal en modo creación
  const handleOpenCreateModal = () => {
    setEditVehicle(null);
    setForm(initialFormState);
    setShowFormModal(true);
  };

  // Apertura de modal en modo edición
  const handleOpenEditModal = (v) => {
    setEditVehicle(v);
    setForm({
      client_id: v.client_id || "",
      plate: v.plate || "",
      city: v.city || "Bogotá D.C.",
      brand: v.brand || "Kenworth",
      line: v.line || "T800 Aerocab",
      model: v.model || "2024",
      vehicle_type: v.vehicle_type || "Tractomula",
      color: v.color || "",
      engine: v.engine || "Cummins ISX 450 HP",
      transmission: v.transmission || "Eaton Fuller 18 Vel",
      traction: v.traction || "6x4 Doble Troque",
      accessories: Array.isArray(v.accessories) ? v.accessories : [],
      image_url: v.image_url || "",
      notes: v.notes || "",
    });
    setShowFormModal(true);
  };

  // Guardado de Vehículo (Crear o Actualizar)
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!form.plate) {
      showErrorToast("La placa es obligatoria");
      return;
    }

    const matchedClient = clients.find((c) => String(c.id) === String(form.client_id));
    const vehiclePayload = {
      ...form,
      client_name: matchedClient ? matchedClient.name : form.client_name || "Cliente Particular",
      client_phone: matchedClient ? matchedClient.phone : form.client_phone || "",
    };

    try {
      if (editVehicle) {
        await vehiclesService.update(editVehicle.id, vehiclePayload);
        showSuccessToast(`Ficha de la mula ${form.plate.toUpperCase()} actualizada`);
        if (selectedVehicleDetail && selectedVehicleDetail.id === editVehicle.id) {
          setSelectedVehicleDetail({ ...selectedVehicleDetail, ...vehiclePayload });
        }
      } else {
        const res = await vehiclesService.create(vehiclePayload);
        if (res.vehicleId) {
          showSuccessToast(`Mula ${form.plate.toUpperCase()} registrada exitosamente`);
        }
      }
      setShowFormModal(false);
      await loadData();
    } catch (err) {
      console.error(err);
      showErrorToast("Error guardando datos del vehículo");
    }
  };

  const handleDelete = async (vehicleId, plate) => {
    const confirm = await showConfirmAlert(
      `¿Eliminar vehículo ${plate}?`,
      "Esta acción retirará la tractomula del padrón de flota en Firebase."
    );
    if (!confirm) return;

    try {
      await vehiclesService.delete(vehicleId);
      showSuccessToast(`Vehículo ${plate} retirado de la flota`);
      if (selectedVehicleDetail && selectedVehicleDetail.id === vehicleId) {
        setSelectedVehicleDetail(null);
      }
      await loadData();
    } catch (err) {
      showErrorToast("No se pudo eliminar el vehículo");
    }
  };

  const handleSendToWorkshop = async (v) => {
    const confirm = await showConfirmAlert(
      `¿Ingresar ${v.plate} al Taller?`,
      `Se creará una orden de trabajo activa en el patio para ${v.brand} ${v.line || ""} asignada a ${v.client_name || "Particular"}.`
    );
    if (!confirm) return;

    try {
      const matchedClient = clients.find((c) => String(c.id) === String(v.client_id));
      const res = await workOrdersService.create({
        cliente: matchedClient?.name || v.client_name || "Cliente Particular",
        telefono: matchedClient?.phone || v.client_phone || "",
        placa: v.plate,
        marca: v.brand || "Kenworth",
        linea: v.line || "T800",
        color: v.color || "Personalizado",
        before_url: v.image_url || DEFAULT_TRUCK_IMAGES[v.brand] || DEFAULT_TRUCK_IMAGES.Kenworth,
        costo_mano_obra: 2500000,
        descripcion: v.notes || `Adecuación artesanal y lujos para tractomula ${v.plate}.`,
      });

      if (res.success) {
        showSuccessToast(`¡Mula ${v.plate} ingresada con éxito a patio de taller!`);
        navigate("/admin/workshop");
      } else {
        showErrorToast("Error al ingresar la mula a taller");
      }
    } catch (err) {
      console.error(err);
      showErrorToast("No se pudo enviar la orden a taller");
    }
  };

  const getWhatsAppLink = (v) => {
    if (!v.client_phone) return null;
    const phone = v.client_phone.replace(/\D/g, "");
    const msg = encodeURIComponent(
      `Hola ${v.client_name || "amigo transportador"}, te saludamos del equipo de *Mellos Truck* 🚛✨ con respecto a tu tractomula *${v.brand} ${v.line || ""}* con placa *${v.plate}*. ¿En qué podemos asesorarte hoy?`
    );
    return `https://wa.me/${phone}?text=${msg}`;
  };

  const toggleAccessorySelection = (acc) => {
    setForm((prev) => {
      const exists = prev.accessories.includes(acc);
      return {
        ...prev,
        accessories: exists
          ? prev.accessories.filter((a) => a !== acc)
          : [...prev.accessories, acc],
      };
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header Principal & Botón de Alta */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-500 uppercase tracking-widest mb-1.5">
            <Truck className="w-4 h-4" />
            <span>Padrón de Vehículos & Pesados • Firebase Cloud</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-3">
            Flota de Tractomulas Registradas
            <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono font-bold">
              {vehicles.length} Unidades
            </span>
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Expediente técnico automotriz, control de tren motriz, lujos instalados e ingreso prioritario a patio de taller.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-sm bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/25 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Registrar Nueva Mula</span>
          </button>
        </div>
      </div>

      {/* 2. Cuadro de Mando Ejecutivo (KPIs Interactivos con Filtro en 1-Clic) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* KPI 1: Flota Total */}
        <div
          onClick={() => {
            setSelectedBrand("all");
            setSelectedStatus("all");
          }}
          className={`p-4 rounded-2xl border transition-all cursor-pointer group ${
            selectedStatus === "all" && selectedBrand === "all"
              ? "bg-carbon-900 border-amber-500/50 shadow-lg shadow-amber-500/10"
              : "bg-carbon-900/60 border-white/5 hover:border-white/20"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Flota Total</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-white font-mono">{stats.total}</span>
            <span className="text-xs text-slate-400">mulas registradas</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-400/90 font-medium flex items-center gap-1">
            <span>● Ver todas las unidades</span>
          </div>
        </div>

        {/* KPI 2: En Patio de Taller */}
        <div
          onClick={() => setSelectedStatus(selectedStatus === "workshop" ? "all" : "workshop")}
          className={`p-4 rounded-2xl border transition-all cursor-pointer group ${
            selectedStatus === "workshop"
              ? "bg-amber-950/20 border-amber-500 shadow-lg shadow-amber-500/20"
              : "bg-carbon-900/60 border-white/5 hover:border-amber-500/30"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">En Patio Taller</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
              <Wrench className="w-4 h-4 animate-pulse" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-400 font-mono">{stats.inWorkshop}</span>
            <span className="text-xs text-slate-400">en adecuación</span>
          </div>
          <div className="mt-2 text-[11px] text-amber-300 font-medium">
            {selectedStatus === "workshop" ? "✓ Filtrando en patio" : "Filtrar patio activo ➔"}
          </div>
        </div>

        {/* KPI 3: Operando en Carretera */}
        <div
          onClick={() => setSelectedStatus(selectedStatus === "road" ? "all" : "road")}
          className={`p-4 rounded-2xl border transition-all cursor-pointer group ${
            selectedStatus === "road"
              ? "bg-emerald-950/20 border-emerald-500 shadow-lg shadow-emerald-500/20"
              : "bg-carbon-900/60 border-white/5 hover:border-emerald-500/30"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">En Carretera</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-400 font-mono">{stats.onRoad}</span>
            <span className="text-xs text-slate-400">operativas</span>
          </div>
          <div className="mt-2 text-[11px] text-emerald-300 font-medium">
            {selectedStatus === "road" ? "✓ Filtrando en carretera" : "Filtrar disponibles ➔"}
          </div>
        </div>

        {/* KPI 4: Inversión Total Registrada */}
        <div className="p-4 rounded-2xl bg-carbon-900/60 border border-white/5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Inversión Flota</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-xl sm:text-2xl font-black text-white font-mono truncate">
              ${(stats.totalInvested / 1000000).toFixed(1)}M
            </span>
            <span className="text-[10px] text-slate-400">COP facturados</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            En repuestos y mano de obra
          </div>
        </div>
      </div>

      {/* 3. Barra de Filtros por Marca, Búsqueda y Selector de Vista */}
      <div className="space-y-3 p-4 rounded-2xl bg-carbon-900/80 border border-white/10 shadow-lg">
        {/* Fila A: Pestañas de Marcas */}
        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 custom-scrollbar">
          <div className="flex items-center gap-1.5 flex-nowrap">
            {["all", "Kenworth", "Freightliner", "Mack", "Peterbilt", "International"].map((b) => {
              const count =
                b === "all"
                  ? vehicles.length
                  : vehicles.filter((v) => (v.brand || "").toLowerCase() === b.toLowerCase()).length;

              const isSelected = selectedBrand.toLowerCase() === b.toLowerCase();

              return (
                <button
                  key={b}
                  onClick={() => setSelectedBrand(b)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? "bg-amber-500 text-carbon-950 font-black shadow-md shadow-amber-500/20"
                      : "bg-carbon-950/60 text-slate-400 hover:text-white hover:bg-carbon-800 border border-white/5"
                  }`}
                >
                  <span>{b === "all" ? "Todas las Marcas" : b}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isSelected ? "bg-carbon-950/30 text-carbon-950 font-black" : "bg-carbon-800 text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selector de Vista: Cuadrícula vs Tabla */}
          <div className="flex items-center gap-1 p-1 bg-carbon-950 rounded-xl border border-white/10 shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "grid"
                  ? "bg-amber-500 text-carbon-950"
                  : "text-slate-400 hover:text-white"
              }`}
              title="Vista en Cuadrícula"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                viewMode === "table"
                  ? "bg-amber-500 text-carbon-950"
                  : "text-slate-400 hover:text-white"
              }`}
              title="Vista en Tabla Ejecutiva"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Fila B: Buscador Inteligente y Filtro de Estado */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/5">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por placa (WTL-892), transportador, motor o línea..."
              className="w-full pl-10 pr-9 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400 w-full sm:w-auto justify-between sm:justify-end">
            <span>
              Mostrando <strong className="text-amber-400 font-mono">{filteredVehicles.length}</strong> de{" "}
              <strong className="text-white font-mono">{vehicles.length}</strong> mulas
            </span>

            {(selectedBrand !== "all" || selectedStatus !== "all" || search) && (
              <button
                onClick={() => {
                  setSelectedBrand("all");
                  setSelectedStatus("all");
                  setSearch("");
                }}
                className="text-[11px] font-bold text-amber-400 hover:underline cursor-pointer"
              >
                Limpiar Filtros
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 4. Contenedor de Resultados (Modo Grilla o Modo Tabla) */}
      {loading ? (
        <div className="py-24 text-center text-slate-500 space-y-3">
          <div className="inline-block w-9 h-9 border-3 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-xs font-semibold tracking-wider text-slate-400">
            Sincronizando padrón de flota en vivo desde Firebase...
          </p>
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="glass-card p-12 rounded-2xl text-center space-y-4 border border-white/10">
          <Truck className="w-14 h-14 text-slate-600 mx-auto" />
          <h3 className="text-lg font-black text-white">No se encontraron tractomulas con estos filtros</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Prueba ajustando la búsqueda por placa o restablece los filtros de marca y estado.
          </p>
          <button
            onClick={() => {
              setSelectedBrand("all");
              setSelectedStatus("all");
              setSearch("");
            }}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-amber-400 hover:bg-carbon-700 transition-colors"
          >
            Restablecer todos los filtros
          </button>
        </div>
      ) : viewMode === "grid" ? (
        /* VISTA A: CUADRÍCULA DE TARJETAS 3D (GRID) */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVehicles.map((v) => {
            const vOrders = getVehicleOrders(v.plate);
            const activeOrder = vOrders.find((o) => o.estado !== "Entregado" && !o.archivado);
            const truckPhoto =
              v.image_url ||
              DEFAULT_TRUCK_IMAGES[v.brand] ||
              DEFAULT_TRUCK_IMAGES.Kenworth;

            const waLink = getWhatsAppLink(v);

            return (
              <div
                key={v.id}
                className="group rounded-2xl bg-carbon-900 border border-white/10 hover:border-amber-500/50 transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-amber-500/10 flex flex-col justify-between overflow-hidden relative"
              >
                {/* Cabecera / Fotografía Cinemática */}
                <div className="relative h-48 bg-carbon-950 overflow-hidden cursor-pointer" onClick={() => setSelectedVehicleDetail(v)}>
                  <img
                    src={truckPhoto}
                    alt={v.plate}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => {
                      e.target.src = DEFAULT_TRUCK_IMAGES.Kenworth;
                    }}
                  />
                  {/* Degradado ahumado */}
                  <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-carbon-950/30 to-transparent"></div>

                  {/* Placa Colombiana de Servicio Público Realista */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <div className="inline-flex flex-col items-center justify-center bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-carbon-950 px-2.5 py-0.5 rounded-md border-2 border-carbon-950 shadow-lg shadow-black/60">
                      <span className="font-mono font-black text-xs tracking-wider leading-none">
                        {v.plate}
                      </span>
                      <span className="text-[7.5px] font-black uppercase tracking-widest text-carbon-900 leading-tight">
                        {v.city || "COLOMBIA"}
                      </span>
                    </div>

                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-carbon-950/85 backdrop-blur-md text-slate-300 border border-white/15">
                      {v.vehicle_type || "Tractomula"}
                    </span>
                  </div>

                  {/* Insignia de Estado Operativo */}
                  <div className="absolute top-3 right-3">
                    {activeOrder ? (
                      <div className="px-2.5 py-1 rounded-full bg-amber-500 text-carbon-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-lg shadow-amber-500/30 animate-pulse">
                        <Wrench className="w-3 h-3" />
                        <span>En Patio: {activeOrder.estado}</span>
                      </div>
                    ) : (
                      <div className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 backdrop-blur-md">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                        <span>En Carretera</span>
                      </div>
                    )}
                  </div>

                  {/* Título de Marca y Modelo en la foto */}
                  <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-end justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest block">
                        {v.brand}
                      </span>
                      <h3 className="font-black text-base text-white drop-shadow-md truncate">
                        {v.line || "Personalizada"}
                      </h3>
                    </div>
                    <span className="text-xs font-mono font-black text-slate-300 bg-carbon-950/80 px-2 py-0.5 rounded border border-white/10">
                      {v.model || "2024"}
                    </span>
                  </div>
                </div>

                {/* Cuerpo de la Tarjeta con Datos Técnicos */}
                <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5 text-xs">
                    {/* Propietario / Transportador */}
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-carbon-950/80 border border-white/5">
                      <div className="flex items-center gap-2 truncate">
                        <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400 shrink-0">
                          <User className="w-3.5 h-3.5" />
                        </div>
                        <div className="truncate">
                          <p className="text-white font-bold truncate leading-tight">
                            {v.client_name || "Particular"}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate flex items-center gap-1">
                            <MapPin className="w-2.5 h-2.5 text-slate-500" />
                            {v.city || "Colombia"}
                          </p>
                        </div>
                      </div>

                      {waLink && (
                        <a
                          href={waLink}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-carbon-950 text-[11px] font-bold flex items-center gap-1 transition-all"
                          title="Contactar al transportador por WhatsApp"
                        >
                          <Phone className="w-3 h-3" />
                          <span className="hidden sm:inline">WhatsApp</span>
                        </a>
                      )}
                    </div>

                    {/* Especificaciones de Tren Motriz */}
                    <div className="p-2 rounded-xl bg-carbon-950/40 border border-white/5 grid grid-cols-2 gap-2 text-[11px]">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase block font-semibold">Motor</span>
                        <span className="text-slate-200 font-medium truncate block">
                          {v.engine || "Cummins ISX"}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase block font-semibold">Transmisión</span>
                        <span className="text-slate-200 font-medium truncate block">
                          {v.transmission || "Fuller 18 Vel"}
                        </span>
                      </div>
                    </div>

                    {/* Accesorios y Personalizaciones Instaladas */}
                    {Array.isArray(v.accessories) && v.accessories.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                          Equipamiento Mellos Truck:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {v.accessories.slice(0, 3).map((acc, i) => (
                            <span
                              key={i}
                              className="text-[10px] px-2 py-0.5 rounded-md bg-carbon-800 border border-white/10 text-slate-300 font-medium"
                            >
                              {acc}
                            </span>
                          ))}
                          {v.accessories.length > 3 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-400 font-mono">
                              +{v.accessories.length - 3} más
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Nota / Cita si existe */}
                    {v.notes && (
                      <p className="text-[11px] text-slate-400 italic line-clamp-1 bg-carbon-950/30 px-2 py-1 rounded border border-white/5">
                        "{v.notes}"
                      </p>
                    )}
                  </div>

                  {/* Barra de Acciones de la Tarjeta */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setSelectedVehicleDetail(v)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-carbon-800 text-slate-200 hover:text-white hover:bg-carbon-700 flex items-center gap-1 transition-colors cursor-pointer"
                        title="Ver Ficha Técnica 360°"
                      >
                        <FileText className="w-3.5 h-3.5 text-amber-400" />
                        <span>Ficha</span>
                      </button>

                      <button
                        onClick={() => handleOpenEditModal(v)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-400/10 transition-colors cursor-pointer"
                        title="Editar datos de esta mula"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDelete(v.id, v.plate)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                        title="Eliminar del padrón"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleSendToWorkshop(v)}
                      className="px-3 py-1.5 rounded-lg text-xs font-black bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 hover:brightness-110 shadow-md shadow-amber-500/20 flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                    >
                      <Wrench className="w-3 h-3" />
                      <span>Ingresar a Patio</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VISTA B: TABLA EJECUTIVA DE DESPACHO (DATA TABLE) */
        <div className="rounded-2xl bg-carbon-900 border border-white/10 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-carbon-950/80 border-b border-white/10 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Placa</th>
                  <th className="py-3.5 px-4">Vehículo & Línea</th>
                  <th className="py-3.5 px-4">Transportador</th>
                  <th className="py-3.5 px-4">Tren Motriz</th>
                  <th className="py-3.5 px-4">Estado Operativo</th>
                  <th className="py-3.5 px-4">Historial</th>
                  <th className="py-3.5 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredVehicles.map((v) => {
                  const vOrders = getVehicleOrders(v.plate);
                  const activeOrder = vOrders.find((o) => o.estado !== "Entregado" && !o.archivado);
                  const waLink = getWhatsAppLink(v);

                  return (
                    <tr
                      key={v.id}
                      className="hover:bg-carbon-800/40 transition-colors group cursor-pointer"
                      onClick={() => setSelectedVehicleDetail(v)}
                    >
                      {/* Placa */}
                      <td className="py-3.5 px-4">
                        <div className="inline-flex flex-col items-center justify-center bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-carbon-950 px-2 py-0.5 rounded border border-carbon-950 shadow">
                          <span className="font-mono font-black text-xs tracking-wider">
                            {v.plate}
                          </span>
                          <span className="text-[7px] font-black uppercase tracking-widest text-carbon-900">
                            {v.city || "COLOMBIA"}
                          </span>
                        </div>
                      </td>

                      {/* Marca y Línea */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white text-sm">
                          {v.brand} {v.line}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Modelo {v.model || "2024"} • {v.color || "Color Estándar"}
                        </div>
                      </td>

                      {/* Transportador */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-200">
                          {v.client_name || "Particular"}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-2">
                          <span>{v.client_phone || "Sin teléfono"}</span>
                          {waLink && (
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-emerald-400 hover:text-emerald-300"
                              title="WhatsApp"
                            >
                              <Phone className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </td>

                      {/* Tren Motriz */}
                      <td className="py-3.5 px-4">
                        <div className="text-slate-300 font-medium">
                          {v.engine || "Cummins ISX"}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {v.transmission || "Fuller 18 Vel"} • {v.traction || "6x4"}
                        </div>
                      </td>

                      {/* Estado */}
                      <td className="py-3.5 px-4">
                        {activeOrder ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 font-black text-[10px] uppercase">
                            <Wrench className="w-2.5 h-2.5" />
                            En Patio ({activeOrder.estado})
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-bold text-[10px] uppercase">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            En Carretera
                          </span>
                        )}
                      </td>

                      {/* Historial */}
                      <td className="py-3.5 px-4 font-mono text-slate-300">
                        {vOrders.length} orden(es)
                      </td>

                      {/* Acciones */}
                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedVehicleDetail(v)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
                            title="Ficha Técnica"
                          >
                            <FileText className="w-4 h-4 text-amber-400" />
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(v)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-carbon-800"
                            title="Editar"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleSendToWorkshop(v)}
                            className="px-2.5 py-1 rounded-lg text-xs font-black bg-amber-500 text-carbon-950 hover:brightness-110"
                            title="Ingresar a Patio"
                          >
                            Taller
                          </button>
                          <button
                            onClick={() => handleDelete(v.id, v.plate)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: FICHA TÉCNICA 360° & DOSSIER OFICIAL MELLOS TRUCK */}
      {selectedVehicleDetail && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fade-in"
          onClick={() => setSelectedVehicleDetail(null)}
        >
          <div
            className="rounded-3xl max-w-3xl w-full bg-carbon-900 border border-white/20 shadow-2xl overflow-hidden my-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del Expediente */}
            <div className="p-5 bg-carbon-950 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-carbon-950 font-black shadow-lg shadow-amber-500/20">
                  MT
                </div>
                <div>
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block">
                    Expediente Técnico Automotriz • Mellos Truck
                  </span>
                  <h3 className="text-lg font-black text-white">
                    {selectedVehicleDetail.brand} {selectedVehicleDetail.line}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-carbon-800 text-slate-200 hover:text-white flex items-center gap-1.5 border border-white/10"
                  title="Imprimir Ficha Técnica"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Imprimir Ficha</span>
                </button>
                <button
                  onClick={() => setSelectedVehicleDetail(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-carbon-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Contenido del Expediente */}
            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
              {/* Sección Superior: Foto y Resumen de Placa */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                <div className="relative rounded-2xl overflow-hidden h-56 bg-carbon-950 border border-white/10">
                  <img
                    src={
                      selectedVehicleDetail.image_url ||
                      DEFAULT_TRUCK_IMAGES[selectedVehicleDetail.brand] ||
                      DEFAULT_TRUCK_IMAGES.Kenworth
                    }
                    alt={selectedVehicleDetail.plate}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-transparent to-transparent"></div>
                  <div className="absolute bottom-3 left-3">
                    <div className="inline-flex flex-col items-center justify-center bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 text-carbon-950 px-3 py-1 rounded-md border-2 border-carbon-950 shadow-xl">
                      <span className="font-mono font-black text-sm tracking-wider">
                        {selectedVehicleDetail.plate}
                      </span>
                      <span className="text-[8px] font-black uppercase tracking-widest text-carbon-900">
                        {selectedVehicleDetail.city || "COLOMBIA"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Datos del Propietario y Estado */}
                <div className="space-y-3.5">
                  <div className="p-3.5 rounded-2xl bg-carbon-950/80 border border-white/5 space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                      Transportador / Propietario
                    </span>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-black text-white text-base">
                          {selectedVehicleDetail.client_name || "Cliente Particular"}
                        </h4>
                        <p className="text-xs text-slate-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-amber-400" />
                          Radicación: {selectedVehicleDetail.city || "Colombia"}
                        </p>
                      </div>
                      {selectedVehicleDetail.client_phone && (
                        <a
                          href={getWhatsAppLink(selectedVehicleDetail)}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-carbon-950 text-xs font-black flex items-center gap-1.5 transition-all"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Badges de Certificación Mellos Truck */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-carbon-950/50 border border-white/5">
                      <span className="text-[10px] text-slate-500 uppercase block font-semibold">Tipo de Nave</span>
                      <span className="font-bold text-slate-200">
                        {selectedVehicleDetail.vehicle_type || "Tractomula"}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-carbon-950/50 border border-white/5">
                      <span className="text-[10px] text-slate-500 uppercase block font-semibold">Color Cabina</span>
                      <span className="font-bold text-slate-200">
                        {selectedVehicleDetail.color || "Personalizado"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ficha de Ingeniería y Tren Motriz */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Gauge className="w-4 h-4" />
                  Especificaciones de Tren Motriz & Chasis
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-carbon-950 border border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase block">Motor</span>
                    <span className="font-black text-white">{selectedVehicleDetail.engine || "Cummins ISX"}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-carbon-950 border border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase block">Caja</span>
                    <span className="font-black text-white">{selectedVehicleDetail.transmission || "Fuller 18 Vel"}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-carbon-950 border border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase block">Tracción</span>
                    <span className="font-black text-white">{selectedVehicleDetail.traction || "6x4 Doble Troque"}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-carbon-950 border border-white/5">
                    <span className="text-[10px] text-slate-500 uppercase block">Año / Modelo</span>
                    <span className="font-black text-white">{selectedVehicleDetail.model || "2024"}</span>
                  </div>
                </div>
              </div>

              {/* Equipamiento Instalado en Mellos Truck */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Lujos y Accesorios Personalizados Instalados
                </h4>

                {Array.isArray(selectedVehicleDetail.accessories) && selectedVehicleDetail.accessories.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {selectedVehicleDetail.accessories.map((acc, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-carbon-950 border border-amber-500/20 text-xs font-bold text-slate-200 flex items-center gap-2 shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="truncate">{acc}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic bg-carbon-950 p-3 rounded-xl">
                    Aún no se han etiquetado accesorios específicos en esta ficha.
                  </p>
                )}
              </div>

              {/* Historial de Órdenes y Servicios en Mellos Truck */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    Historial de Adecuaciones en Patio
                  </h4>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    {getVehicleOrders(selectedVehicleDetail.plate).length} Órdenes
                  </span>
                </div>

                <div className="space-y-2">
                  {getVehicleOrders(selectedVehicleDetail.plate).length === 0 ? (
                    <div className="p-4 rounded-xl bg-carbon-950/60 text-center text-xs text-slate-400">
                      Esta tractomula no registra órdenes pasadas aún en el sistema.
                    </div>
                  ) : (
                    getVehicleOrders(selectedVehicleDetail.plate).map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3 rounded-xl bg-carbon-950 border border-white/5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">
                              {ord.descripcion || "Mano de obra y adecuación artesanal"}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-500/20 text-amber-400">
                              {ord.estado}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Fecha: {new Date(ord.fecha_ingreso || Date.now()).toLocaleDateString("es-CO")}
                          </p>
                        </div>
                        <span className="font-mono font-black text-amber-400 text-sm">
                          ${Number(ord.costo_total || 0).toLocaleString()} COP
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Footer del Modal */}
            <div className="p-4 bg-carbon-950 border-t border-white/10 flex items-center justify-between gap-3">
              <button
                onClick={() => {
                  const v = selectedVehicleDetail;
                  setSelectedVehicleDetail(null);
                  handleOpenEditModal(v);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-200 hover:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                <span>Editar Ficha Técnica</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedVehicleDetail(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => {
                    const v = selectedVehicleDetail;
                    setSelectedVehicleDetail(null);
                    handleSendToWorkshop(v);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 hover:brightness-110 shadow-lg shadow-amber-500/20 flex items-center gap-1.5 cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Ingresar a Patio de Taller</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: REGISTRAR O EDITAR VEHÍCULO */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="rounded-3xl max-w-2xl w-full bg-carbon-900 border border-white/20 p-6 space-y-5 my-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    {editVehicle ? `Editar Ficha: ${editVehicle.plate}` : "Registrar Nueva Mula en la Flota"}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Ingresa los datos automotrices y de equipamiento para seguimiento y órdenes.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowFormModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4">
              {/* Placa, Ciudad y Transportador */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Placa Colombiana *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.plate}
                    onChange={(e) => setForm({ ...form, plate: e.target.value.toUpperCase() })}
                    placeholder="WTL-892"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white uppercase font-mono font-bold tracking-widest focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Ciudad de Matrícula
                  </label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Bogotá D.C."
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Transportador / Cliente
                  </label>
                  <select
                    value={form.client_id}
                    onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="">-- Seleccionar cliente --</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.city || "Colombia"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Marca, Línea y Modelo */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Marca</label>
                  <select
                    value={form.brand}
                    onChange={(e) => {
                      const newBrand = e.target.value;
                      const suggested = SUGGESTED_LINES[newBrand]?.[0] || "";
                      setForm({ ...form, brand: newBrand, line: suggested });
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50 font-bold"
                  >
                    <option value="Kenworth">Kenworth</option>
                    <option value="Freightliner">Freightliner</option>
                    <option value="Mack">Mack</option>
                    <option value="Peterbilt">Peterbilt</option>
                    <option value="International">International</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Línea / Versión</label>
                  <input
                    type="text"
                    value={form.line}
                    onChange={(e) => setForm({ ...form, line: e.target.value })}
                    placeholder="T800 Aerocab"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                  {/* Sugerencias Rápidas */}
                  {SUGGESTED_LINES[form.brand] && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {SUGGESTED_LINES[form.brand].slice(0, 3).map((sug, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setForm({ ...form, line: sug })}
                          className="text-[9px] text-amber-400 hover:underline bg-carbon-950/60 px-1 py-0.5 rounded border border-white/5"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Año / Modelo</label>
                  <input
                    type="text"
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="2024"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* Especificaciones Mecánicas: Motor, Transmisión y Tracción */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Motor</label>
                  <input
                    type="text"
                    value={form.engine}
                    onChange={(e) => setForm({ ...form, engine: e.target.value })}
                    placeholder="Cummins ISX 450 HP"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Transmisión</label>
                  <input
                    type="text"
                    value={form.transmission}
                    onChange={(e) => setForm({ ...form, transmission: e.target.value })}
                    placeholder="Eaton Fuller 18 Vel"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Tracción / Ejes</label>
                  <input
                    type="text"
                    value={form.traction}
                    onChange={(e) => setForm({ ...form, traction: e.target.value })}
                    placeholder="6x4 Doble Troque"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* Color y Tipo */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Tipo de Vehículo</label>
                  <select
                    value={form.vehicle_type}
                    onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  >
                    {vehicleTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Color de Cabina</label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    placeholder="Azul Medianoche Metalizado"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* Selector Visual de Accesorios Instalados */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                  <span>Accesorios y Modificaciones Instaladas</span>
                  <span className="text-[10px] text-amber-400 font-normal">
                    Haz clic para marcar los que tenga instalados
                  </span>
                </label>
                <div className="flex flex-wrap gap-1.5 p-3 rounded-2xl bg-carbon-950 border border-white/5 max-h-36 overflow-y-auto custom-scrollbar">
                  {AVAILABLE_ACCESSORIES.map((acc, i) => {
                    const isChecked = form.accessories.includes(acc);
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleAccessorySelection(acc)}
                        className={`text-xs px-2.5 py-1 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                          isChecked
                            ? "bg-amber-500 text-carbon-950 shadow-md shadow-amber-500/20"
                            : "bg-carbon-900 text-slate-400 hover:text-white border border-white/5"
                        }`}
                      >
                        {isChecked ? <CheckCircle2 className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        <span>{acc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Foto de la Tractomula */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Fotografía de la Tractomula
                </label>
                <ImageUploader
                  label="Foto del Camión"
                  value={form.image_url}
                  onChange={(url) => setForm({ ...form, image_url: url })}
                  category="workshop"
                  mockupTitle={form.plate ? `Mula ${form.plate}` : "Tractomula en Flota"}
                  mockupBadge={form.brand}
                  mockupSubtitle={`${form.line || ""} - ${form.color || ""}`}
                />
              </div>

              {/* Notas y Observaciones */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Observaciones Técnicas / Historial Previo
                </label>
                <textarea
                  rows="2"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder='Bomper de 20" instalado en taller, visera espejo, cornetas Hadley...'
                  className="w-full px-3 py-2 rounded-xl bg-carbon-950 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                ></textarea>
              </div>

              {/* Botonera de Guardado */}
              <div className="flex justify-end gap-2.5 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:bg-carbon-700 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-amber-400 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/25 hover:brightness-110 cursor-pointer"
                >
                  {editVehicle ? "Guardar Cambios en Firebase" : "Registrar Vehículo en Firebase"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}