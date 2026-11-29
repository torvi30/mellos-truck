import React, { useState } from 'react';
import {
  Sparkles,
  Plus,
  Trash2,
  ExternalLink,
  Wrench,
  X,
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import {
  useShowroomProjects,
  useCreateShowroomProject,
  useUpdateShowroomProject,
  useDeleteShowroomProject,
} from '@/hooks/useWorkshop';
import { BeforeAfterSlider } from '@/components/workshop/BeforeAfterSlider';
import type { ShowroomProject } from '@/types/workshop';
import { generateVehicleSlug } from '@/services/workshopService';

export const WorkshopShowroomView: React.FC = () => {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const { data: company } = useCompany(companyId);

  const { data: projects = [] } = useShowroomProjects(companyId);
  const createProjMutation = useCreateShowroomProject();
  const updateProjMutation = useUpdateShowroomProject();
  const deleteProjMutation = useDeleteShowroomProject();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ShowroomProject | null>(null);

  // Form state
  const [clientName, setClientName] = useState('');
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('Kenworth');
  const [line, setLine] = useState('');
  const [color, setColor] = useState('');
  const [description, setDescription] = useState('');
  const [beforeUrl, setBeforeUrl] = useState('/images/showroom/kenworth_before.jpg');
  const [afterUrl, setAfterUrl] = useState('/images/showroom/kenworth_after.jpg');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const companyTag = company?.companyTag || company?.slug || '';

  const openCreateModal = () => {
    setEditingProject(null);
    setClientName('Don Carlos Rodríguez');
    setPlate('WTL-892');
    setBrand('Kenworth');
    setLine('T800 Aerocab');
    setColor('Azul Medianoche & Cromo');
    setDescription('Transformación de alto nivel con bomper de 20 pulgadas, visera espejo y luces LED.');
    setBeforeUrl('/images/showroom/kenworth_before.jpg');
    setAfterUrl('/images/showroom/kenworth_after.jpg');
    setModalOpen(true);
  };

  const openEditModal = (proj: ShowroomProject) => {
    setEditingProject(proj);
    setClientName(proj.clientName || '');
    setPlate(proj.plate);
    setBrand(proj.brand);
    setLine(proj.line);
    setColor(proj.color || '');
    setDescription(proj.description || '');
    setBeforeUrl(proj.before_url);
    setAfterUrl(proj.after_url);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate || !brand || !line) return;

    const slug = generateVehicleSlug(brand, line, plate);
    const magicToken = `tok_${plate.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Date.now()}`;

    if (editingProject) {
      await updateProjMutation.mutateAsync({
        companyId,
        id: editingProject.id,
        data: {
          clientName,
          plate: plate.toUpperCase(),
          brand,
          line,
          color,
          description,
          before_url: beforeUrl,
          after_url: afterUrl,
          slug,
        },
      });
    } else {
      await createProjMutation.mutateAsync({
        companyId,
        data: {
          clientName,
          plate: plate.toUpperCase(),
          brand,
          line,
          color,
          description,
          status: 'Entregado',
          slug,
          magicToken,
          before_url: beforeUrl,
          after_url: afterUrl,
          views: 1,
          specs: [
            { icon: '⏱️', label: 'Tiempo en Taller', value: '8 Días Hábiles' },
            { icon: '🛡️', label: 'Garantía Soldadura', value: 'De por Vida (TIG)' },
            { icon: '💎', label: 'Acabado Principal', value: 'Inox 304 Espejo' },
            { icon: '⚡', label: 'Nivel Modificación', value: 'Stage 3 (Full Custom)' },
          ],
          hotspots: [
            {
              id: 'bumper',
              tag: 'BOMPER ARTESANAL',
              title: 'Bomper de Acero Inox 20" Corte Láser',
              subtitle: 'Corte láser computarizado de alta definición con soldadura TIG.',
              image: '/images/showroom/detail_bumper_chrome.jpg',
              x: 28,
              y: 78,
            },
            {
              id: 'visera',
              tag: 'VISERA & CORNETAS',
              title: 'Visera Americana Espejo & Cornetas',
              subtitle: 'Acero inoxidable calidad 304 con doble corneta Hadley neumática.',
              image: '/images/showroom/detail_visera_cornetas.jpg',
              x: 68,
              y: 20,
            },
          ],
        },
      });
    }
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Deseas eliminar este proyecto del showroom?')) {
      await deleteProjMutation.mutateAsync({ companyId, id });
    }
  };

  const handleCopyLink = (proj: ShowroomProject) => {
    const fullUrl = `${window.location.origin}/${companyTag}/galeria/${proj.slug}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(proj.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Exhibición de Alto Impacto</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Showroom Studio & Proyectos</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Curaduría de transformaciones en alta resolución con slider interactivo de antes y después y puntos de inspección.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Proyecto</span>
        </button>
      </div>

      {/* Projects List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {projects.length > 0 ? (
          projects.map((proj) => {
            const publicUrl = `/${companyTag}/galeria/${proj.slug}`;
            return (
              <div
                key={proj.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-md flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500 text-[10px] font-black uppercase tracking-widest border border-amber-500/30">
                        {proj.plate}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                        {proj.brand} {proj.line}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Cliente: {proj.clientName || 'Sin asignar'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(proj)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(proj.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Interactive Slider Preview */}
                  <div className="my-3">
                    <BeforeAfterSlider
                      beforeImage={proj.before_url}
                      afterImage={proj.after_url}
                      aspectRatio="16/9"
                    />
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                    {proj.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleCopyLink(proj)}
                    className="font-bold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === proj.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === proj.id ? '¡Enlace Copiado!' : 'Copiar Magic Link'}</span>
                  </button>

                  <a
                    href={publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold flex items-center gap-1.5"
                  >
                    <span>Ver Ficha 4K</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full py-16 text-center text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            No hay proyectos configurados en el Showroom todavía. Haz clic en "Nuevo Proyecto" o puebla los datos demo en Patio.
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
              {editingProject ? 'Editar Proyecto Showroom' : 'Nuevo Proyecto para Showroom'}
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
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Línea / Modelo *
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
                    Nombre del Cliente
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
                    Color
                  </label>
                  <input
                    type="text"
                    placeholder="Azul & Cromo"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Descripción Resumida
                </label>
                <textarea
                  rows={2}
                  placeholder="Detalla bomper, visera, rines y acabados en acero inoxidable 304..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Foto ANTES (Ingreso)
                  </label>
                  <input
                    type="text"
                    value={beforeUrl}
                    onChange={(e) => setBeforeUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Foto DESPUÉS (Entrega)
                  </label>
                  <input
                    type="text"
                    value={afterUrl}
                    onChange={(e) => setAfterUrl(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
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

export default WorkshopShowroomView;
