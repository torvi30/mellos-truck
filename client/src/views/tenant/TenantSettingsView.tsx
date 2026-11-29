import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Building2,
  Save,
  Download,
  Camera,
  UploadCloud,
  Copy,
  Check,
  ExternalLink,
  CreditCard,
  Palette,
  Clock,
  MapPin,
  Tag,
  Flame,
  Globe,
  Eye,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCompany, useCompanies } from '@/hooks/useCompanies';
import { useToast } from '@/context/ToastContext';
import { exportTenantDataAsJson } from '@/services/exportService';
import { uploadCompanyLogo } from '@/services/storageService';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import type {
  CompanyPaymentMethod,
  BusinessHours,
  CompanyPromotion,
  CompanyBrandingColors,
  CompanySocialLinks,
} from '@/types/company';
import { DEFAULT_PAYMENT_METHODS, DEFAULT_BUSINESS_HOURS } from '@/types/company';
import { COLOR_PRESETS, normalizeHexColor, isDarkColor } from '@/lib/colorUtils';
import { getMapEmbedUrl } from '@/lib/mapUtils';

type SettingsTab = 'general' | 'branding' | 'promotion' | 'hours' | 'location' | 'payments';

const DAY_NAMES: Record<keyof BusinessHours, string> = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miércoles',
  thursday: 'Jueves',
  friday: 'Viernes',
  saturday: 'Sábado',
  sunday: 'Domingo',
};

const DAY_ORDER: (keyof BusinessHours)[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export const TenantSettingsView: React.FC = () => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const companyId = user?.companyId || '';

  const { data: company, isLoading } = useCompany(companyId);
  const { updateCompany, isUpdating } = useCompanies();

  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  // General & Contact fields
  const [name, setName] = useState('');
  const [vertical, setVertical] = useState('bar-cafe');
  const [companyTag, setCompanyTag] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [address, setAddress] = useState('');
  const [municipality, setMunicipality] = useState('');
  const [department, setDepartment] = useState('');
  const [footerDescription, setFooterDescription] = useState('');
  const [socialLinks, setSocialLinks] = useState<CompanySocialLinks>({
    instagram: '',
    facebook: '',
    tiktok: '',
    twitter: '',
  });

  // Branding Colors
  const [brandingColors, setBrandingColors] = useState<CompanyBrandingColors>({
    landingBgColor: '#090d16',
    landingProductCardBgColor: '#151c2c',
    landingProductSelectedColor: '#f43f5e',
    landingFooterBgColor: '#060910',
  });

  // Promotion Banner
  const [promotion, setPromotion] = useState<CompanyPromotion>({
    enabled: false,
    badgeText: '2x1',
    title: 'Happy Hour en Cócteles Seleccionados',
    description: 'Válido todos los jueves de 5:00 PM a 9:00 PM en barra y salón.',
    couponCode: 'HAPPYBAR',
    validUntil: 'Válido hasta agotar existencias',
  });

  // Business Hours
  const [businessHours, setBusinessHours] = useState<BusinessHours>(DEFAULT_BUSINESS_HOURS);

  // Location & Google Maps
  const [locationUrl, setLocationUrl] = useState('');
  const [googleMapsEmbedUrl, setGoogleMapsEmbedUrl] = useState('');

  // Payment Methods
  const [paymentMethods, setPaymentMethods] = useState<CompanyPaymentMethod[]>(DEFAULT_PAYMENT_METHODS);

  // Action states
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Populate data when company loads
  useEffect(() => {
    if (company) {
      setName(company.name || '');
      setVertical(company.vertical || 'bar-cafe');
      setCompanyTag(company.companyTag || company.slug || '');
      setPhone(company.phone || '');
      setWhatsappNumber(company.whatsappNumber || '');
      setAddress(company.address || '');
      setMunicipality(company.municipality || '');
      setDepartment(company.department || '');
      setFooterDescription(company.footerDescription || '');

      if (company.socialLinks) {
        setSocialLinks({
          instagram: company.socialLinks.instagram || '',
          facebook: company.socialLinks.facebook || '',
          tiktok: company.socialLinks.tiktok || '',
          twitter: company.socialLinks.twitter || '',
        });
      }

      if (company.brandingColors) {
        setBrandingColors({
          landingBgColor: company.brandingColors.landingBgColor || '#090d16',
          landingProductCardBgColor: company.brandingColors.landingProductCardBgColor || '#151c2c',
          landingProductSelectedColor: company.brandingColors.landingProductSelectedColor || '#f43f5e',
          landingFooterBgColor: company.brandingColors.landingFooterBgColor || '#060910',
        });
      }

      if (company.promotion) {
        setPromotion(company.promotion);
      }

      if (company.businessHours) {
        setBusinessHours(company.businessHours);
      }

      setLocationUrl(company.locationUrl || '');
      setGoogleMapsEmbedUrl(company.googleMapsEmbedUrl || '');

      if (company.paymentMethods && company.paymentMethods.length > 0) {
        setPaymentMethods(company.paymentMethods);
      }
    }
  }, [company]);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const cleanTag = companyTag.toLowerCase().trim().replace(/[^a-z0-9-]/g, '');
  const officialUrl = cleanTag ? `${origin}/${cleanTag}/landing` : `${origin}/menu/${companyId}`;

  // Computed preview colors
  const previewBg = normalizeHexColor(brandingColors.landingBgColor, '#090d16');
  const previewCard = normalizeHexColor(brandingColors.landingProductCardBgColor, '#151c2c');
  const previewAccent = normalizeHexColor(brandingColors.landingProductSelectedColor, '#f43f5e');
  const previewFooter = normalizeHexColor(brandingColors.landingFooterBgColor, '#060910');

  const isDarkPreviewBg = isDarkColor(previewBg);
  const isDarkPreviewCard = isDarkColor(previewCard);
  const isDarkPreviewFooter = isDarkColor(previewFooter);

  // Computed Embed URL for location test
  const computedMapEmbed = useMemo(() => {
    return getMapEmbedUrl(
      googleMapsEmbedUrl || locationUrl,
      address,
      name,
      municipality,
      department
    );
  }, [googleMapsEmbedUrl, locationUrl, address, name, municipality, department]);

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" className="text-indigo-500" />
      </div>
    );
  }

  if (!user?.companyId && user?.role !== 'superadmin') {
    return (
      <div className="p-8 sm:p-12 text-center text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800">
        <Building2 className="w-12 h-12 mx-auto text-slate-400 dark:text-slate-600 mb-3" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Sin Empresa Asignada</h2>
        <p className="text-sm max-w-md mx-auto">
          Tu cuenta está esperando la asignación de una empresa. Un superadministrador de la plataforma debe asignar tu empresa antes de que puedas configurar sus datos.
        </p>
      </div>
    );
  }

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name) {
      error('El nombre comercial de la empresa es obligatorio.');
      return;
    }

    try {
      await updateCompany({
        companyId,
        updates: {
          name,
          vertical,
          companyTag: cleanTag,
          slug: cleanTag,
          website: officialUrl,
          phone,
          whatsappNumber,
          address,
          municipality,
          department,
          footerDescription,
          socialLinks,
          brandingColors,
          promotion,
          businessHours,
          locationUrl,
          googleMapsEmbedUrl,
          paymentMethods,
        },
      });
      success('¡Configuración de la empresa y landing guardada con éxito!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al actualizar la configuración';
      error(msg);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await exportTenantDataAsJson(companyId, user?.email || 'admin@tenant.com');
      success('¡Respaldo JSON generado y descargado exitosamente!');
    } catch {
      error('Error al generar el archivo de respaldo.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingLogo(true);
    try {
      const downloadUrl = await uploadCompanyLogo(companyId, file);
      await updateCompany({
        companyId,
        updates: { logoUrl: downloadUrl },
      });
      success('¡Logotipo subido y guardado con éxito!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al subir el logotipo';
      error(msg);
    } finally {
      setIsUploadingLogo(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleApplyPreset = (preset: typeof COLOR_PRESETS[0]) => {
    setBrandingColors({
      landingBgColor: preset.bg,
      landingProductCardBgColor: preset.card,
      landingProductSelectedColor: preset.selected,
      landingFooterBgColor: preset.footer,
    });
    success(`¡Paleta "${preset.name}" aplicada! Haz clic en Guardar para conservarla.`);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(officialUrl);
    setCopiedUrl(true);
    success('¡Enlace público copiado al portapapeles!');
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Configuración de la Empresa & Landing
            </h1>
            <Badge variant="info">White-Label Suite</Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Personaliza la identidad corporativa, colores de la carta digital, banner de promociones, horarios y mapa para{' '}
            <strong className="text-indigo-600 dark:text-indigo-400 font-semibold">{company?.name || companyId}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleExport}
            disabled={isExporting}
            icon={<Download className="w-3.5 h-3.5" />}
          >
            {isExporting ? 'Exportando...' : 'Exportar JSON'}
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => handleSaveAll()}
            disabled={isUpdating}
            icon={<Save className="w-4 h-4" />}
            className="shadow-md shadow-indigo-600/20"
          >
            {isUpdating ? 'Guardando...' : 'Guardar Cambios'}
          </Button>
        </div>
      </div>

      {/* Public URL Quick Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-50/80 via-purple-50/60 to-amber-50/60 dark:from-indigo-950/40 dark:via-purple-950/30 dark:to-amber-950/20 border border-indigo-200/80 dark:border-indigo-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <div className="min-w-0">
            <span className="font-semibold text-slate-900 dark:text-white block">
              URL Oficial de tu Establecimiento:
            </span>
            <span className="font-mono text-indigo-700 dark:text-indigo-300 truncate block text-[11px]">
              {officialUrl}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCopyLink}
            icon={copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          >
            {copiedUrl ? 'Copiado' : 'Copiar URL'}
          </Button>

          <a
            href={officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition"
          >
            <span>Ver Landing</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto scrollbar-none">
        <div className="flex gap-2 min-w-max pb-1">
          {[
            { id: 'general', label: 'Empresa & Contacto', icon: <Building2 className="w-4 h-4" /> },
            { id: 'branding', label: 'Colores & Apariencia', icon: <Palette className="w-4 h-4" /> },
            { id: 'promotion', label: 'Promociones & Cupones', icon: <Flame className="w-4 h-4" /> },
            { id: 'hours', label: 'Horarios de Atención', icon: <Clock className="w-4 h-4" /> },
            { id: 'location', label: 'Ubicación & Mapa', icon: <MapPin className="w-4 h-4" /> },
            { id: 'payments', label: 'Métodos de Pago', icon: <CreditCard className="w-4 h-4" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as SettingsTab)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: General & Contact */}
      {activeTab === 'general' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Identidad Comercial</CardTitle>
              <CardDescription>Datos principales de la empresa y perfil operativo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Logo Uploader */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="relative group shrink-0">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-indigo-50 dark:bg-indigo-950/80 border-2 border-indigo-200 dark:border-indigo-500/40 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold text-xl shadow-md">
                    {company?.logoUrl ? (
                      <img src={company.logoUrl} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <Building2 className="w-8 h-8 text-indigo-500 dark:text-indigo-400" />
                    )}
                  </div>
                  {isUploadingLogo && (
                    <div className="absolute inset-0 bg-slate-950/70 rounded-xl flex items-center justify-center">
                      <Spinner size="sm" className="text-indigo-400" />
                    </div>
                  )}
                </div>

                <div className="flex-1 w-full">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-200">Logotipo del Bar / Café</div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                    Aparecerá en la cabecera de la landing digital, órdenes y comprobantes.
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    className="hidden"
                    onChange={handleLogoChange}
                    disabled={isUploadingLogo}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={isUploadingLogo}
                    onClick={() => fileInputRef.current?.click()}
                    icon={isUploadingLogo ? <UploadCloud className="w-3.5 h-3.5 animate-bounce" /> : <Camera className="w-3.5 h-3.5" />}
                  >
                    {isUploadingLogo ? 'Subiendo...' : 'Cambiar Logotipo'}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Nombre Comercial"
                  placeholder="ej. El Café de las Flores"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <div className="space-y-1.5 text-left">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Tipo de Establecimiento
                  </label>
                  <select
                    value={vertical}
                    onChange={(e) => setVertical(e.target.value)}
                    className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="bar-cafe">Café & Bar</option>
                    <option value="bar">Bar / Discoteca / Pub</option>
                    <option value="cafe">Cafetería de Especialidad</option>
                    <option value="restaurant">Restaurante / Gastrobar</option>
                  </select>
                </div>
              </div>

              <Input
                label="Slug / Identificador de Enlace Público"
                placeholder="ej. el-cafe-flores"
                value={companyTag}
                onChange={(e) => setCompanyTag(e.target.value)}
                helperText="Forma parte de la URL oficial que compartirás con tus clientes."
              />

              <div className="space-y-1.5 text-left">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Descripción Corta para el Pie de Página
                </label>
                <textarea
                  value={footerDescription}
                  onChange={(e) => setFooterDescription(e.target.value)}
                  rows={2}
                  placeholder="ej. Café de especialidad, cócteles de autor y los mejores licores en un ambiente único."
                  className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-3 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Canales de Contacto & Redes</CardTitle>
              <CardDescription>Enlaces visibles en la landing y footer</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3.5">
              <Input
                label="WhatsApp para Pedidos"
                placeholder="ej. 3001234567"
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                helperText="Los clientes podrán enviar sus pedidos o dudas a este número."
              />

              <Input
                label="Teléfono Fijo / Móvil de Atención"
                placeholder="ej. +57 604 1234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />

              <Input
                label="Usuario de Instagram"
                placeholder="ej. @elcafedelasflores"
                value={socialLinks.instagram || ''}
                onChange={(e) => setSocialLinks({ ...socialLinks, instagram: e.target.value })}
              />

              <Input
                label="Página de Facebook"
                placeholder="ej. https://facebook.com/elcafedelasflores"
                value={socialLinks.facebook || ''}
                onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
              />

              <Input
                label="TikTok (opcional)"
                placeholder="ej. @elcafedelasflores"
                value={socialLinks.tiktok || ''}
                onChange={(e) => setSocialLinks({ ...socialLinks, tiktok: e.target.value })}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 2: Branding Colors & Live Preview */}
      {activeTab === 'branding' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-indigo-500" />
                <span>Paletas Rápidas Predefinidas</span>
              </CardTitle>
              <CardDescription>
                Elige un estilo temático con un solo clic o ajusta los códigos hexadecimales manualmente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-left hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group shadow-xs"
                    style={{ backgroundColor: preset.bg }}
                  >
                    <div className="flex items-center gap-1.5 mb-2">
                      <div className="w-4 h-4 rounded-full border border-white/20 shadow-xs" style={{ backgroundColor: preset.card }} />
                      <div className="w-4 h-4 rounded-full border border-white/20 shadow-xs" style={{ backgroundColor: preset.selected }} />
                      <div className="w-4 h-4 rounded-full border border-white/20 shadow-xs" style={{ backgroundColor: preset.footer }} />
                    </div>
                    <div
                      className="font-bold text-xs truncate"
                      style={{ color: isDarkColor(preset.bg) ? '#ffffff' : '#0f172a' }}
                    >
                      {preset.name}
                    </div>
                    <div
                      className="text-[10px] truncate opacity-75 mt-0.5"
                      style={{ color: isDarkColor(preset.bg) ? '#cbd5e1' : '#475569' }}
                    >
                      {preset.tagline}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Color Inputs */}
            <Card>
              <CardHeader>
                <CardTitle>Ajuste Manual de Colores</CardTitle>
                <CardDescription>Define los 4 colores estratégicos de la landing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 1. Background */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                      1. Fondo de la Landing
                    </span>
                    <span className="text-[11px] text-slate-500">Color principal de toda la página</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={normalizeHexColor(brandingColors.landingBgColor, '#090d16')}
                      onChange={(e) =>
                        setBrandingColors({ ...brandingColors, landingBgColor: e.target.value })
                      }
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={brandingColors.landingBgColor || ''}
                      onChange={(e) =>
                        setBrandingColors({ ...brandingColors, landingBgColor: e.target.value })
                      }
                      placeholder="#090d16"
                      className="w-24 text-xs font-mono uppercase px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-center"
                    />
                  </div>
                </div>

                {/* 2. Product Card */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                      2. Fondo de Tarjetas de Productos
                    </span>
                    <span className="text-[11px] text-slate-500">Fondo de cada producto en la carta</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={normalizeHexColor(brandingColors.landingProductCardBgColor, '#151c2c')}
                      onChange={(e) =>
                        setBrandingColors({
                          ...brandingColors,
                          landingProductCardBgColor: e.target.value,
                        })
                      }
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={brandingColors.landingProductCardBgColor || ''}
                      onChange={(e) =>
                        setBrandingColors({
                          ...brandingColors,
                          landingProductCardBgColor: e.target.value,
                        })
                      }
                      placeholder="#151c2c"
                      className="w-24 text-xs font-mono uppercase px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-center"
                    />
                  </div>
                </div>

                {/* 3. Accent / Selected */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                      3. Botones y Acentos (Color Marca)
                    </span>
                    <span className="text-[11px] text-slate-500">Color de botones "+", badges y destacados</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={normalizeHexColor(brandingColors.landingProductSelectedColor, '#f43f5e')}
                      onChange={(e) =>
                        setBrandingColors({
                          ...brandingColors,
                          landingProductSelectedColor: e.target.value,
                        })
                      }
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={brandingColors.landingProductSelectedColor || ''}
                      onChange={(e) =>
                        setBrandingColors({
                          ...brandingColors,
                          landingProductSelectedColor: e.target.value,
                        })
                      }
                      placeholder="#f43f5e"
                      className="w-24 text-xs font-mono uppercase px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-center"
                    />
                  </div>
                </div>

                {/* 4. Footer */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-semibold text-slate-900 dark:text-white block">
                      4. Fondo del Pie de Página (Footer)
                    </span>
                    <span className="text-[11px] text-slate-500">Fondo donde va el mapa y los horarios</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={normalizeHexColor(brandingColors.landingFooterBgColor, '#060910')}
                      onChange={(e) =>
                        setBrandingColors({
                          ...brandingColors,
                          landingFooterBgColor: e.target.value,
                        })
                      }
                      className="w-8 h-8 rounded-lg cursor-pointer border-0 p-0 bg-transparent"
                    />
                    <input
                      type="text"
                      value={brandingColors.landingFooterBgColor || ''}
                      onChange={(e) =>
                        setBrandingColors({
                          ...brandingColors,
                          landingFooterBgColor: e.target.value,
                        })
                      }
                      placeholder="#060910"
                      className="w-24 text-xs font-mono uppercase px-2 py-1 rounded bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-center"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Live Interactive Preview */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-emerald-500" />
                      <span>Previsualizador en Tiempo Real</span>
                    </CardTitle>
                    <CardDescription>Simulación de cómo verá el cliente tu landing</CardDescription>
                  </div>
                  <Badge variant="info">En vivo</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div
                  className="rounded-2xl p-4 transition-all duration-300 border border-slate-200/40 shadow-inner overflow-hidden"
                  style={{ backgroundColor: previewBg }}
                >
                  {/* Mockup Header */}
                  <div
                    className="flex items-center justify-between pb-3 mb-3 border-b"
                    style={{
                      borderColor: isDarkPreviewBg ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs text-white shadow-sm"
                        style={{ backgroundColor: previewAccent }}
                      >
                        {name?.[0]?.toUpperCase() || 'B'}
                      </div>
                      <span
                        className="font-bold text-xs truncate max-w-[150px]"
                        style={{ color: isDarkPreviewBg ? '#ffffff' : '#0f172a' }}
                      >
                        {name || 'Mi Establecimiento'}
                      </span>
                    </div>

                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-xs text-white shadow-xs"
                      style={{ backgroundColor: previewAccent }}
                    >
                      🛒
                    </div>
                  </div>

                  {/* Mockup Products Sample */}
                  <div className="space-y-2 mb-3">
                    <span
                      className="text-[10px] font-bold uppercase tracking-wider block"
                      style={{ color: isDarkPreviewBg ? '#94a3b8' : '#64748b' }}
                    >
                      🍾 Bebidas & Licores
                    </span>

                    <div className="grid grid-cols-2 gap-2">
                      <div
                        className="p-2.5 rounded-xl border transition-all"
                        style={{
                          backgroundColor: previewCard,
                          borderColor: isDarkPreviewCard ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                        }}
                      >
                        <div
                          className="font-semibold text-xs truncate"
                          style={{ color: isDarkPreviewCard ? '#ffffff' : '#0f172a' }}
                        >
                          Margarita Clásica
                        </div>
                        <div className="text-[11px] font-bold text-emerald-500 mt-1">$28.000</div>
                        <button
                          type="button"
                          className="mt-2 w-full py-1 text-[11px] font-bold text-white rounded-md shadow-xs flex items-center justify-center gap-1"
                          style={{ backgroundColor: previewAccent }}
                        >
                          + Agregar
                        </button>
                      </div>

                      <div
                        className="p-2.5 rounded-xl border transition-all"
                        style={{
                          backgroundColor: previewCard,
                          borderColor: isDarkPreviewCard ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
                        }}
                      >
                        <div
                          className="font-semibold text-xs truncate"
                          style={{ color: isDarkPreviewCard ? '#ffffff' : '#0f172a' }}
                        >
                          Cerveza Corona
                        </div>
                        <div className="text-[11px] font-bold text-emerald-500 mt-1">$12.000</div>
                        <button
                          type="button"
                          className="mt-2 w-full py-1 text-[11px] font-bold text-white rounded-md shadow-xs flex items-center justify-center gap-1"
                          style={{ backgroundColor: previewAccent }}
                        >
                          + Agregar
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Mockup Footer */}
                  <div
                    className="p-2.5 rounded-xl text-center text-[10px]"
                    style={{
                      backgroundColor: previewFooter,
                      color: isDarkPreviewFooter ? '#cbd5e1' : '#475569',
                    }}
                  >
                    <span>© 2026 {name || 'Mi Establecimiento'} • Horario: 12:00 - 02:00</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 3: Promotional Showcase Banner */}
      {activeTab === 'promotion' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-rose-500" />
                    <span>Banner Promocional Destacado (Showcase)</span>
                  </CardTitle>
                  <CardDescription>
                    Muestra una oferta llamativa en la parte superior del menú para tus clientes
                  </CardDescription>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promotion.enabled}
                    onChange={(e) => setPromotion({ ...promotion, enabled: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-rose-600" />
                  <span className="ml-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {promotion.enabled ? 'Activado' : 'Desactivado'}
                  </span>
                </label>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Insignia / Badge de la Promoción"
                  placeholder="ej. 2x1, 20% OFF, HAPPY HOUR"
                  value={promotion.badgeText}
                  onChange={(e) => setPromotion({ ...promotion, badgeText: e.target.value })}
                />

                <Input
                  label="Código de Cupón (opcional)"
                  placeholder="ej. HAPPYBAR, VIERNES20"
                  value={promotion.couponCode || ''}
                  onChange={(e) => setPromotion({ ...promotion, couponCode: e.target.value })}
                  helperText="Los clientes podrán copiarlo con 1 clic."
                />
              </div>

              <Input
                label="Título de la Promoción"
                placeholder="ej. 2x1 en Gin Tonic y Cervezas Artesanales"
                value={promotion.title}
                onChange={(e) => setPromotion({ ...promotion, title: e.target.value })}
                required
              />

              <div className="space-y-1.5 text-left">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Condiciones / Descripción
                </label>
                <textarea
                  value={promotion.description || ''}
                  onChange={(e) => setPromotion({ ...promotion, description: e.target.value })}
                  rows={2}
                  placeholder="ej. Aplica de martes a jueves de 5:00 PM a 9:00 PM en pedidos de barra y mesa."
                  className="block w-full rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 p-3 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <Input
                label="Texto de Vigencia o Expiración"
                placeholder="ej. Válido hasta el 31 de Diciembre o agotar stock"
                value={promotion.validUntil || ''}
                onChange={(e) => setPromotion({ ...promotion, validUntil: e.target.value })}
              />

              {/* Live Showcase Banner Preview */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                  Vista Previa del Banner en la Landing:
                </div>
                <div
                  className="rounded-2xl p-5 relative overflow-hidden transition-all shadow-md border"
                  style={{
                    background: 'linear-gradient(135deg, rgba(244,63,94,0.15) 0%, rgba(245,158,11,0.12) 50%, rgba(30,27,75,0.4) 100%)',
                    borderColor: 'rgba(244,63,94,0.3)',
                  }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {promotion.badgeText && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black text-white bg-gradient-to-r from-rose-500 via-red-500 to-amber-500 shadow-sm uppercase tracking-wider">
                            <Flame className="w-3.5 h-3.5" />
                            <span>{promotion.badgeText}</span>
                          </span>
                        )}
                        {promotion.validUntil && (
                          <span className="text-xs text-slate-400 bg-white/10 px-2 py-0.5 rounded-full">
                            🕒 {promotion.validUntil}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                        {promotion.title || 'Título de tu promoción'}
                      </h3>

                      {promotion.description && (
                        <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                          {promotion.description}
                        </p>
                      )}
                    </div>

                    {promotion.couponCode && (
                      <div className="shrink-0 flex items-center gap-2">
                        <div className="px-3 py-2 rounded-xl bg-white/10 border border-white/20 text-white font-mono text-xs font-bold flex items-center gap-2">
                          <Tag className="w-3.5 h-3.5 text-rose-400" />
                          <span>{promotion.couponCode}</span>
                          <span className="text-[10px] text-slate-300 ml-1">Copiar</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 4: Weekly Business Hours */}
      {activeTab === 'hours' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-500" />
              <span>Horarios de Atención Semanal</span>
            </CardTitle>
            <CardDescription>
              Configura los días y horarios en que tu bar o cafetería está abierto para mostrar el indicador "Abierto Ahora" en tiempo real
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {DAY_ORDER.map((day) => {
                const schedule = businessHours[day] || { open: '12:00', close: '23:00', enabled: true };
                return (
                  <div
                    key={day}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border transition-all gap-3 ${
                      schedule.enabled
                        ? 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800'
                        : 'bg-slate-100/60 dark:bg-slate-950/40 border-slate-200/60 dark:border-slate-800/40 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-3 w-40">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={schedule.enabled}
                          onChange={(e) => {
                            setBusinessHours({
                              ...businessHours,
                              [day]: { ...schedule, enabled: e.target.checked },
                            });
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-slate-600 peer-checked:bg-indigo-600" />
                      </label>
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {DAY_NAMES[day]}
                      </span>
                    </div>

                    {schedule.enabled ? (
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-slate-500">Apertura:</span>
                          <input
                            type="time"
                            value={schedule.open}
                            onChange={(e) => {
                              setBusinessHours({
                                ...businessHours,
                                [day]: { ...schedule, open: e.target.value },
                              });
                            }}
                            className="text-xs font-mono py-1 px-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>

                        <span className="text-slate-400">─</span>

                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-slate-500">Cierre:</span>
                          <input
                            type="time"
                            value={schedule.close}
                            onChange={(e) => {
                              setBusinessHours({
                                ...businessHours,
                                [day]: { ...schedule, close: e.target.value },
                              });
                            }}
                            className="text-xs font-mono py-1 px-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="text-xs font-semibold text-rose-500 px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40">
                        Cerrado todo el día
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 5: Location & Google Maps */}
      {activeTab === 'location' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-500" />
                <span>Ubicación Física & Google Maps</span>
              </CardTitle>
              <CardDescription>
                Facilita que tus clientes encuentren tu bar o cafetería con un mapa interactivo
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <Input
                    label="Dirección Física del Local"
                    placeholder="ej. Carrera 35 # 8A - 42, El Poblado"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
                <Input
                  label="Municipio / Ciudad"
                  placeholder="ej. Medellín"
                  value={municipality}
                  onChange={(e) => setMunicipality(e.target.value)}
                />
              </div>

              <Input
                label="Enlace Directo para Abrir en Google Maps / Waze"
                placeholder="ej. https://maps.app.goo.gl/xyz o enlace de ubicación"
                value={locationUrl}
                onChange={(e) => setLocationUrl(e.target.value)}
                helperText="Se utilizará en el botón de navegación del pie de página."
              />

              <Input
                label="Código o URL Embebida de Google Maps (Iframe)"
                placeholder="ej. https://www.google.com/maps/embed?pb=... o etiqueta <iframe>"
                value={googleMapsEmbedUrl}
                onChange={(e) => setGoogleMapsEmbedUrl(e.target.value)}
                helperText="Si lo dejas vacío, el sistema intentará generar el mapa automáticamente con tu dirección."
              />

              {/* Map Preview */}
              {computedMapEmbed && (
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">
                    Previsualización del Mapa:
                  </span>
                  <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 shadow-sm">
                    <iframe
                      src={computedMapEmbed}
                      width="100%"
                      height="260"
                      style={{ border: 0 }}
                      allowFullScreen
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title="Mapa de ubicación"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 6: Payment Methods */}
      {activeTab === 'payments' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-indigo-500" />
              <span>Métodos de Pago Habilitados para Clientes</span>
            </CardTitle>
            <CardDescription>
              Configura los métodos de cobro que tus comensales pueden elegir al ordenar desde su mesa o barra
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className={`p-4 rounded-xl border transition-all ${
                    method.enabled
                      ? 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800'
                      : 'bg-slate-100/50 dark:bg-slate-950/40 border-slate-200/50 dark:border-slate-800/40 opacity-60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={method.enabled}
                        onChange={() => {
                          setPaymentMethods(
                            paymentMethods.map((m) =>
                              m.id === method.id ? { ...m, enabled: !m.enabled } : m
                            )
                          );
                        }}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer"
                      />
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {method.name}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        method.enabled
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {method.enabled ? 'Habilitado' : 'Deshabilitado'}
                    </span>
                  </div>

                  <div className="mt-2 pl-6">
                    <input
                      type="text"
                      value={method.instructions || ''}
                      onChange={(e) => {
                        setPaymentMethods(
                          paymentMethods.map((m) =>
                            m.id === method.id ? { ...m, instructions: e.target.value } : m
                          )
                        );
                      }}
                      placeholder="Instrucción mostrada al cliente (ej. Número Nequi / Daviplata 300...)"
                      className="w-full text-xs py-1.5 px-3 rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sticky Save Bar */}
      <div className="sticky bottom-4 z-20 p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-between gap-4">
        <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
          Guarda tus cambios para aplicarlos inmediatamente a la carta digital.
        </span>
        <Button
          type="button"
          onClick={() => handleSaveAll()}
          disabled={isUpdating}
          icon={<Save className="w-4 h-4" />}
          className="w-full sm:w-auto shadow-md shadow-indigo-600/20"
        >
          {isUpdating ? 'Guardando en la Nube...' : 'Guardar Todos los Cambios'}
        </Button>
      </div>
    </div>
  );
};
