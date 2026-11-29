/**
 * PublicMenuView — Unauthenticated public digital menu & table ordering landing page.
 * Route: /:companyTag/landing OR /menu/:companyId?mesa=:number
 * ADR 002: Tenant-scoped queries filtered by companyId.
 * ADR 010: Product images with DEFAULT_PRODUCT_IMAGE fallback.
 * ADR 011: Table QR context, cart drawer, and table checkout to Firestore /orders.
 * Plan 026: Auth-Foundation dynamic theming, promotional hero banner, Google Maps & 3-column footer.
 */
import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  UtensilsCrossed,
  DollarSign,
  QrCode,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  X,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  Search,
  MapPin,
  Phone,
  Clock,
  Flame,
  Tag,
  Check,
  Copy,
  ExternalLink,
} from 'lucide-react';
import { fetchPublicMenu } from '@/services/menuService';
import { fetchCompanyBySlugOrId } from '@/services/companyService';
import { createPublicOrder } from '@/services/orderService';
import { DEFAULT_PRODUCT_IMAGE } from '@/services/cloudinaryService';
import type { MenuCategory, MenuItem, OrderItem } from '@/types/bar';
import type { Company, BusinessHours } from '@/types/company';
import { DEFAULT_PAYMENT_METHODS } from '@/types/company';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { normalizeHexColor, isDarkColor } from '@/lib/colorUtils';
import { getMapEmbedUrl } from '@/lib/mapUtils';

interface CartItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string | null;
}

const DAY_NAMES_ES: Record<keyof BusinessHours, string> = {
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

export const PublicMenuView: React.FC = () => {
  const { companyId, companyTag } = useParams<{ companyId?: string; companyTag?: string }>();
  const targetIdentifier = companyTag || companyId || '';
  const [searchParams] = useSearchParams();
  const urlTable = searchParams.get('mesa') || searchParams.get('table') || '';

  const [company, setCompany] = useState<Company | null>(null);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Cart & Checkout state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [tableNumber, setTableNumber] = useState(urlTable || '1');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<string>('Efectivo en Mesa');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<{
    id: string;
    table: string;
    total: number;
    items: CartItem[];
  } | null>(null);

  // Promotion coupon copy state
  const [copiedCoupon, setCopiedCoupon] = useState(false);

  // Category Icon Resolver Helper
  const getCategoryIcon = (categoryName: string) => {
    const lower = categoryName.toLowerCase();
    if (lower.includes('licor') || lower.includes('botella') || lower.includes('aguardiente') || lower.includes('ron') || lower.includes('whisky') || lower.includes('vodka') || lower.includes('tequila') || lower.includes('ginebra')) return '🍾';
    if (lower.includes('cerveza') || lower.includes('birra') || lower.includes('beer')) return '🍺';
    if (lower.includes('coctel') || lower.includes('cóctel') || lower.includes('trago') || lower.includes('mojito') || lower.includes('gin')) return '🍸';
    if (lower.includes('vino') || lower.includes('copa') || lower.includes('sangria') || lower.includes('tinto')) return '🍷';
    if (lower.includes('cafe') || lower.includes('café') || lower.includes('capuchino') || lower.includes('espresso') || lower.includes('infusion') || lower.includes('té') || lower.includes('te')) return '☕';
    if (lower.includes('comida') || lower.includes('plato') || lower.includes('hamburguesa') || lower.includes('burger') || lower.includes('pizza') || lower.includes('tapa') || lower.includes('alitas')) return '🍔';
    if (lower.includes('snack') || lower.includes('picar') || lower.includes('pique') || lower.includes('entrada') || lower.includes('papas') || lower.includes('nachos')) return '🍟';
    if (lower.includes('bebida') || lower.includes('gaseosa') || lower.includes('soda') || lower.includes('jugo') || lower.includes('agua') || lower.includes('refresco')) return '🥤';
    if (lower.includes('postre') || lower.includes('dulce') || lower.includes('helado') || lower.includes('torta')) return '🍰';
    return '🍽️';
  };

  useEffect(() => {
    if (urlTable) {
      setTableNumber(urlTable);
    }
  }, [urlTable]);

  useEffect(() => {
    if (!targetIdentifier) {
      setError('ID o enlace de empresa no válido.');
      setIsLoading(false);
      return;
    }

    const load = async () => {
      try {
        const companyData = await fetchCompanyBySlugOrId(targetIdentifier);
        if (!companyData) {
          setError('Empresa o establecimiento no encontrado.');
          setIsLoading(false);
          return;
        }
        setCompany(companyData);

        const availableMethods =
          companyData.paymentMethods && companyData.paymentMethods.length > 0
            ? companyData.paymentMethods.filter((m) => m.enabled)
            : DEFAULT_PAYMENT_METHODS;
        if (availableMethods.length > 0) {
          setPaymentMethod(availableMethods[0].name);
        }

        const menuData = await fetchPublicMenu(companyData.id);
        setCategories(menuData.categories.filter((c) => c.isActive));
        setItems(menuData.items.filter((i) => i.isAvailable));
      } catch (err) {
        setError('No se pudo cargar el menú. Verifica el enlace e intenta de nuevo.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [targetIdentifier]);

  // Color normalization & contrast calculation
  const defaultBg = '#0b0f19';
  const defaultCard = '#151d30';
  const defaultAccent = '#6366f1';
  const defaultFooter = '#070a12';

  const landingBg = normalizeHexColor(company?.brandingColors?.landingBgColor, defaultBg);
  const productCardBg = normalizeHexColor(company?.brandingColors?.landingProductCardBgColor, defaultCard);
  const productSelectedColor = normalizeHexColor(company?.brandingColors?.landingProductSelectedColor, defaultAccent);
  const landingFooterBg = normalizeHexColor(company?.brandingColors?.landingFooterBgColor, defaultFooter);

  const isDarkLanding = isDarkColor(landingBg);
  const isDarkProductCard = isDarkColor(productCardBg);
  const isDarkFooter = isDarkColor(landingFooterBg);

  // Business Hours status checker with midnight crossing support
  const checkIsOpen = (businessHours?: BusinessHours) => {
    if (!businessHours) {
      return { isOpen: true, todayHoursText: 'Lun-Dom: 12:00 - 23:00' };
    }
    const now = new Date();
    const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
    const currentDayKey = dayKeys[now.getDay()];
    const todayHours = businessHours[currentDayKey];

    if (!todayHours || !todayHours.enabled) {
      return { isOpen: false, todayHoursText: 'Cerrado hoy' };
    }

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [openH, openM] = todayHours.open.split(':').map(Number);
    const [closeH, closeM] = todayHours.close.split(':').map(Number);
    const openMinutes = openH * 60 + openM;
    let closeMinutes = closeH * 60 + closeM;

    // Handle midnight crossing for bars & nightlife (e.g. 17:00 to 02:00)
    if (closeMinutes < openMinutes) {
      closeMinutes += 24 * 60;
    }
    const isCurrentlyOpen = currentMinutes >= openMinutes && currentMinutes <= closeMinutes;

    return {
      isOpen: isCurrentlyOpen,
      todayHoursText: `Hoy: ${todayHours.open} - ${todayHours.close}`,
    };
  };

  const { isOpen: storeIsOpen, todayHoursText } = useMemo(() => {
    return checkIsOpen(company?.businessHours);
  }, [company?.businessHours]);

  // Google Maps embed URL resolution
  const embedMapUrl = useMemo(() => {
    return getMapEmbedUrl(
      company?.googleMapsEmbedUrl || company?.locationUrl,
      company?.address,
      company?.name,
      company?.municipality,
      company?.department
    );
  }, [company]);

  // Direct WhatsApp URL helper
  const getWhatsAppTargetUrl = (phone?: string) => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    const full = cleaned.startsWith('57') || cleaned.length > 10 ? cleaned : (cleaned ? `57${cleaned}` : '');
    return full ? `https://wa.me/${full}` : '';
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCoupon(true);
    setTimeout(() => setCopiedCoupon(false), 2200);
  };

  // Category counts map
  const categoryItemCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    items.forEach((item) => {
      if (item.categoryId) {
        counts[item.categoryId] = (counts[item.categoryId] || 0) + 1;
      }
    });
    return counts;
  }, [items]);

  // Live search filtering
  const searchFilteredItems = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q))
    );
  }, [items, searchQuery]);

  // Single category filtering
  const categoryFilteredItems = useMemo(() => {
    if (activeCategory === 'all') return [];
    return items.filter((i) => i.categoryId === activeCategory);
  }, [items, activeCategory]);

  // Grouped by category sections
  const categorizedSections = useMemo(() => {
    return categories
      .map((cat) => ({
        category: cat,
        items: items.filter((i) => i.categoryId === cat.id),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [categories, items]);

  const uncategorizedItems = useMemo(() => {
    return items.filter(
      (i) => !i.categoryId || !categories.some((c) => c.id === i.categoryId)
    );
  }, [categories, items]);

  const selectedCategory = categories.find((c) => c.id === activeCategory);

  const availablePaymentMethods =
    company?.paymentMethods && company.paymentMethods.length > 0
      ? company.paymentMethods.filter((m) => m.enabled)
      : DEFAULT_PAYMENT_METHODS;

  const selectedMethodConfig = availablePaymentMethods.find(
    (m) => m.name === paymentMethod || m.id === paymentMethod
  );

  const totalCartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalCartPrice = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleAddToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItemId === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...prev,
        {
          menuItemId: item.id!,
          name: item.name,
          price: item.price,
          quantity: 1,
          imageUrl: item.imageUrl,
        },
      ];
    });
  };

  const handleUpdateQuantity = (menuItemId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((c) => {
          if (c.menuItemId === menuItemId) {
            const newQty = c.quantity + delta;
            return newQty > 0 ? { ...c, quantity: newQty } : null;
          }
          return c;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveFromCart = (menuItemId: string) => {
    setCart((prev) => prev.filter((c) => c.menuItemId !== menuItemId));
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const effectiveCompanyId = company?.id || targetIdentifier;
    if (!effectiveCompanyId || cart.length === 0) return;

    setIsSubmitting(true);
    try {
      const orderItems: OrderItem[] = cart.map((c) => ({
        menuItemId: c.menuItemId,
        name: c.name,
        price: c.price,
        quantity: c.quantity,
      }));

      const orderId = await createPublicOrder(effectiveCompanyId, {
        tableNumber: tableNumber || '1',
        items: orderItems,
        total: totalCartPrice,
        notes: orderNotes,
        customerName: customerName.trim() || 'Cliente en Mesa',
        customerPhone: customerPhone.trim(),
        paymentMethod,
      });

      setCompletedOrder({
        id: orderId,
        table: tableNumber || '1',
        total: totalCartPrice,
        items: [...cart],
      });
      setCart([]);
      setIsCartOpen(false);
    } catch (err) {
      console.error('Error submitting public order:', err);
      alert('Error al enviar el pedido. Por favor intenta de nuevo o llama al mesero.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getWhatsAppMessageUrl = () => {
    if (!completedOrder) return '#';
    const text = `¡Hola! Acabo de hacer un pedido desde la *Mesa #${completedOrder.table}* en *${company?.name || 'su establecimiento'}*.\n\n*Referencia:* #${completedOrder.id}\n*Artículos:*\n${completedOrder.items.map((i) => `• ${i.quantity}x ${i.name} ($${(i.price * i.quantity).toLocaleString('es-CO')})`).join('\n')}\n\n*Total:* $${completedOrder.total.toLocaleString('es-CO')}\n*Cliente:* ${customerName || 'Cliente'}\n*Pago:* ${paymentMethod || 'A convenir'}\n${orderNotes ? `*Notas:* ${orderNotes}` : ''}`;
    
    const targetWa = company?.whatsappNumber?.replace(/\D/g, '') || '';
    const fullWa = targetWa.startsWith('57') || targetWa.length > 10 ? targetWa : (targetWa ? `57${targetWa}` : '');
    const baseUrl = fullWa ? `https://wa.me/${fullWa}` : 'https://wa.me/';
    return `${baseUrl}?text=${encodeURIComponent(text)}`;
  };

  // Reusable Product Card Component with Dynamic Contrast
  const renderProductCard = (item: MenuItem) => {
    const inCartItem = cart.find((c) => c.menuItemId === item.id);
    const inCartQty = inCartItem?.quantity || 0;
    const cat = categories.find((c) => c.id === item.categoryId);

    return (
      <div
        key={item.id}
        className="rounded-2xl border overflow-hidden flex flex-col justify-between transition-all shadow-sm group hover:scale-[1.01]"
        style={{
          backgroundColor: productCardBg,
          borderColor: isDarkProductCard ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
        }}
      >
        <div className="p-3.5 sm:p-4 flex gap-3 sm:gap-3.5">
          <div
            className="w-20 h-20 sm:w-22 sm:h-22 rounded-xl overflow-hidden shrink-0 border"
            style={{
              backgroundColor: isDarkProductCard ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.04)',
              borderColor: isDarkProductCard ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.06)',
            }}
          >
            <img
              src={item.imageUrl || DEFAULT_PRODUCT_IMAGE}
              alt={item.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.target as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
              }}
            />
          </div>
          <div className="flex-1 min-w-0 flex flex-col justify-between">
            <div>
              {cat && (
                <div className="flex items-center gap-1.5 mb-1">
                  <span
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md flex items-center gap-1 border"
                    style={{
                      backgroundColor: `${productSelectedColor}18`,
                      color: productSelectedColor,
                      borderColor: `${productSelectedColor}30`,
                    }}
                  >
                    <span>{getCategoryIcon(cat.name)}</span>
                    <span className="truncate max-w-[100px]">{cat.name}</span>
                  </span>
                </div>
              )}
              <h3
                className="font-bold text-xs sm:text-sm leading-snug line-clamp-2"
                style={{ color: isDarkProductCard ? '#ffffff' : '#0f172a' }}
              >
                {item.name}
              </h3>
              {item.description && (
                <p
                  className="text-[11px] sm:text-xs mt-1 line-clamp-2 leading-relaxed"
                  style={{ color: isDarkProductCard ? '#94a3b8' : '#64748b' }}
                >
                  {item.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-1 mt-2 text-emerald-500 font-extrabold text-sm sm:text-base">
              <DollarSign className="w-3.5 h-3.5 shrink-0" />
              <span>{item.price.toLocaleString('es-CO')}</span>
            </div>
          </div>
        </div>

        <div
          className="px-3.5 sm:px-4 pb-3 pt-1 border-t flex items-center justify-between"
          style={{
            borderColor: isDarkProductCard ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
          }}
        >
          <span
            className="text-[11px]"
            style={{ color: isDarkProductCard ? '#94a3b8' : '#64748b' }}
          >
            {inCartQty > 0 ? (
              <span className="font-semibold text-emerald-400">{inCartQty} en pedido</span>
            ) : (
              'Disponible'
            )}
          </span>
          <button
            type="button"
            onClick={() => handleAddToCart(item)}
            className="text-xs py-1.5 px-3 rounded-lg font-bold text-white shadow-sm transition active:scale-95 flex items-center gap-1 cursor-pointer"
            style={{ backgroundColor: productSelectedColor }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Agregar</span>
          </button>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center space-y-3">
          <Spinner size="lg" className="text-indigo-500 mx-auto" />
          <p className="text-slate-400 text-sm font-medium">Cargando carta...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4 text-white">
        <div className="text-center space-y-3 max-w-md">
          <QrCode className="w-16 h-16 text-slate-600 mx-auto" />
          <h2 className="text-lg font-bold text-white">Carta no disponible</h2>
          <p className="text-slate-400 text-xs">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen transition-colors duration-200 pb-20"
      style={{
        backgroundColor: landingBg,
        color: isDarkLanding ? '#ffffff' : '#0f172a',
      }}
    >
      {/* Top sticky navbar */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md border-b transition-colors"
        style={{
          backgroundColor: `${landingBg}F0`,
          borderColor: isDarkLanding ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
        }}
      >
        <div className="max-w-4xl mx-auto px-3.5 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            {company?.logoUrl ? (
              <img
                src={company.logoUrl}
                alt={company.name}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border shrink-0"
                style={{
                  borderColor: isDarkLanding ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
                }}
              />
            ) : (
              <div
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-bold text-white shrink-0 shadow-md text-sm sm:text-base"
                style={{ backgroundColor: productSelectedColor }}
              >
                {company?.name?.charAt(0) || 'B'}
              </div>
            )}
            <div className="min-w-0">
              <h1
                className="text-xs sm:text-base font-bold leading-tight truncate"
                style={{ color: isDarkLanding ? '#ffffff' : '#0f172a' }}
              >
                {company?.name || 'Carta Digital'}
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium ${
                    storeIsOpen ? 'text-emerald-500' : 'text-rose-500'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      storeIsOpen ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                    }`}
                  />
                  {storeIsOpen ? 'Abierto' : 'Cerrado'}
                </span>

                <span
                  className="text-[10px] sm:text-[11px] opacity-75 hidden sm:inline"
                  style={{ color: isDarkLanding ? '#94a3b8' : '#64748b' }}
                >
                  • {todayHoursText}
                </span>

                {urlTable && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30">
                    <span>🍽️</span> Mesa #{urlTable}
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 sm:p-2.5 rounded-xl text-white transition-all shadow-md active:scale-95 shrink-0 flex items-center gap-1.5 sm:gap-2 cursor-pointer"
            style={{ backgroundColor: productSelectedColor }}
            aria-label="Abrir carrito"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
            {totalCartCount > 0 && (
              <span className="bg-white text-slate-900 text-[11px] sm:text-xs font-black rounded-full px-1.5 py-0.2 min-w-[18px] sm:min-w-[20px] text-center shadow-xs">
                {totalCartCount}
              </span>
            )}
          </button>
        </div>

        {/* Categories Bar */}
        {categories.length > 0 && (
          <div
            className="border-t px-3.5 sm:px-4 py-2.5 overflow-x-auto scrollbar-none"
            style={{
              borderColor: isDarkLanding ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)',
            }}
          >
            <div className="max-w-4xl mx-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setSearchQuery('');
                }}
                className={`shrink-0 text-xs font-bold px-3 sm:px-3.5 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeCategory === 'all' && !searchQuery
                    ? 'text-white shadow-md'
                    : 'opacity-70 hover:opacity-100 border'
                }`}
                style={
                  activeCategory === 'all' && !searchQuery
                    ? { backgroundColor: productSelectedColor }
                    : {
                        backgroundColor: isDarkLanding ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                        borderColor: isDarkLanding ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                        color: isDarkLanding ? '#cbd5e1' : '#475569',
                      }
                }
              >
                <span>📋 Todo el Menú</span>
                <span className="text-[10px] bg-black/20 px-1.5 py-0.2 rounded-full font-mono">
                  {items.length}
                </span>
              </button>
              {categories.map((cat) => {
                const count = categoryItemCounts[cat.id!] || 0;
                const isSelected = activeCategory === cat.id && !searchQuery;
                const icon = getCategoryIcon(cat.name);

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.id!);
                      setSearchQuery('');
                    }}
                    className={`shrink-0 text-xs font-bold px-3 sm:px-3.5 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'text-white shadow-md'
                        : 'opacity-70 hover:opacity-100 border'
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: productSelectedColor }
                        : {
                            backgroundColor: isDarkLanding ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                            borderColor: isDarkLanding ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                            color: isDarkLanding ? '#cbd5e1' : '#475569',
                          }
                    }
                  >
                    <span>{icon}</span>
                    <span>{cat.name}</span>
                    <span className="text-[10px] bg-black/20 px-1.5 py-0.2 rounded-full font-mono">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Main Body */}
      <main className="max-w-4xl mx-auto px-3.5 sm:px-4 pt-4 sm:pt-6 space-y-6">
        {/* Promotion Hero Banner (Showcase Style) */}
        {company?.promotion?.enabled && company.promotion.title && (
          <div
            className="rounded-2xl sm:rounded-3xl p-5 sm:p-6 relative overflow-hidden transition-all duration-300 shadow-lg border"
            style={{
              background: isDarkLanding
                ? 'linear-gradient(135deg, rgba(244,63,94,0.18) 0%, rgba(245,158,11,0.14) 50%, rgba(30,27,75,0.5) 100%)'
                : 'linear-gradient(135deg, #fff5f5 0%, #fffbeb 50%, #ffffff 100%)',
              borderColor: isDarkLanding ? 'rgba(244,63,94,0.35)' : 'rgba(251,113,133,0.35)',
            }}
          >
            {/* Ambient specular glows */}
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-rose-500/10 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap mb-2">
                  {company.promotion.badgeText && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black text-white shadow-sm tracking-wide uppercase bg-gradient-to-r from-rose-500 via-red-500 to-amber-500">
                      <Flame className="w-3.5 h-3.5" />
                      <span>{company.promotion.badgeText}</span>
                    </span>
                  )}
                  {company.promotion.validUntil && (
                    <span
                      className="text-xs font-medium px-2.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: isDarkLanding ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                        color: isDarkLanding ? '#cbd5e1' : '#64748b',
                      }}
                    >
                      🕒 {company.promotion.validUntil}
                    </span>
                  )}
                </div>

                <h3
                  className="text-lg sm:text-xl font-extrabold tracking-tight"
                  style={{ color: isDarkLanding ? '#ffffff' : '#0f172a' }}
                >
                  {company.promotion.title}
                </h3>

                {company.promotion.description && (
                  <p
                    className="text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed"
                    style={{ color: isDarkLanding ? '#cbd5e1' : '#475569' }}
                  >
                    {company.promotion.description}
                  </p>
                )}
              </div>

              {/* Coupon Code Pill with Copy Action */}
              {company.promotion.couponCode && (
                <div className="shrink-0 flex items-center gap-2">
                  <div className="text-left sm:text-right">
                    <span
                      className="block text-[10px] font-bold uppercase tracking-wider mb-1"
                      style={{ color: isDarkLanding ? '#94a3b8' : '#64748b' }}
                    >
                      Cupón de descuento:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCoupon(company.promotion!.couponCode!)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-sm font-bold tracking-wider transition-all duration-200 border cursor-pointer active:scale-95 shadow-xs"
                      style={{
                        backgroundColor: isDarkLanding ? 'rgba(255,255,255,0.12)' : '#ffffff',
                        borderColor: copiedCoupon ? '#10b981' : isDarkLanding ? 'rgba(255,255,255,0.25)' : '#cbd5e1',
                        color: copiedCoupon ? '#10b981' : isDarkLanding ? '#ffffff' : '#0f172a',
                      }}
                      title="Copiar cupón de descuento"
                    >
                      <Tag className="w-4 h-4 text-rose-500" />
                      <span>{company.promotion.couponCode}</span>
                      {copiedCoupon ? (
                        <span className="inline-flex items-center gap-1 text-xs text-emerald-500 font-semibold">
                          <Check className="w-4 h-4 text-emerald-500" />
                          ¡Copiado!
                        </span>
                      ) : (
                        <Copy className="w-4 h-4 opacity-60" />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Live Search Input Bar */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar cóctel, cerveza, café, plato o aperitivo..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors shadow-xs focus:outline-none"
            style={{
              backgroundColor: isDarkLanding ? 'rgba(255,255,255,0.06)' : '#ffffff',
              borderColor: isDarkLanding ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)',
              color: isDarkLanding ? '#ffffff' : '#0f172a',
            }}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Completed Order Notification Banner */}
        {completedOrder && (
          <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <h3 className="font-bold text-white text-sm sm:text-base">¡Tu pedido ha sido recibido con éxito!</h3>
                <p className="text-xs text-emerald-300 leading-relaxed">
                  Ya estamos preparando tu pedido para la <strong>Mesa #{completedOrder.table}</strong>.
                  Referencia: <code className="font-mono text-white bg-emerald-900/40 px-1 py-0.5 rounded">{completedOrder.id}</code>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <a
                href={getWhatsAppMessageUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-sm active:scale-95"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar confirmación por WhatsApp</span>
              </a>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCompletedOrder(null)}
                className="border-emerald-700 text-emerald-200 hover:bg-emerald-900/30"
              >
                Hacer otro pedido
              </Button>
            </div>
          </div>
        )}

        {/* Search Results Mode */}
        {searchQuery.trim().length > 0 && (
          <div className="space-y-4">
            <div
              className="flex items-center justify-between p-3 sm:p-3.5 rounded-2xl border"
              style={{
                backgroundColor: isDarkLanding ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)',
                borderColor: isDarkLanding ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
              }}
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
                <Search className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="truncate">
                  Resultados para <strong>"{searchQuery}"</strong> ({searchFilteredItems.length})
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs font-bold hover:underline transition shrink-0 cursor-pointer ml-2"
                style={{ color: productSelectedColor }}
              >
                Limpiar búsqueda
              </button>
            </div>

            {searchFilteredItems.length === 0 ? (
              <div className="text-center py-16 opacity-75 space-y-3">
                <UtensilsCrossed className="w-12 h-12 mx-auto opacity-30" />
                <p className="font-semibold text-sm">No encontramos productos con ese nombre</p>
                <p className="text-xs opacity-75">Intenta buscar con otra palabra clave o revisa las categorías.</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSearchQuery('')}
                  className="mt-2"
                >
                  Ver todo el menú
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {searchFilteredItems.map(renderProductCard)}
              </div>
            )}
          </div>
        )}

        {/* Single Category Selected Mode */}
        {!searchQuery && activeCategory !== 'all' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: isDarkLanding ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)' }}>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{getCategoryIcon(selectedCategory?.name || '')}</span>
                <div>
                  <h2 className="text-base sm:text-lg font-bold leading-tight">
                    {selectedCategory?.name || 'Categoría'}
                  </h2>
                  <p className="text-xs opacity-70">
                    {categoryFilteredItems.length} {categoryFilteredItems.length === 1 ? 'producto disponible' : 'productos disponibles'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className="text-xs font-semibold hover:underline cursor-pointer"
                style={{ color: productSelectedColor }}
              >
                ← Ver todas las categorías
              </button>
            </div>

            {categoryFilteredItems.length === 0 ? (
              <div className="text-center py-16 opacity-70 space-y-2">
                <p className="font-semibold text-sm">No hay productos disponibles en esta categoría</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {categoryFilteredItems.map(renderProductCard)}
              </div>
            )}
          </div>
        )}

        {/* Grouped by Categories Mode (Default Full Menu) */}
        {!searchQuery && activeCategory === 'all' && (
          <div className="space-y-8">
            {categorizedSections.map(({ category, items: catItems }) => (
              <section key={category.id} className="space-y-3.5">
                <div
                  className="flex items-center justify-between border-b pb-2.5"
                  style={{
                    borderColor: isDarkLanding ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl sm:text-2xl">{getCategoryIcon(category.name)}</span>
                    <h2 className="text-sm sm:text-base font-bold tracking-tight">
                      {category.name}
                    </h2>
                  </div>
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full border"
                    style={{
                      backgroundColor: isDarkLanding ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
                      borderColor: isDarkLanding ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                      color: isDarkLanding ? '#cbd5e1' : '#64748b',
                    }}
                  >
                    {catItems.length} {catItems.length === 1 ? 'ítem' : 'ítems'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {catItems.map(renderProductCard)}
                </div>
              </section>
            ))}

            {uncategorizedItems.length > 0 && (
              <section className="space-y-3.5">
                <div
                  className="flex items-center justify-between border-b pb-2.5"
                  style={{
                    borderColor: isDarkLanding ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl sm:text-2xl">🍽️</span>
                    <h2 className="text-sm sm:text-base font-bold tracking-tight">
                      Otros Productos
                    </h2>
                  </div>
                  <span className="text-[11px] font-semibold opacity-70">
                    {uncategorizedItems.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {uncategorizedItems.map(renderProductCard)}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Google Maps Interactive Section */}
        {embedMapUrl && (
          <section className="pt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-base sm:text-lg flex items-center gap-2">
                <MapPin className="w-5 h-5 text-rose-500" />
                <span>Nuestra Ubicación</span>
              </h2>

              {company?.locationUrl && (
                <a
                  href={company.locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                  style={{ color: productSelectedColor }}
                >
                  <span>Abrir en Maps / Waze</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div
              className="rounded-2xl overflow-hidden border shadow-sm"
              style={{
                borderColor: isDarkLanding ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.1)',
              }}
            >
              <iframe
                src={embedMapUrl}
                width="100%"
                height="280"
                style={{ border: 0, display: 'block' }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Ubicación del establecimiento"
              />
            </div>

            {company?.address && (
              <p
                className="text-xs mt-2.5 flex items-center gap-1.5 opacity-80"
                style={{ color: isDarkLanding ? '#cbd5e1' : '#475569' }}
              >
                <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>{company.address} {company.municipality ? `• ${company.municipality}` : ''}</span>
              </p>
            )}
          </section>
        )}
      </main>

      {/* Floating Bottom Cart Bar (Sticky trigger) */}
      {totalCartCount > 0 && !isCartOpen && (
        <div
          className="fixed bottom-0 inset-x-0 z-30 p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pointer-events-none"
          style={{
            background: `linear-gradient(to top, ${landingBg}, ${landingBg}E6, transparent)`,
          }}
        >
          <div className="max-w-md mx-auto pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="w-full text-white p-3.5 sm:p-4 rounded-2xl shadow-xl flex items-center justify-between transition-all active:scale-[0.98] cursor-pointer"
              style={{ backgroundColor: productSelectedColor }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                  <ShoppingCart className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-xs sm:text-sm truncate">
                  Ver Pedido ({totalCartCount} {totalCartCount === 1 ? 'producto' : 'productos'})
                </span>
              </div>
              <span className="text-sm sm:text-base font-extrabold tracking-wide shrink-0 ml-2">
                ${totalCartPrice.toLocaleString('es-CO')}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* 3-Column Enriched Footer */}
      <footer
        className="mt-16 py-12 px-4 sm:px-6 lg:px-8 border-t transition-colors duration-200"
        style={{
          backgroundColor: landingFooterBg,
          borderColor: isDarkFooter ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
          color: isDarkFooter ? '#ffffff' : '#0f172a',
        }}
      >
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Columna 1: Identidad del Bar / Café */}
            <div
              className="p-5 rounded-2xl border flex flex-col justify-between"
              style={{
                backgroundColor: isDarkFooter ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.85)',
                borderColor: isDarkFooter ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
              }}
            >
              <div>
                <div className="flex items-center gap-3 mb-3">
                  {company?.logoUrl ? (
                    <img
                      src={company.logoUrl}
                      alt={company.name}
                      className="h-10 w-10 rounded-xl object-cover shrink-0 border"
                      style={{ borderColor: isDarkFooter ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)' }}
                    />
                  ) : (
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-bold text-base shrink-0 shadow-sm"
                      style={{ backgroundColor: productSelectedColor }}
                    >
                      <span>{company?.name?.charAt(0) || 'B'}</span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm sm:text-base leading-tight truncate">
                      {company?.name || 'Nuestro Bar'}
                    </h3>
                    <span
                      className="inline-block mt-0.5 text-[10px] font-semibold px-2 py-0.2 rounded-full border"
                      style={{
                        backgroundColor: `${productSelectedColor}18`,
                        color: productSelectedColor,
                        borderColor: `${productSelectedColor}30`,
                      }}
                    >
                      {company?.vertical === 'cafe' ? 'Cafetería' : company?.vertical === 'bar' ? 'Bar & Pub' : 'Bar & Café'}
                    </span>
                  </div>
                </div>

                <p
                  className="text-xs leading-relaxed"
                  style={{ color: isDarkFooter ? '#cbd5e1' : '#475569' }}
                >
                  {company?.footerDescription || 'Bebidas de autor, cócteles frescos, café de especialidad y la mejor atención para tus momentos especiales.'}
                </p>
              </div>
            </div>

            {/* Columna 2: Contacto & Canales Directos */}
            <div
              className="p-5 rounded-2xl border flex flex-col justify-between"
              style={{
                backgroundColor: isDarkFooter ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.85)',
                borderColor: isDarkFooter ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
              }}
            >
              <div>
                <h4
                  className="text-[11px] font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5"
                  style={{ color: isDarkFooter ? '#94a3b8' : '#64748b' }}
                >
                  <Phone className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Contacto & Pedidos</span>
                </h4>

                <div className="space-y-3 text-xs">
                  {company?.whatsappNumber && (
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                        <MessageCircle className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[10px] opacity-70">WhatsApp Oficial</span>
                        <a
                          href={getWhatsAppTargetUrl(company.whatsappNumber)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-emerald-400 hover:underline"
                        >
                          {company.whatsappNumber}
                        </a>
                      </div>
                    </div>
                  )}

                  {company?.phone && (
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0">
                        <Phone className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[10px] opacity-70">Teléfono</span>
                        <span className="font-semibold">{company.phone}</span>
                      </div>
                    </div>
                  )}

                  {company?.address && (
                    <div className="flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-rose-500/15 text-rose-400 flex items-center justify-center shrink-0">
                        <MapPin className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <span className="block text-[10px] opacity-70">Dirección</span>
                        <span className="font-semibold line-clamp-2">{company.address}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Columna 3: Horario de Atención Semanal */}
            <div
              className="p-5 rounded-2xl border"
              style={{
                backgroundColor: isDarkFooter ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.85)',
                borderColor: isDarkFooter ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b" style={{ borderColor: isDarkFooter ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}>
                <h4
                  className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5"
                  style={{ color: isDarkFooter ? '#94a3b8' : '#64748b' }}
                >
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>Horario Semanal</span>
                </h4>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.2 rounded-full text-[10px] font-semibold ${
                    storeIsOpen
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  <span className={`w-1 h-1 rounded-full ${storeIsOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                  {storeIsOpen ? 'Abierto' : 'Cerrado'}
                </span>
              </div>

              <div className="space-y-1 text-xs">
                {(() => {
                  const dayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
                  const currentDayKey = dayKeys[new Date().getDay()];

                  return DAY_ORDER.map((day) => {
                    const hours = company?.businessHours?.[day];
                    const isToday = day === currentDayKey;

                    return (
                      <div
                        key={day}
                        className={`flex items-center justify-between px-2 py-1 rounded-md text-[11px] ${
                          isToday
                            ? 'font-bold bg-amber-500/10 text-amber-500'
                            : 'opacity-80'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span>{DAY_NAMES_ES[day]}</span>
                          {isToday && (
                            <span className="text-[9px] uppercase px-1 rounded bg-amber-500/20 text-amber-500 font-extrabold">
                              Hoy
                            </span>
                          )}
                        </div>
                        <span className="font-mono text-[10px]">
                          {hours?.enabled ? `${hours.open} - ${hours.close}` : 'Cerrado'}
                        </span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          </div>

          {/* Social Links & Copyright */}
          <div
            className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4 text-xs opacity-70"
            style={{ borderColor: isDarkFooter ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}
          >
            <div className="flex items-center gap-4">
              {company?.socialLinks?.instagram && (
                <a
                  href={`https://instagram.com/${company.socialLinks.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline flex items-center gap-1"
                >
                  <span>📷 Instagram</span>
                </a>
              )}
              {company?.socialLinks?.facebook && (
                <a
                  href={company.socialLinks.facebook.startsWith('http') ? company.socialLinks.facebook : `https://${company.socialLinks.facebook}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline flex items-center gap-1"
                >
                  <span>📘 Facebook</span>
                </a>
              )}
              {company?.socialLinks?.tiktok && (
                <a
                  href={`https://tiktok.com/@${company.socialLinks.tiktok.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline flex items-center gap-1"
                >
                  <span>🎵 TikTok</span>
                </a>
              )}
            </div>

            <div>
              <span>© {new Date().getFullYear()} {company?.name || 'SaaS Core Platform'}. Todos los derechos reservados.</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Slide-out Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity"
            onClick={() => setIsCartOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer container (full width on mobile, 440px on tablet & desktop) */}
          <aside className="relative w-full sm:w-[440px] max-w-full bg-slate-900 border-l border-slate-800 flex flex-col shadow-2xl h-full z-10 overflow-hidden">
            {/* Drawer Header */}
            <div className="p-3.5 sm:p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/95 backdrop-blur-md sticky top-0 z-20 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white"
                  style={{ backgroundColor: productSelectedColor }}
                >
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm sm:text-base font-bold text-white truncate">Tu Pedido</h2>
                  <p className="text-xs text-slate-400 truncate">
                    {tableNumber ? `Para la Mesa #${tableNumber}` : 'Orden digital'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer shrink-0 ml-2 active:scale-95"
                aria-label="Cerrar pedido"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* If Cart is empty */}
            {cart.length === 0 ? (
              <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center text-center text-slate-400 space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-center text-slate-500">
                  <ShoppingCart className="w-8 h-8 opacity-40" />
                </div>
                <div>
                  <p className="font-semibold text-white text-sm">Tu carrito está vacío</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-[220px]">
                    Agrega productos desde la carta para ordenar.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitOrder} className="flex flex-col flex-1 min-h-0">
                {/* Scrollable Body: Cart items + Customer details */}
                <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4">
                  {/* Items header & list */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-400 px-0.5">
                      <span>Artículos ({totalCartCount})</span>
                      <button
                        type="button"
                        onClick={() => setCart([])}
                        className="text-slate-500 hover:text-rose-400 transition text-[11px] cursor-pointer"
                      >
                        Vaciar carrito
                      </button>
                    </div>

                    {cart.map((item) => (
                      <div
                        key={item.menuItemId}
                        className="p-2.5 sm:p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-2.5 shadow-xs"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <img
                            src={item.imageUrl || DEFAULT_PRODUCT_IMAGE}
                            alt={item.name}
                            className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg object-cover shrink-0 border border-slate-800"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = DEFAULT_PRODUCT_IMAGE;
                            }}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-bold text-white text-xs truncate leading-snug">{item.name}</p>
                            <p className="text-xs text-emerald-400 font-semibold mt-0.5">
                              ${(item.price * item.quantity).toLocaleString('es-CO')}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <div className="flex items-center gap-0.5 bg-slate-900 border border-slate-700/80 rounded-lg p-0.5">
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.menuItemId, -1)}
                              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition active:scale-90"
                              aria-label="Restar uno"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center text-xs font-mono font-bold text-white">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(item.menuItemId, 1)}
                              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition active:scale-90"
                              aria-label="Sumar uno"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveFromCart(item.menuItemId)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg transition active:scale-90"
                            aria-label="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary row */}
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between text-xs font-bold text-white">
                    <span>Total a Pagar:</span>
                    <span className="text-sm font-extrabold text-emerald-400">
                      ${totalCartPrice.toLocaleString('es-CO')}
                    </span>
                  </div>

                  {/* Form fields */}
                  <div className="space-y-3 pt-1">
                    <div className="grid grid-cols-2 gap-2.5">
                      <Input
                        label="Mesa #"
                        type="number"
                        min="1"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        required
                        className="bg-slate-900 border-slate-700 text-white"
                      />
                      <Input
                        label="Tu Nombre"
                        placeholder="ej. Juan"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="bg-slate-900 border-slate-700 text-white"
                      />
                    </div>

                    <Input
                      label="Teléfono / WhatsApp (opcional)"
                      placeholder="ej. 300 123 4567"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="bg-slate-900 border-slate-700 text-white"
                    />

                    {/* Payment Method Selector */}
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Método de Pago
                      </label>
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="w-full px-3 py-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white font-medium focus:outline-none focus:border-indigo-500 text-xs cursor-pointer"
                      >
                        {availablePaymentMethods.map((m) => (
                          <option key={m.id} value={m.name}>
                            {m.name}
                          </option>
                        ))}
                      </select>

                      {selectedMethodConfig?.instructions && (
                        <div className="p-2.5 rounded-lg bg-indigo-950/60 border border-indigo-800/60 text-[11px] text-indigo-200 flex items-start gap-2 shadow-xs">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                          <div className="space-y-0.5 min-w-0">
                            <span className="font-semibold text-white block">Instrucción para el pago:</span>
                            <span className="text-slate-300 break-words">{selectedMethodConfig.instructions}</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Notas (opcional)
                      </label>
                      <textarea
                        rows={2}
                        value={orderNotes}
                        onChange={(e) => setOrderNotes(e.target.value)}
                        placeholder="ej. Instrucciones o notas para tu pedido..."
                        className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-white font-medium focus:outline-none focus:border-indigo-500 text-xs resize-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Sticky Drawer Footer with Submit Button */}
                <div className="p-3.5 sm:p-4 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md sticky bottom-0 z-20 shrink-0">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full justify-center py-3.5 text-sm font-bold text-white rounded-xl shadow-lg active:scale-[0.99] transition-all cursor-pointer flex items-center gap-2"
                    style={{ backgroundColor: productSelectedColor }}
                  >
                    {isSubmitting ? 'Enviando Pedido...' : `Confirmar y Enviar Pedido ($${totalCartPrice.toLocaleString('es-CO')})`}
                  </button>
                </div>
              </form>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};

export default PublicMenuView;
