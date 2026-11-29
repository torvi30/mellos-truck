import React, { useState } from 'react';
import {
  Globe,
  Star,
  Copy,
  Check,
  ExternalLink,
  QrCode,
  Save,
  Crown,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany, useCompanies } from '@/hooks/useCompanies';
import { useToast } from '@/context/ToastContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { Modal } from '@/components/ui/Modal';
import { TableQRGeneratorModal } from '@/components/bar/TableQRGeneratorModal';
import type { Company } from '@/types/company';

export const PublicLinksManagementView: React.FC = () => {
  const { user, switchSuperadminCompany } = useAuth();
  const { success, error: toastError } = useToast();
  const isSuperadmin = user?.role === 'superadmin';
  const companyId = user?.companyId || '';

  const { data: currentCompany, isLoading: isTenantCompanyLoading } = useCompany(companyId);
  const { companies, isLoading: isCompaniesLoading, updateCompany } = useCompanies();

  // Tenant Admin edit state
  const [tenantTag, setTenantTag] = useState('');
  const [isSavingTenantTag, setIsSavingTenantTag] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // Superadmin modal edit state
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [modalSlug, setModalSlug] = useState('');
  const [isSavingModalSlug, setIsSavingModalSlug] = useState(false);

  // QR Modal State
  const [qrModalState, setQrModalState] = useState<{
    open: boolean;
    companyId: string;
    companyName: string;
    companyTag?: string;
  }>({
    open: false,
    companyId: '',
    companyName: '',
  });

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  // Synchronize tenant tag when currentCompany loads
  React.useEffect(() => {
    if (currentCompany) {
      setTenantTag(currentCompany.companyTag || currentCompany.slug || '');
    }
  }, [currentCompany]);

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    success('¡Enlace copiado al portapapeles!');
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const handleSaveTenantSlug = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId) return;

    const sanitized = tenantTag.toLowerCase().trim().replace(/[^a-z0-9-]/g, '');
    const computedUrl = sanitized ? `${origin}/${sanitized}/landing` : '';

    setIsSavingTenantTag(true);
    try {
      await updateCompany({
        companyId,
        updates: {
          companyTag: sanitized,
          slug: sanitized,
          website: computedUrl,
        },
      });
      success('¡URL pública actualizada exitosamente!');
    } catch {
      toastError('Error al guardar la URL pública.');
    } finally {
      setIsSavingTenantTag(false);
    }
  };

  const handleSaveModalSlug = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCompany) return;

    const sanitized = modalSlug.toLowerCase().trim().replace(/[^a-z0-9-]/g, '');
    const computedUrl = sanitized ? `${origin}/${sanitized}/landing` : '';

    setIsSavingModalSlug(true);
    try {
      await updateCompany({
        companyId: editingCompany.id,
        updates: {
          companyTag: sanitized,
          slug: sanitized,
          website: computedUrl,
        },
      });
      success(`¡URL actualizada para ${editingCompany.name}!`);
      setEditingCompany(null);
    } catch {
      toastError('Error al guardar el slug de la empresa.');
    } finally {
      setIsSavingModalSlug(false);
    }
  };

  const isLoading = isSuperadmin ? isCompaniesLoading : isTenantCompanyLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner size="lg" className="text-indigo-500" />
      </div>
    );
  }

  const effectiveTenantTag = tenantTag || currentCompany?.companyTag || currentCompany?.slug || '';
  const tenantOfficialUrl = effectiveTenantTag
    ? `${origin}/${effectiveTenantTag}/landing`
    : `${origin}/menu/${companyId}`;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Globe className="w-6 h-6 text-indigo-500" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Páginas y Enlaces Públicos
            </h1>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Genera, personaliza y comparte los enlaces web oficiales y cartas digitales para los clientes.
          </p>
        </div>

        {!isSuperadmin && currentCompany && (
          <Button
            onClick={() =>
              setQrModalState({
                open: true,
                companyId: currentCompany.id,
                companyName: currentCompany.name,
                companyTag: effectiveTenantTag,
              })
            }
            icon={<QrCode className="w-4 h-4" />}
            className="shadow-lg shadow-indigo-600/20 w-full sm:w-auto justify-center"
          >
            Generar QR de Mesas
          </Button>
        )}
      </div>

      {/* Tenant Admin Section: URL Customization (Matching User Screenshot) */}
      {!isSuperadmin && (
        <div className="space-y-6">
          <Card className="border-indigo-200 dark:border-indigo-900/40 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-900 dark:text-white">
                <Star className="w-5 h-5 text-indigo-500 fill-indigo-500/20" />
                Configuración de Página Pública
              </CardTitle>
              <CardDescription>
                Personaliza la URL web de tu establecimiento y genera enlaces para tus clientes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveTenantSlug} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2">
                    URL de la Tienda
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 focus-within:border-indigo-500 transition-colors shadow-xs">
                    <span className="text-xs text-slate-400 font-mono select-none">
                      {origin}/
                    </span>
                    <input
                      type="text"
                      value={tenantTag}
                      onChange={(e) => {
                        const tag = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
                        setTenantTag(tag);
                      }}
                      placeholder="la-estacion"
                      className="flex-1 bg-transparent text-sm font-mono text-slate-900 dark:text-white focus:outline-none placeholder:text-slate-500 min-w-0"
                    />
                    <span className="text-xs text-slate-400 font-mono select-none">/landing</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                    Solo usa letras, números y guiones. Esto será la URL pública y sitio web de tu restaurante.
                  </p>

                  {effectiveTenantTag && (
                    <div className="mt-3.5 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                      <div className="space-y-0.5 min-w-0">
                        <p className="font-semibold text-emerald-900 dark:text-emerald-100 flex items-center gap-1.5 flex-wrap">
                          <span>URL pública y sitio web oficial:</span>
                          <strong className="underline decoration-emerald-500 font-mono break-all">
                            {tenantOfficialUrl}
                          </strong>
                        </p>
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                          Este enlace se usa automáticamente como el sitio web oficial en toda la plataforma y el directorio.
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(tenantOfficialUrl)}
                          className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 hover:bg-emerald-200 dark:hover:bg-emerald-800/60 text-emerald-900 dark:text-emerald-100 transition"
                          title="Copiar enlace"
                        >
                          {copiedUrl === tenantOfficialUrl ? (
                            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-300" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <a
                          href={tenantOfficialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 hover:bg-emerald-200 dark:hover:bg-emerald-800/60 text-emerald-900 dark:text-emerald-100 transition"
                          title="Probar enlace"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    isLoading={isSavingTenantTag}
                    icon={<Save className="w-4 h-4" />}
                  >
                    Guardar URL de la Tienda
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Quick links & Table QR showcase */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Enlace General de Carta</CardTitle>
                <CardDescription>Para publicar en redes sociales o WhatsApp</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 font-mono text-slate-700 dark:text-slate-300 break-all border border-slate-200 dark:border-slate-800">
                  {tenantOfficialUrl}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleCopy(tenantOfficialUrl)}
                    icon={<Copy className="w-3.5 h-3.5" />}
                  >
                    Copiar
                  </Button>
                  <a
                    href={tenantOfficialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Abrir
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Códigos QR para Mesas</CardTitle>
                <CardDescription>Enlaces vinculados automáticamente con número de mesa</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <p className="text-slate-500 dark:text-slate-400">
                  Cada mesa tiene su enlace propio (ejemplo: <code className="text-indigo-400">{tenantOfficialUrl}?mesa=1</code>). Genera todas las tarjetas listas para imprimir y recortar.
                </p>
                <Button
                  size="sm"
                  onClick={() =>
                    setQrModalState({
                      open: true,
                      companyId: currentCompany?.id || companyId,
                      companyName: currentCompany?.name || 'Mi Establecimiento',
                      companyTag: effectiveTenantTag,
                    })
                  }
                  icon={<QrCode className="w-3.5 h-3.5" />}
                >
                  Abrir Generador de QR
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Superadmin View: All Platform Companies and their Links */}
      {isSuperadmin && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Directorio de Enlaces Públicos por Empresa</CardTitle>
                <CardDescription>
                  Genera, edita y supervisa los enlaces web y slugs personalizados de cada empresa de la plataforma
                </CardDescription>
              </div>
              <Badge variant="info">{companies.length} empresa(s)</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <table className="w-full text-left text-xs min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="pb-3 px-3">Empresa</th>
                    <th className="pb-3 px-3">Slug Personalizado</th>
                    <th className="pb-3 px-3">URL Oficial</th>
                    <th className="pb-3 px-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                  {companies.map((comp) => {
                    const tag = comp.companyTag || comp.slug || '';
                    const url = tag ? `${origin}/${tag}/landing` : `${origin}/menu/${comp.id}`;

                    return (
                      <tr
                        key={comp.id}
                        className={`transition ${
                          companyId === comp.id
                            ? 'bg-amber-50/30 dark:bg-amber-950/20'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/30'
                        }`}
                      >
                        <td className="py-3.5 px-3 font-medium text-slate-900 dark:text-white flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-xs font-bold text-indigo-700 dark:text-indigo-400 shrink-0">
                            {comp.name?.[0]?.toUpperCase() || 'E'}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{comp.name}</span>
                              {companyId === comp.id && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 flex items-center gap-1">
                                  <Crown className="w-3 h-3 text-amber-600 dark:text-amber-400" /> Activa
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-mono text-slate-400">{comp.id}</span>
                          </div>
                        </td>

                        <td className="py-3.5 px-3">
                          {tag ? (
                            <span className="font-mono px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 font-semibold">
                              {tag}
                            </span>
                          ) : (
                            <span className="text-slate-400 italic">Sin slug (usa ID)</span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          <span className="truncate max-w-[260px] inline-block">{url}</span>
                        </td>

                        <td className="py-3.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {companyId === comp.id ? (
                              <button
                                type="button"
                                onClick={() => switchSuperadminCompany(null)}
                                className="px-2 py-1 text-[11px] font-semibold rounded bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 transition flex items-center gap-1 cursor-pointer"
                                title="Empresa activa en la barra superior. Clic para volver a Control Global"
                              >
                                👑 Activa
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => switchSuperadminCompany(comp.id)}
                                className="px-2 py-1 text-[11px] font-medium rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition flex items-center gap-1 cursor-pointer"
                                title="Seleccionar esta empresa en la barra superior"
                              >
                                Seleccionar
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleCopy(url)}
                              className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
                              title="Copiar enlace"
                            >
                              {copiedUrl === url ? (
                                <Check className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>

                            <a
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-indigo-400 transition"
                              title="Abrir enlace"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingCompany(comp);
                                setModalSlug(comp.companyTag || comp.slug || '');
                              }}
                              className="px-2.5 py-1 text-[11px] font-semibold rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                            >
                              Editar Slug
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setQrModalState({
                                  open: true,
                                  companyId: comp.id,
                                  companyName: comp.name,
                                  companyTag: tag,
                                })
                              }
                              className="p-1.5 rounded bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900 transition"
                              title="Generar Códigos QR"
                            >
                              <QrCode className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Slug Modal for Superadmin */}
      {editingCompany && (
        <Modal
          isOpen={Boolean(editingCompany)}
          onClose={() => setEditingCompany(null)}
          title={`Configurar URL para ${editingCompany.name}`}
          description="Establece el slug de la tienda que se usará para la página pública y códigos QR."
        >
          <form onSubmit={handleSaveModalSlug} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1.5">
                Slug Personalizado
              </label>
              <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs font-mono">
                <span className="text-slate-500">{origin}/</span>
                <input
                  type="text"
                  value={modalSlug}
                  onChange={(e) =>
                    setModalSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
                  }
                  placeholder="ej. mi-bar"
                  className="flex-1 bg-transparent text-white focus:outline-none"
                  required
                />
                <span className="text-slate-500">/landing</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                URL generada:{' '}
                <strong className="text-indigo-400">
                  {origin}/{modalSlug || 'slug'}/landing
                </strong>
              </p>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditingCompany(null)}>
                Cancelar
              </Button>
              <Button type="submit" isLoading={isSavingModalSlug}>
                Guardar Slug
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* QR Modal instance */}
      <TableQRGeneratorModal
        isOpen={qrModalState.open}
        onClose={() =>
          setQrModalState((prev) => ({ ...prev, open: false }))
        }
        companyId={qrModalState.companyId}
        companyName={qrModalState.companyName}
        companyTag={qrModalState.companyTag}
      />
    </div>
  );
};

export default PublicLinksManagementView;
