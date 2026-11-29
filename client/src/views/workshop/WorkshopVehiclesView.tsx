import React, { useState } from 'react';
import {
  Truck,
  Plus,
  Search,
  Wrench,
  Trash2,
  MessageCircle,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  useWorkshopVehicles,
  useCreateWorkshopVehicle,
  useUpdateWorkshopVehicle,
  useDeleteWorkshopVehicle,
} from '@/hooks/useWorkshop';
import type { WorkshopVehicle } from '@/types/workshop';

export const WorkshopVehiclesView: React.FC = () => {
  const { user } = useAuth();
  const companyId = user?.companyId || '';

  const { data: vehicles = [] } = useWorkshopVehicles(companyId);

  const createVehMutation = useCreateWorkshopVehicle();
  const updateVehMutation = useUpdateWorkshopVehicle();
  const deleteVehMutation = useDeleteWorkshopVehicle();

  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<WorkshopVehicle | null>(null);

  // Form states
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('Kenworth');
  const [line, setLine] = useState('');
  const [model, setModel] = useState('2024');
  const [color, setColor] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [engine, setEngine] = useState('');
  const [transmission, setTransmission] = useState('');
  const [traction, setTraction] = useState('6x4 Doble Troque');
  const [notes, setNotes] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/showroom/kenworth_after.jpg');

  const openCreateModal = () => {
    setEditingVehicle(null);
    setPlate('');
    setBrand('Kenworth');
    setLine('T800 Aerocab');
    setModel('2024');
    setColor('Azul & Cromo');
    setClientName('');
    setClientPhone('');
    setEngine('Cummins ISX 450 HP');
    setTransmission('Eaton Fuller 18 Vel');
    setTraction('6x4 Doble Troque');
    setNotes('');
    setImageUrl('/images/showroom/kenworth_after.jpg');
    setModalOpen(true);
  };

  const openEditModal = (veh: WorkshopVehicle) => {
    setEditingVehicle(veh);
    setPlate(veh.plate);
    setBrand(veh.brand);
    setLine(veh.line);
    setModel(veh.model || '');
    setColor(veh.color || '');
    setClientName(veh.client_name || '');
    setClientPhone(veh.client_phone || '');
    setEngine(veh.engine || '');
    setTransmission(veh.transmission || '');
    setTraction(veh.traction || '6x4 Doble Troque');
    setNotes(veh.notes || '');
    setImageUrl(veh.image_url || '/images/showroom/kenworth_after.jpg');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate || !brand || !line) return;

    if (editingVehicle) {
      await updateVehMutation.mutateAsync({
        companyId,
        id: editingVehicle.id,
        data: {
          plate: plate.toUpperCase(),
          brand,
          line,
          model,
          color,
          client_name: clientName,
          client_phone: clientPhone,
          engine,
          transmission,
          traction,
          notes,
          image_url: imageUrl,
        },
      });
    } else {
      await createVehMutation.mutateAsync({
        companyId,
        data: {
          plate: plate.toUpperCase(),
          brand,
          line,
          model,
          color,
          client_name: clientName,
          client_phone: clientPhone,
          engine,
          transmission,
          traction,
          notes,
          image_url: imageUrl,
        },
      });
    }
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Deseas eliminar este camión del registro de la flota?')) {
      await deleteVehMutation.mutateAsync({ companyId, id });
    }
  };

  const filteredVehicles = vehicles.filter((v) => {
    const q = searchQuery.toLowerCase();
    return (
      v.plate.toLowerCase().includes(q) ||
      v.brand.toLowerCase().includes(q) ||
      v.line.toLowerCase().includes(q) ||
      (v.client_name && v.client_name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
            <Truck className="w-4 h-4" />
            <span>Registro de Pesados & Mulas</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Flota de Mulas & Camiones</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Historial de vehículos atendidos, configuraciones de chasis, motores y clientes asociados.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Mula</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Buscar por placa (ej: WTL-892), marca, dueño..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
        />
      </div>

      {/* Vehicles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredVehicles.length > 0 ? (
          filteredVehicles.map((veh) => (
            <div
              key={veh.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-md flex flex-col hover:border-amber-500/40 transition group"
            >
              <div className="relative h-44 bg-slate-950 overflow-hidden">
                <img
                  src={veh.image_url || '/images/showroom/kenworth_after.jpg'}
                  alt={veh.line}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/85 backdrop-blur-md border border-amber-500/40 text-amber-400 font-mono font-black text-xs tracking-wider">
                  {veh.plate}
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider">
                  {veh.brand} {veh.model}
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {veh.brand} {veh.line}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {veh.color || 'Color estándar'} • {veh.traction || '6x4'}
                  </p>

                  <div className="mt-3 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800/80 text-xs space-y-1">
                    <p className="text-slate-600 dark:text-slate-300 font-medium">
                      <strong>Dueño:</strong> {veh.client_name || 'Sin asignar'}
                    </p>
                    {veh.client_phone && (
                      <p className="text-slate-500 font-mono text-[11px]">
                        <strong>Tel:</strong> {veh.client_phone}
                      </p>
                    )}
                    {veh.engine && (
                      <p className="text-slate-500 text-[11px]">
                        <strong>Motor:</strong> {veh.engine}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  {veh.client_phone ? (
                    <a
                      href={`https://wa.me/${veh.client_phone.replace(/\D/g, '')}?text=Hola%20${encodeURIComponent(
                        veh.client_name || ''
                      )},%20te%20escribimos%20desde%20el%20taller`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  ) : (
                    <span className="text-[11px] text-slate-400">Sin teléfono</span>
                  )}

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(veh)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Editar"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(veh.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Eliminar"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-16 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            No hay camiones registrados en la flota todavía.
          </div>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-xl my-8 rounded-2xl bg-slate-900 border border-amber-500/30 p-6 shadow-2xl text-slate-100">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-white mb-4">
              {editingVehicle ? 'Editar Mula / Camión' : 'Registrar Mula en la Flota'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Placa *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="WTL-892"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value.toUpperCase())}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Marca *
                  </label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Kenworth">Kenworth</option>
                    <option value="Mack">Mack</option>
                    <option value="Peterbilt">Peterbilt</option>
                    <option value="Freightliner">Freightliner</option>
                    <option value="International">International</option>
                    <option value="Volvo">Volvo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Línea *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="T800 Aerocab"
                    value={line}
                    onChange={(e) => setLine(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Nombre del Dueño / Cliente
                  </label>
                  <input
                    type="text"
                    placeholder="Don Carlos Rodríguez"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="tel"
                    placeholder="573104567890"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Motor
                  </label>
                  <input
                    type="text"
                    placeholder="Cummins ISX 450 HP"
                    value={engine}
                    onChange={(e) => setEngine(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Transmisión
                  </label>
                  <input
                    type="text"
                    placeholder="Eaton Fuller 18 Vel"
                    value={transmission}
                    onChange={(e) => setTransmission(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Tracción
                  </label>
                  <input
                    type="text"
                    placeholder="6x4 Doble Troque"
                    value={traction}
                    onChange={(e) => setTraction(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Foto del Vehículo
                </label>
                <input
                  type="text"
                  placeholder="/images/showroom/kenworth_after.jpg"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkshopVehiclesView;
