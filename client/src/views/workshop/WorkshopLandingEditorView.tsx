import React, { useState, useEffect } from 'react';
import {
  Globe,
  Save,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany } from '@/hooks/useCompanies';
import {
  useWorkshopLandingConfig,
  useSaveWorkshopLandingConfig,
} from '@/hooks/useWorkshop';
import { DEFAULT_WORKSHOP_LANDING_CONFIG } from '@/types/workshop';
import type { WorkshopLandingConfig } from '@/types/workshop';

export const WorkshopLandingEditorView: React.FC = () => {
  const { user } = useAuth();
  const companyId = user?.companyId || '';
  const { data: company } = useCompany(companyId);

  const { data: savedConfig } = useWorkshopLandingConfig(companyId);
  const saveConfigMutation = useSaveWorkshopLandingConfig();

  const [activeTab, setActiveTab] = useState<'hero' | 'general' | 'announcement' | 'metrics' | 'testimonials'>('hero');
  const [formData, setFormData] = useState<Omit<WorkshopLandingConfig, 'companyId'>>(DEFAULT_WORKSHOP_LANDING_CONFIG);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (savedConfig) {
      setFormData({
        whatsappNumber: savedConfig.whatsappNumber || DEFAULT_WORKSHOP_LANDING_CONFIG.whatsappNumber,
        whatsappDefaultMsg: savedConfig.whatsappDefaultMsg || DEFAULT_WORKSHOP_LANDING_CONFIG.whatsappDefaultMsg,
        instagramUser: savedConfig.instagramUser || DEFAULT_WORKSHOP_LANDING_CONFIG.instagramUser,
        instagramUrl: savedConfig.instagramUrl || DEFAULT_WORKSHOP_LANDING_CONFIG.instagramUrl,
        locationText: savedConfig.locationText || DEFAULT_WORKSHOP_LANDING_CONFIG.locationText,
        googleMapsUrl: savedConfig.googleMapsUrl || DEFAULT_WORKSHOP_LANDING_CONFIG.googleMapsUrl,
        wazeUrl: savedConfig.wazeUrl || DEFAULT_WORKSHOP_LANDING_CONFIG.wazeUrl,
        openingHours: savedConfig.openingHours || DEFAULT_WORKSHOP_LANDING_CONFIG.openingHours,
        workshopNotice: savedConfig.workshopNotice || DEFAULT_WORKSHOP_LANDING_CONFIG.workshopNotice,
        announcementBar: savedConfig.announcementBar || DEFAULT_WORKSHOP_LANDING_CONFIG.announcementBar,
        hero: savedConfig.hero || DEFAULT_WORKSHOP_LANDING_CONFIG.hero,
        metrics: savedConfig.metrics || DEFAULT_WORKSHOP_LANDING_CONFIG.metrics,
        beforeAfter: savedConfig.beforeAfter || DEFAULT_WORKSHOP_LANDING_CONFIG.beforeAfter,
        testimonials: savedConfig.testimonials || DEFAULT_WORKSHOP_LANDING_CONFIG.testimonials,
      });
    }
  }, [savedConfig]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveConfigMutation.mutateAsync({
      companyId,
      data: formData,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const companyTag = company?.companyTag || company?.slug || '';
  const previewUrl = `/${companyTag}/taller`;

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest mb-1">
            <Globe className="w-4 h-4" />
            <span>CMS de Página Web Comercial</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Editor de Página Web (Landing)</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Personaliza los textos del encabezado, barra de anuncios, métricas de taller y canales de WhatsApp.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {companyTag && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 border border-slate-700 transition"
            >
              <ExternalLink className="w-4 h-4 text-amber-400" />
              <span>Ver Landing en Vivo</span>
            </a>
          )}
          <button
            onClick={handleSave}
            disabled={saveConfigMutation.isPending}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-500/20 cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saveConfigMutation.isPending ? 'Guardando...' : 'Guardar Cambios'}</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>¡Configuración de la página web guardada exitosamente en Firestore!</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'hero', label: '1. Hero & Portada' },
          { id: 'announcement', label: '2. Barra de Anuncios' },
          { id: 'general', label: '3. Contacto & Ubicación' },
          { id: 'metrics', label: '4. Métricas de Taller' },
          { id: 'testimonials', label: '5. Testimonios' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-amber-500 text-slate-950 shadow-md font-black'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Form Content */}
      <form onSubmit={handleSave} className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-md space-y-6">
        {activeTab === 'hero' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Sección Principal (Hero de Alto Impacto)
            </h3>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Badge / Etiqueta Superior
              </label>
              <input
                type="text"
                value={formData.hero?.badgeText || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero!, badgeText: e.target.value },
                  })
                }
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Titular Principal (Headline)
              </label>
              <input
                type="text"
                value={formData.hero?.headline || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero!, headline: e.target.value },
                  })
                }
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-extrabold uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Subtítulo Descriptivo
              </label>
              <textarea
                rows={3}
                value={formData.hero?.subtitle || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    hero: { ...formData.hero!, subtitle: e.target.value },
                  })
                }
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        )}

        {activeTab === 'announcement' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Barra de Anuncios Superior
            </h3>
            <div className="flex items-center gap-3 mb-2">
              <input
                type="checkbox"
                id="annEnabled"
                checked={formData.announcementBar?.enabled || false}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcementBar: {
                      ...formData.announcementBar!,
                      enabled: e.target.checked,
                    },
                  })
                }
                className="w-4 h-4 text-amber-500 rounded"
              />
              <label htmlFor="annEnabled" className="text-xs font-bold text-slate-900 dark:text-white">
                Mostrar barra de anuncios en el tope de la landing
              </label>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Texto del Badge
              </label>
              <input
                type="text"
                value={formData.announcementBar?.badgeText || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcementBar: {
                      ...formData.announcementBar!,
                      badgeText: e.target.value,
                    },
                  })
                }
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Mensaje de la Oferta / Anuncio
              </label>
              <input
                type="text"
                value={formData.announcementBar?.message || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    announcementBar: {
                      ...formData.announcementBar!,
                      message: e.target.value,
                    },
                  })
                }
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        )}

        {activeTab === 'general' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Canales de Atención & Patio
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  WhatsApp Oficial *
                </label>
                <input
                  type="text"
                  value={formData.whatsappNumber || ''}
                  onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Instagram Handle
                </label>
                <input
                  type="text"
                  value={formData.instagramUser || ''}
                  onChange={(e) => setFormData({ ...formData, instagramUser: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Ubicación del Patio
                </label>
                <input
                  type="text"
                  value={formData.locationText || ''}
                  onChange={(e) => setFormData({ ...formData, locationText: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Horarios de Atención
                </label>
                <input
                  type="text"
                  value={formData.openingHours || ''}
                  onChange={(e) => setFormData({ ...formData, openingHours: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'metrics' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Métricas & Sellos de Confianza
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {formData.metrics?.map((m, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                  <input
                    type="text"
                    value={m.value}
                    onChange={(e) => {
                      const updated = [...(formData.metrics || [])];
                      updated[idx].value = e.target.value;
                      setFormData({ ...formData, metrics: updated });
                    }}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-base font-black text-amber-500 font-mono"
                  />
                  <input
                    type="text"
                    value={m.label}
                    onChange={(e) => {
                      const updated = [...(formData.metrics || [])];
                      updated[idx].label = e.target.value;
                      setFormData({ ...formData, metrics: updated });
                    }}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs text-slate-700 dark:text-slate-300 font-medium"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'testimonials' && (
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Testimonios de Transportadores
            </h3>
            <div className="space-y-3">
              {formData.testimonials?.map((t, idx) => (
                <div key={t.id || idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Nombre del Conductor"
                      value={t.name}
                      onChange={(e) => {
                        const updated = [...(formData.testimonials || [])];
                        updated[idx].name = e.target.value;
                        setFormData({ ...formData, testimonials: updated });
                      }}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs font-bold"
                    />
                    <input
                      type="text"
                      placeholder="Ruta (ej: Bogotá - Buenaventura)"
                      value={t.route}
                      onChange={(e) => {
                        const updated = [...(formData.testimonials || [])];
                        updated[idx].route = e.target.value;
                        setFormData({ ...formData, testimonials: updated });
                      }}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Camión / Placa"
                      value={t.truck}
                      onChange={(e) => {
                        const updated = [...(formData.testimonials || [])];
                        updated[idx].truck = e.target.value;
                        setFormData({ ...formData, testimonials: updated });
                      }}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1 text-xs font-mono"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Comentario sobre el acabado del bomper o taller..."
                    value={t.comment}
                    onChange={(e) => {
                      const updated = [...(formData.testimonials || [])];
                      updated[idx].comment = e.target.value;
                      setFormData({ ...formData, testimonials: updated });
                    }}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="submit"
            disabled={saveConfigMutation.isPending}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider hover:brightness-110 shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50"
          >
            {saveConfigMutation.isPending ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WorkshopLandingEditorView;
