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
} from "lucide-react";

const DEFAULT_TRUCK_IMAGES = {
  Kenworth: "/images/showroom/kenworth_after.jpg",
  Mack: "/images/showroom/mack_truck_custom.jpg",
  Peterbilt: "/images/showroom/peterbilt_truck_custom.jpg",
  Freightliner: "/images/showroom/kenworth_before.jpg",
  International: "/images/showroom/detail_bumper_chrome.jpg",
};

export default function VehiclesPage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [clients, setClients] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [historyVehicle, setHistoryVehicle] = useState(null);

  const [form, setForm] = useState({
    client_id: "",
    plate: "",
    brand: "Kenworth",
    line: "T800 Aerocab",
    model: "2024",
    vehicle_type: "Tractomula",
    color: "",
    image_url: "",
    notes: "",
  });

  const vehicleTypes = [
    "Tractomula",
    "Camión Pesado",
    "Volqueta",
    "Turbo",
    "Furgón",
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

  const filteredVehicles = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return vehicles;
    return vehicles.filter((v) => {
      return (
        (v.plate || "").toLowerCase().includes(term) ||
        (v.brand || "").toLowerCase().includes(term) ||
        (v.line || "").toLowerCase().includes(term) ||
        (v.client_name || "").toLowerCase().includes(term)
      );
    });
  }, [vehicles, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.plate) {
      showErrorToast("La placa es obligatoria");
      return;
    }

    const matchedClient = clients.find((c) => String(c.id) === String(form.client_id));

    try {
      const res = await vehiclesService.create({
        ...form,
        client_name: matchedClient ? matchedClient.name : "Cliente Particular",
        client_phone: matchedClient ? matchedClient.phone : "",
      });

      if (res.vehicleId) {
        showSuccessToast(`Mula con placa ${form.plate.toUpperCase()} registrada con éxito`);
        setShowModal(false);
        setForm({
          client_id: "",
          plate: "",
          brand: "Kenworth",
          line: "T800 Aerocab",
          model: "2024",
          vehicle_type: "Tractomula",
          color: "",
          image_url: "",
          notes: "",
        });
        await loadData();
      }
    } catch (err) {
      showErrorToast("Error registrando vehículo");
    }
  };

  const handleDelete = async (vehicleId, plate) => {
    const confirm = await showConfirmAlert(
      `¿Eliminar vehículo ${plate}?`,
      "Esta acción retirará el camión del padrón de la flota."
    );
    if (!confirm) return;

    try {
      await vehiclesService.delete(vehicleId);
      showSuccessToast(`Vehículo ${plate} eliminado`);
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

  const getVehicleOrders = (plate) => {
    if (!plate) return [];
    const cleanPlate = plate.toUpperCase().trim();
    return orders.filter((o) => (o.placa || "").toUpperCase().trim() === cleanPlate);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Header de Flota */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-500 uppercase tracking-widest mb-1">
            <Truck className="w-4 h-4" />
            <span>Padrón de Vehículos & Pesados • Firebase Cloud</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Flota de Tractomulas Registradas
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Registro de camiones vinculados a transportadores con ingreso en 1-clic a patio de taller.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110 transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Registrar Nueva Mula</span>
        </button>
      </div>

      {/* 2. Barra de Búsqueda y Métricas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por placa, marca, línea o transportador..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-carbon-900 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 transition-colors"
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span>Total en Flota: <strong className="text-amber-400 font-mono text-sm">{vehicles.length}</strong></span>
          <span>•</span>
          <span>Clientes Vinculados: <strong className="text-white font-mono text-sm">{clients.length}</strong></span>
        </div>
      </div>

      {/* 3. Grid de Vehículos */}
      {loading ? (
        <div className="py-20 text-center text-slate-500">
          <div className="inline-block w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mb-3"></div>
          <p className="text-xs">Cargando flota desde Firebase...</p>
        </div>
      ) : filteredVehicles.length === 0 ? (
        <div className="glass-card p-12 rounded-2xl text-center space-y-3">
          <Truck className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No se encontraron vehículos</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Registra una nueva mula para asignarla a órdenes de trabajo y control de patio.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVehicles.map((v) => {
            const vOrders = getVehicleOrders(v.plate);
            const activeOrder = vOrders.find((o) => o.estado !== "Entregado" && !o.archivado);
            const truckPhoto =
              v.image_url ||
              DEFAULT_TRUCK_IMAGES[v.brand] ||
              DEFAULT_TRUCK_IMAGES.Kenworth;

            return (
              <div
                key={v.id}
                className="glass-card rounded-2xl overflow-hidden border border-white/10 hover:border-amber-500/40 transition-all flex flex-col justify-between group shadow-xl"
              >
                {/* Foto de la Mula */}
                <div className="relative h-44 bg-carbon-950 overflow-hidden">
                  <img
                    src={truckPhoto}
                    alt={v.plate}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.target.src = DEFAULT_TRUCK_IMAGES.Kenworth;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-carbon-950 via-carbon-950/20 to-transparent"></div>

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="font-mono font-black text-xs px-2.5 py-1 rounded-lg bg-carbon-950/90 backdrop-blur-md border border-white/20 text-amber-400 shadow-md">
                      {v.plate}
                    </span>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-carbon-900/80 backdrop-blur-md text-slate-300 border border-white/10">
                      {v.vehicle_type || "Tractomula"}
                    </span>
                  </div>

                  {activeOrder && (
                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-amber-500 text-carbon-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-lg animate-pulse">
                      <Wrench className="w-2.5 h-2.5" />
                      <span>En Patio: {activeOrder.estado}</span>
                    </div>
                  )}

                  <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
                    <span className="font-black text-sm text-white drop-shadow truncate">
                      {v.brand} {v.line}
                    </span>
                    <span className="text-[11px] font-mono text-amber-400 drop-shadow">
                      {v.model || "2024"}
                    </span>
                  </div>
                </div>

                {/* Contenido / Info */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-xl bg-carbon-950/60 border border-white/5">
                      <div className="flex items-center gap-1.5 truncate">
                        <User className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                        <span className="text-slate-300 truncate">
                          {v.client_name || "Particular"}
                        </span>
                      </div>
                      {v.client_phone && (
                        <a
                          href={`https://wa.me/${v.client_phone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-emerald-400 hover:text-emerald-300 p-1"
                          title="Contactar por WhatsApp"
                        >
                          <Phone className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400">
                      <div className="flex items-center gap-1">
                        <Palette className="w-3 h-3 text-slate-500" />
                        <span className="truncate">{v.color || "Color Estándar"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Layers className="w-3 h-3 text-slate-500" />
                        <span>Historial: {vOrders.length} orden(es)</span>
                      </div>
                    </div>

                    {v.notes && (
                      <p className="text-[11px] text-slate-400 italic bg-carbon-950/40 p-2 rounded-lg border border-white/5 line-clamp-2">
                        "{v.notes}"
                      </p>
                    )}
                  </div>

                  {/* Botonera de Acciones Rápidas */}
                  <div className="pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setHistoryVehicle(v)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-carbon-800 text-slate-300 hover:text-white hover:bg-carbon-700 flex items-center gap-1"
                        title="Ver historial de órdenes de esta mula"
                      >
                        <Clock className="w-3 h-3" />
                        <span>Historial ({vOrders.length})</span>
                      </button>

                      <button
                        onClick={() => handleDelete(v.id, v.plate)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        title="Eliminar vehículo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleSendToWorkshop(v)}
                      className="px-3 py-1.5 rounded-lg text-xs font-black bg-gradient-to-r from-amber-500 to-amber-600 text-carbon-950 hover:brightness-110 shadow-md shadow-amber-500/20 flex items-center gap-1 transition-all"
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
      )}

      {/* MODAL 1: Registrar Vehículo con ImageUploader */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card max-w-xl w-full rounded-2xl p-6 space-y-4 border border-white/15 my-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold text-white">Registrar Mula en la Flota</h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Placa *</label>
                  <input
                    type="text"
                    required
                    value={form.plate}
                    onChange={(e) => setForm({ ...form, plate: e.target.value })}
                    placeholder="WTL-892"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white uppercase font-mono focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Transportador Asignado</label>
                  <select
                    value={form.client_id}
                    onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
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

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Marca</label>
                  <select
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="Kenworth">Kenworth</option>
                    <option value="Mack">Mack</option>
                    <option value="Peterbilt">Peterbilt</option>
                    <option value="Freightliner">Freightliner</option>
                    <option value="International">International</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Línea</label>
                  <input
                    type="text"
                    value={form.line}
                    onChange={(e) => setForm({ ...form, line: e.target.value })}
                    placeholder="T800 Aerocab"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Modelo (Año)</label>
                  <input
                    type="text"
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="2024"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Tipo de Vehículo</label>
                  <select
                    value={form.vehicle_type}
                    onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  >
                    {vehicleTypes.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Color de Cabina</label>
                  <input
                    type="text"
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    placeholder="Azul Medianoche Metalizado"
                    className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* Subida de Foto con ImageUploader */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Foto de la Tractomula (Opcional)
                </label>
                <ImageUploader
                  label="Foto de la Mula"
                  value={form.image_url}
                  onChange={(url) => setForm({ ...form, image_url: url })}
                  category="workshop"
                  mockupTitle={form.plate ? `Mula ${form.plate}` : "Tractomula en Flota"}
                  mockupBadge={form.brand}
                  mockupSubtitle={`${form.line || ""} - ${form.color || ""}`}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Notas de Accesorios / Modificaciones Previas
                </label>
                <textarea
                  rows="2"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder='Bomper de 20" instalado, visera espejo, cornetas Hadley...'
                  className="w-full px-3 py-2 rounded-xl bg-carbon-900 border border-white/10 text-xs text-white focus:outline-none focus:border-amber-500/50"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:bg-carbon-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-amber-500 text-carbon-950 shadow-lg shadow-amber-500/20 hover:brightness-110"
                >
                  Registrar Vehículo en Firebase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Historial de Órdenes de la Mula */}
      {historyVehicle && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setHistoryVehicle(null)}
        >
          <div
            className="glass-card max-w-2xl w-full rounded-2xl p-6 space-y-4 border border-white/15 bg-carbon-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/25">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    Historial de Taller: {historyVehicle.brand} {historyVehicle.line}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Placa: <strong className="text-amber-400 font-mono">{historyVehicle.plate}</strong> • Propietario: {historyVehicle.client_name || "Particular"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setHistoryVehicle(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-carbon-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Listado de Órdenes */}
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
              {getVehicleOrders(historyVehicle.plate).length === 0 ? (
                <div className="p-8 text-center text-slate-400 space-y-2">
                  <Wrench className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="text-xs">Esta mula aún no tiene registros de ingresos en patio.</p>
                  <button
                    onClick={() => {
                      setHistoryVehicle(null);
                      handleSendToWorkshop(historyVehicle);
                    }}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-carbon-950 hover:brightness-110"
                  >
                    Crear Primer Ingreso a Taller
                  </button>
                </div>
              ) : (
                getVehicleOrders(historyVehicle.plate).map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-xl bg-carbon-950/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          {ord.estado}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Ingreso: {new Date(ord.fecha_ingreso || Date.now()).toLocaleDateString("es-CO")}
                        </span>
                      </div>
                      <p className="text-xs text-white font-medium line-clamp-1">
                        {ord.descripcion || "Mano de obra artesanal y lujos."}
                      </p>
                      <div className="text-[11px] text-slate-400 flex items-center gap-3">
                        <span>Repuestos: {ord.items?.length || 0}</span>
                        <span>•</span>
                        <span>Total: <strong className="text-amber-400">${Number(ord.costo_total || 0).toLocaleString()} COP</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      {ord.slug && (
                        <Link
                          to={`/galeria/${ord.slug}`}
                          target="_blank"
                          className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500 hover:text-carbon-950 flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          <span>Showroom</span>
                        </Link>
                      )}
                      <Link
                        to="/admin/workshop"
                        className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-carbon-800 text-slate-200 hover:text-white flex items-center gap-1"
                      >
                        <Wrench className="w-3 h-3" />
                        <span>Ver en Tablero</span>
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-white/10">
              <button
                onClick={() => setHistoryVehicle(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-carbon-800 text-slate-300 hover:bg-carbon-700"
              >
                Cerrar Historial
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}