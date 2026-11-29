import type { Timestamp } from 'firebase/firestore';

export interface CompanyPaymentMethod {
  id: string;
  name: string;
  enabled: boolean;
  instructions?: string;
}

export const DEFAULT_PAYMENT_METHODS: CompanyPaymentMethod[] = [
  {
    id: 'efectivo',
    name: 'Efectivo en Mesa',
    enabled: true,
    instructions: 'Paga en efectivo directamente al mesero al recibir tu pedido.',
  },
  {
    id: 'transferencia',
    name: 'Transferencia (Nequi / Daviplata)',
    enabled: true,
    instructions: 'Transfiere a las cuentas del establecimiento y enseña el comprobante.',
  },
  {
    id: 'tarjeta',
    name: 'Datáfono / Tarjeta',
    enabled: true,
    instructions: 'El mesero llevará el datáfono inalámbrico a tu mesa.',
  },
];

export interface CompanyPromotion {
  enabled: boolean;
  badgeText: string; // e.g. "20% OFF", "2x1", "Happy Hour"
  title: string; // e.g. "2x1 en Cócteles Seleccionados"
  description?: string; // e.g. "Aplica de lunes a jueves de 5pm a 9pm"
  couponCode?: string; // e.g. "HAPPYBAR"
  validUntil?: string; // e.g. "Válido hasta el 31 de Diciembre"
}

export interface DaySchedule {
  open: string;
  close: string;
  enabled: boolean;
}

export interface BusinessHours {
  monday: DaySchedule;
  tuesday: DaySchedule;
  wednesday: DaySchedule;
  thursday: DaySchedule;
  friday: DaySchedule;
  saturday: DaySchedule;
  sunday: DaySchedule;
}

export const DEFAULT_BUSINESS_HOURS: BusinessHours = {
  monday: { open: '12:00', close: '23:00', enabled: true },
  tuesday: { open: '12:00', close: '23:00', enabled: true },
  wednesday: { open: '12:00', close: '23:00', enabled: true },
  thursday: { open: '12:00', close: '01:00', enabled: true },
  friday: { open: '12:00', close: '02:00', enabled: true },
  saturday: { open: '12:00', close: '02:00', enabled: true },
  sunday: { open: '12:00', close: '22:00', enabled: true },
};

export interface CompanySocialLinks {
  instagram?: string;
  facebook?: string;
  twitter?: string;
  tiktok?: string;
}

export interface CompanyBrandingColors {
  landingBgColor?: string; // e.g. "#0f172a"
  landingProductCardBgColor?: string; // e.g. "#1e293b"
  landingProductSelectedColor?: string; // e.g. "#f59e0b"
  landingFooterBgColor?: string; // e.g. "#09090b"
}

export interface Company {
  id: string;
  name: string;
  vertical: string; // e.g. "bar-cafe", "bar", "cafe", "restaurant"
  logoUrl?: string | null;
  slug?: string; // e.g. "la-estacion"
  companyTag?: string; // alias for slug
  website?: string;
  phone?: string;
  whatsappNumber?: string;
  address?: string;
  municipality?: string;
  department?: string;
  locationUrl?: string; // direct Google Maps or Waze link
  googleMapsEmbedUrl?: string; // iframe embed url
  footerDescription?: string;
  socialLinks?: CompanySocialLinks;
  promotion?: CompanyPromotion;
  businessHours?: BusinessHours;
  brandingColors?: CompanyBrandingColors;
  paymentMethods?: CompanyPaymentMethod[];
  isActive: boolean;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

export interface CreateCompanyInput {
  name: string;
  vertical: string;
  adminEmail: string;
  adminName: string;
}
