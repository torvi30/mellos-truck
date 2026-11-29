import type { Timestamp } from 'firebase/firestore';

export interface WorkshopPart {
  id: string;
  companyId: string;
  nombre: string;
  sku: string;
  precio: number;
  stock: number;
  min_stock_alert: number;
  categoria: string; // 'Acero Inoxidable' | 'Iluminación' | 'Escapes y Cornetas' | 'Lujos' | 'Estructura'
  imagen_url?: string;
  descripcion?: string;
  material?: string;
  compatibilidad?: string[];
  tiempo_instalacion?: string;
  garantia?: string;
  incluye?: string[];
  ubicacion_contenedor?: string;
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

export interface WorkOrderItem {
  id: number | string;
  productId: string;
  nombre: string;
  sku?: string;
  cantidad: number;
  precio_unitario: number;
  subtotal: number;
}

export type WorkOrderStage = 'Ingreso' | 'Taller' | 'Pintura' | 'Terminado' | 'Entregado';

export interface WorkOrder {
  id: string;
  companyId: string;
  cliente: string;
  telefono: string;
  placa: string;
  marca: string;
  linea: string;
  color: string;
  descripcion: string;
  estado: WorkOrderStage;
  slug?: string | null;
  magic_token?: string | null;
  before_url?: string;
  after_url?: string;
  fecha_ingreso?: string;
  fecha_estimada?: string;
  costo_mano_obra: number;
  costo_repuestos: number;
  costo_total: number;
  progreso?: number;
  archivado?: boolean;
  items: WorkOrderItem[];
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

export type QuoteStatus = 'nueva' | 'contactado' | 'convertida' | 'descartada';

export interface WorkshopQuote {
  id: string;
  companyId: string;
  client_name: string;
  phone: string;
  city?: string;
  vehicle_type?: string;
  plate?: string;
  service?: string;
  details?: string;
  status: QuoteStatus;
  createdAt?: Timestamp | string | null;
}

export interface WorkshopClient {
  id: string;
  companyId: string;
  name: string;
  phone: string;
  whatsapp?: string;
  city?: string;
  company?: string;
  notes?: string;
  createdAt?: Timestamp | string | null;
}

export interface WorkshopVehicle {
  id: string;
  companyId: string;
  client_id?: string;
  client_name?: string;
  client_phone?: string;
  plate: string;
  city?: string;
  brand: string;
  line: string;
  model?: string;
  vehicle_type?: string;
  color?: string;
  engine?: string;
  transmission?: string;
  traction?: string;
  accessories?: string[];
  image_url?: string;
  notes?: string;
  createdAt?: Timestamp | string | null;
}

export interface ShowroomHotspot {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  image: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
}

export interface ShowroomProject {
  id: string;
  companyId: string;
  clientName?: string;
  phone?: string;
  plate: string;
  brand: string;
  line: string;
  model?: string;
  color?: string;
  description: string;
  status?: string;
  slug: string;
  magicToken?: string;
  before_url: string;
  after_url: string;
  video_url?: string;
  views?: number;
  specs?: { icon: string; label: string; value: string }[];
  hotspots?: ShowroomHotspot[];
  createdAt?: Timestamp | string | null;
}

export interface WorkshopLandingConfig {
  id?: string;
  companyId: string;
  whatsappNumber: string;
  whatsappDefaultMsg?: string;
  instagramUser?: string;
  instagramUrl?: string;
  locationText?: string;
  mapQuery?: string;
  googleMapsUrl?: string;
  wazeUrl?: string;
  openingHours?: string;
  workshopNotice?: string;
  announcementBar?: {
    enabled: boolean;
    badgeText: string;
    message: string;
    buttonText: string;
    link: string;
  };
  hero?: {
    badgeText: string;
    headline: string;
    subtitle: string;
    ctaPrimaryText: string;
    ctaPrimaryLink: string;
    ctaSecondaryText: string;
    ctaSecondaryLink: string;
    featuredTruck?: {
      tag: string;
      title: string;
      specs: string;
      imageUrl: string;
      magicLink: string;
    };
  };
  metrics?: { value: string; label: string }[];
  beforeAfter?: {
    subheading: string;
    title: string;
    description: string;
    truckTitle: string;
    truckDescription: string;
    beforeImage: string;
    afterImage: string;
    beforeLabel: string;
    afterLabel: string;
    projectLink: string;
    specs: { icon: string; label: string; value: string }[];
    hotspots: ShowroomHotspot[];
  };
  testimonials?: {
    id: string;
    name: string;
    role: string;
    route: string;
    truck: string;
    plate: string;
    rating: number;
    comment: string;
    avatar: string;
    verified: boolean;
    active: boolean;
  }[];
  createdAt?: Timestamp | string | null;
  updatedAt?: Timestamp | string | null;
}

export const WORKSHOP_CATEGORIES = [
  'Acero Inoxidable',
  'Iluminación',
  'Escapes y Cornetas',
  'Lujos',
  'Estructura',
] as const;

export const WORKSHOP_STAGES: WorkOrderStage[] = [
  'Ingreso',
  'Taller',
  'Pintura',
  'Terminado',
  'Entregado',
];

export const DEFAULT_WORKSHOP_LANDING_CONFIG: Omit<WorkshopLandingConfig, 'companyId'> = {
  whatsappNumber: '573104567890',
  whatsappDefaultMsg: 'Hola, quiero cotizar accesorios y trabajos de taller para mi camión',
  instagramUser: '@mellos_trucks',
  instagramUrl: 'https://www.instagram.com/mellos_trucks/',
  locationText: 'Fontibón Zona Industrial, Bogotá D.C. & Medellín, Colombia',
  mapQuery: 'Fontibon Zona Industrial Bogota Colombia',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=Fontibon+Zona+Industrial+Bogota+Colombia',
  wazeUrl: 'https://waze.com/ul?q=Fontibon+Zona+Industrial+Bogota',
  openingHours: 'Lunes a Sábado: 7:30 AM - 6:00 PM',
  workshopNotice: 'Patio amplio con capacidad para tractomulas doble troque, tres ejes y plataformas.',
  announcementBar: {
    enabled: true,
    badgeText: '🔥 CUPOS LIMITADOS',
    message: 'Fabricación de Bompers en Acero 304 con entrega prioritaria este mes.',
    buttonText: '⚡ Cotizar Cupo de Taller ➔',
    link: '#cotizar',
  },
  hero: {
    badgeText: '★ TALLER DE MODIFICACIONES ARTESANALES',
    headline: 'TRANSFORMAMOS TU MULA EN UNA LEYENDA DEL ASFALTO',
    subtitle: 'Especialistas en acero inoxidable calidad 304, corte láser computarizado, viseras tipo espejo, bompers de lujo y tienda física en container.',
    ctaPrimaryText: '⚡ Cotizar Mi Nave Ahora',
    ctaPrimaryLink: '#cotizar',
    ctaSecondaryText: '🎬 Explorar Showroom 4K',
    ctaSecondaryLink: '#showroom',
    featuredTruck: {
      tag: 'PROYECTO INSIGNIA • 2026',
      title: 'Kenworth T800 Aerocab',
      specs: 'Bomper 20" corte láser • Visera espejo • Rines diamantados',
      imageUrl: '/images/showroom/kenworth_after.jpg',
      magicLink: '',
    },
  },
  metrics: [
    { value: '100% Acero', label: 'Inoxidable Calidad 304' },
    { value: '+1,200', label: 'Mulas Transformadas' },
    { value: 'Garantía', label: 'De Taller & Soldadura TIG' },
  ],
  beforeAfter: {
    subheading: 'EL CAMBIO HABLA POR SÍ SOLO',
    title: 'Estudio Cinemático de Transformaciones: Antes vs. Después',
    description: 'Explora la transformación artesanal en alta definición: compara el estado de llegada al taller contra la entrega final con acabados en acero inoxidable 304 calidad espejo.',
    truckTitle: 'Kenworth T800 • Placa WTL-892',
    truckDescription: 'Transformación completa de estética, iluminación perimetral y bomper de acero inoxidable.',
    beforeImage: '/images/showroom/kenworth_before.jpg',
    afterImage: '/images/showroom/kenworth_after.jpg',
    beforeLabel: 'ANTES (Llegada al taller)',
    afterLabel: 'DESPUÉS (Mellos Truck)',
    projectLink: '#',
    specs: [
      { icon: '⏱️', label: 'Tiempo en Taller', value: '8 Días Hábiles' },
      { icon: '🛡️', label: 'Garantía de Obra', value: 'De por vida en soldadura TIG' },
      { icon: '💎', label: 'Material Principal', value: 'Inox 304 Grado Espejo' },
      { icon: '⚡', label: 'Nivel de Modificación', value: 'Stage 3 (Full Custom)' },
    ],
    hotspots: [
      {
        id: 'bumper',
        tag: 'BOMPER ARTESANAL',
        title: 'Bomper de 20" en Acero Inoxidable Calibre 10',
        subtitle: 'Corte láser de precisión con acabado tipo espejo y acoples de aire ocultos.',
        image: '/images/showroom/detail_bumper_chrome.jpg',
        x: 28,
        y: 78,
      },
      {
        id: 'visera',
        tag: 'VISERA & CORNETAS',
        title: 'Visera Americana Gangsta Calibre 10 & Cornetas',
        subtitle: 'Acero inoxidable calidad 304 acompañada de cornetas Hadley neumáticas de 24V.',
        image: '/images/showroom/detail_visera_cornetas.jpg',
        x: 68,
        y: 20,
      },
      {
        id: 'rines',
        tag: 'RINES & COPAS SPIKES',
        title: 'Rines Pulidos Diamantados con Copas Spikes',
        subtitle: 'Tratamiento de pulido artesanal a espejo con tuercas cónicas de seguridad.',
        image: '/images/showroom/detail_rines_spikes.jpg',
        x: 48,
        y: 74,
      },
    ],
  },
  testimonials: [
    {
      id: 't1',
      name: 'Don Gustavo Ramírez',
      role: 'Propietario Transportador',
      route: 'Ruta Bogotá - Buenaventura',
      truck: 'Kenworth T800 Aerocab',
      plate: 'WTL-892',
      rating: 5,
      comment: 'El bomper de 20 pulgadas y la visera que le hicieron a mi mula quedaron insuperables. En carretera todo el mundo se queda mirando el brillo espejo.',
      avatar: '/images/showroom/kenworth_after.jpg',
      verified: true,
      active: true,
    },
    {
      id: 't2',
      name: "Carlos 'El Paisa' Morales",
      role: 'Conductor de Línea',
      route: 'Ruta Medellín - Costa Atlántica',
      truck: 'Mack Vision Elite',
      plate: 'MKV-404',
      rating: 5,
      comment: 'Cumplieron el tiempo exacto que me prometieron: en 6 días me entregaron la nave con el escape doble, las cornetas y el bomper pulido.',
      avatar: '/images/showroom/mack_truck_custom.jpg',
      verified: true,
      active: true,
    },
  ],
};
