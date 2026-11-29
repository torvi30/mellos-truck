/**
 * Workshop Service — Multi-tenant CRUD operations for heavy-duty vehicle workshops.
 * ADR 002: All Firestore queries MUST be filtered by companyId.
 * ADR 013: Heavy truck workshop multi-tenant architecture.
 */
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  writeBatch,
  increment,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type {
  WorkshopPart,
  WorkOrder,
  WorkOrderStage,
  WorkshopQuote,
  QuoteStatus,
  WorkshopClient,
  WorkshopVehicle,
  ShowroomProject,
  WorkshopLandingConfig,
} from '@/types/workshop';
import { DEFAULT_WORKSHOP_LANDING_CONFIG } from '@/types/workshop';

// Root Collection Names
const PARTS_COL = 'workshop_parts';
const WORK_ORDERS_COL = 'work_orders';
const QUOTES_COL = 'workshop_quotes';
const CLIENTS_COL = 'workshop_clients';
const VEHICLES_COL = 'workshop_vehicles';
const SHOWROOM_COL = 'workshop_showroom';
const LANDING_CONFIG_COL = 'workshop_landing_configs';

// Helper for slug generation
export function generateVehicleSlug(brand: string, line: string, plate: string): string {
  const raw = `${brand}-${line}-Placa-${plate}`;
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// ══════════════════════════════════════════════════════════════════════════
// 1. PARTS & CONTAINER INVENTORY
// ══════════════════════════════════════════════════════════════════════════

export async function fetchWorkshopParts(companyId: string): Promise<WorkshopPart[]> {
  if (!companyId) return [];
  const q = query(collection(db, PARTS_COL), where('companyId', '==', companyId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as WorkshopPart);
}

export async function createWorkshopPart(
  companyId: string,
  data: Omit<WorkshopPart, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `part_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await setDoc(doc(db, PARTS_COL, id), {
    ...data,
    companyId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function updateWorkshopPart(
  id: string,
  data: Partial<Omit<WorkshopPart, 'id' | 'companyId'>>
): Promise<void> {
  await updateDoc(doc(db, PARTS_COL, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteWorkshopPart(id: string): Promise<void> {
  await deleteDoc(doc(db, PARTS_COL, id));
}

// ══════════════════════════════════════════════════════════════════════════
// 2. PATIO & WORK ORDERS (KANBAN)
// ══════════════════════════════════════════════════════════════════════════

export async function fetchWorkOrders(companyId: string): Promise<WorkOrder[]> {
  if (!companyId) return [];
  const q = query(
    collection(db, WORK_ORDERS_COL),
    where('companyId', '==', companyId)
  );
  const snap = await getDocs(q);
  const orders = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as WorkOrder);
  return orders.sort((a, b) => {
    const da = a.fecha_ingreso ? new Date(a.fecha_ingreso).getTime() : 0;
    const dbTime = b.fecha_ingreso ? new Date(b.fecha_ingreso).getTime() : 0;
    return dbTime - da;
  });
}

export async function createWorkOrder(
  companyId: string,
  data: Omit<WorkOrder, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `wo_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const slug = data.slug || generateVehicleSlug(data.marca, data.linea, data.placa);
  const magic_token = data.magic_token || `tok_${data.placa.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Math.random().toString(36).substring(2, 8)}`;

  await setDoc(doc(db, WORK_ORDERS_COL, id), {
    ...data,
    slug,
    magic_token,
    companyId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Deduct parts stock automatically if items are assigned
  if (data.items && data.items.length > 0) {
    for (const item of data.items) {
      if (item.productId && item.cantidad > 0) {
        try {
          const partRef = doc(db, PARTS_COL, item.productId);
          await updateDoc(partRef, {
            stock: increment(-item.cantidad),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Proceed even if part doc not found
        }
      }
    }
  }

  return id;
}

export async function updateWorkOrder(
  id: string,
  data: Partial<Omit<WorkOrder, 'id' | 'companyId'>>
): Promise<void> {
  await updateDoc(doc(db, WORK_ORDERS_COL, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function updateWorkOrderStage(id: string, estado: WorkOrderStage): Promise<void> {
  await updateDoc(doc(db, WORK_ORDERS_COL, id), {
    estado,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteWorkOrder(id: string): Promise<void> {
  await deleteDoc(doc(db, WORK_ORDERS_COL, id));
}

export async function fetchWorkOrderByPlateOrSlug(
  companyId: string,
  queryText: string
): Promise<WorkOrder | null> {
  if (!companyId || !queryText) return null;
  const clean = queryText.trim().toUpperCase();

  // Try matching by exact plate
  const qPlate = query(
    collection(db, WORK_ORDERS_COL),
    where('companyId', '==', companyId),
    where('placa', '==', clean)
  );
  const snapPlate = await getDocs(qPlate);
  if (!snapPlate.empty) {
    const d = snapPlate.docs[0];
    return { id: d.id, ...d.data() } as WorkOrder;
  }

  // Try matching by slug
  const qSlug = query(
    collection(db, WORK_ORDERS_COL),
    where('companyId', '==', companyId),
    where('slug', '==', queryText.trim())
  );
  const snapSlug = await getDocs(qSlug);
  if (!snapSlug.empty) {
    const d = snapSlug.docs[0];
    return { id: d.id, ...d.data() } as WorkOrder;
  }

  return null;
}

// ══════════════════════════════════════════════════════════════════════════
// 3. QUOTES PIPELINE
// ══════════════════════════════════════════════════════════════════════════

export async function fetchWorkshopQuotes(companyId: string): Promise<WorkshopQuote[]> {
  if (!companyId) return [];
  const q = query(
    collection(db, QUOTES_COL),
    where('companyId', '==', companyId)
  );
  const snap = await getDocs(q);
  const quotes = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as WorkshopQuote);
  return quotes.sort((a, b) => {
    const da = a.createdAt ? new Date(a.createdAt as any).getTime() : 0;
    const dbTime = b.createdAt ? new Date(b.createdAt as any).getTime() : 0;
    return dbTime - da;
  });
}

export async function createWorkshopQuote(
  companyId: string,
  data: Omit<WorkshopQuote, 'id' | 'companyId' | 'createdAt'>
): Promise<string> {
  const id = `quote_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await setDoc(doc(db, QUOTES_COL, id), {
    ...data,
    companyId,
    status: data.status || 'nueva',
    createdAt: serverTimestamp(),
  });
  return id;
}

export async function updateWorkshopQuoteStatus(id: string, status: QuoteStatus): Promise<void> {
  await updateDoc(doc(db, QUOTES_COL, id), { status });
}

export async function deleteWorkshopQuote(id: string): Promise<void> {
  await deleteDoc(doc(db, QUOTES_COL, id));
}

// ══════════════════════════════════════════════════════════════════════════
// 4. CLIENTS REGISTRY
// ══════════════════════════════════════════════════════════════════════════

export async function fetchWorkshopClients(companyId: string): Promise<WorkshopClient[]> {
  if (!companyId) return [];
  const q = query(collection(db, CLIENTS_COL), where('companyId', '==', companyId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as WorkshopClient);
}

export async function createWorkshopClient(
  companyId: string,
  data: Omit<WorkshopClient, 'id' | 'companyId' | 'createdAt'>
): Promise<string> {
  const id = `cli_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await setDoc(doc(db, CLIENTS_COL, id), {
    ...data,
    companyId,
    createdAt: serverTimestamp(),
  });
  return id;
}

export async function updateWorkshopClient(
  id: string,
  data: Partial<Omit<WorkshopClient, 'id' | 'companyId'>>
): Promise<void> {
  await updateDoc(doc(db, CLIENTS_COL, id), { ...data });
}

export async function deleteWorkshopClient(id: string): Promise<void> {
  await deleteDoc(doc(db, CLIENTS_COL, id));
}

// ══════════════════════════════════════════════════════════════════════════
// 5. VEHICLES FLEET
// ══════════════════════════════════════════════════════════════════════════

export async function fetchWorkshopVehicles(companyId: string): Promise<WorkshopVehicle[]> {
  if (!companyId) return [];
  const q = query(collection(db, VEHICLES_COL), where('companyId', '==', companyId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as WorkshopVehicle);
}

export async function createWorkshopVehicle(
  companyId: string,
  data: Omit<WorkshopVehicle, 'id' | 'companyId' | 'createdAt'>
): Promise<string> {
  const id = `veh_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await setDoc(doc(db, VEHICLES_COL, id), {
    ...data,
    plate: data.plate.trim().toUpperCase(),
    companyId,
    createdAt: serverTimestamp(),
  });
  return id;
}

export async function updateWorkshopVehicle(
  id: string,
  data: Partial<Omit<WorkshopVehicle, 'id' | 'companyId'>>
): Promise<void> {
  await updateDoc(doc(db, VEHICLES_COL, id), {
    ...data,
    ...(data.plate ? { plate: data.plate.trim().toUpperCase() } : {}),
  });
}

export async function deleteWorkshopVehicle(id: string): Promise<void> {
  await deleteDoc(doc(db, VEHICLES_COL, id));
}

// ══════════════════════════════════════════════════════════════════════════
// 6. SHOWROOM PROJECTS
// ══════════════════════════════════════════════════════════════════════════

export async function fetchShowroomProjects(companyId: string): Promise<ShowroomProject[]> {
  if (!companyId) return [];
  const q = query(collection(db, SHOWROOM_COL), where('companyId', '==', companyId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ShowroomProject);
}

export async function fetchShowroomProjectBySlug(
  companyId: string,
  slug: string
): Promise<ShowroomProject | null> {
  if (!companyId || !slug) return null;
  const q = query(
    collection(db, SHOWROOM_COL),
    where('companyId', '==', companyId),
    where('slug', '==', slug)
  );
  const snap = await getDocs(q);
  if (!snap.empty) {
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as ShowroomProject;
  }
  return null;
}

export async function createShowroomProject(
  companyId: string,
  data: Omit<ShowroomProject, 'id' | 'companyId' | 'createdAt'>
): Promise<string> {
  const id = `sr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  await setDoc(doc(db, SHOWROOM_COL, id), {
    ...data,
    companyId,
    createdAt: serverTimestamp(),
  });
  return id;
}

export async function updateShowroomProject(
  id: string,
  data: Partial<Omit<ShowroomProject, 'id' | 'companyId'>>
): Promise<void> {
  await updateDoc(doc(db, SHOWROOM_COL, id), { ...data });
}

export async function deleteShowroomProject(id: string): Promise<void> {
  await deleteDoc(doc(db, SHOWROOM_COL, id));
}

// ══════════════════════════════════════════════════════════════════════════
// 7. WORKSHOP LANDING CMS CONFIG
// ══════════════════════════════════════════════════════════════════════════

export async function fetchWorkshopLandingConfig(companyId: string): Promise<WorkshopLandingConfig | null> {
  if (!companyId) return null;
  const docRef = doc(db, LANDING_CONFIG_COL, companyId);
  const snap = await getDoc(docRef);
  if (snap.exists()) {
    return { id: snap.id, companyId, ...snap.data() } as WorkshopLandingConfig;
  }
  return null;
}

export async function saveWorkshopLandingConfig(
  companyId: string,
  data: Partial<WorkshopLandingConfig>
): Promise<void> {
  const docRef = doc(db, LANDING_CONFIG_COL, companyId);
  await setDoc(
    docRef,
    {
      ...data,
      companyId,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

// ══════════════════════════════════════════════════════════════════════════
// 8. ONE-CLICK DEMO SEEDER
// ══════════════════════════════════════════════════════════════════════════

export async function seedWorkshopDemoData(companyId: string): Promise<void> {
  if (!companyId) return;
  const batch = writeBatch(db);

  // 1. Seed Parts
  const partsSeed: Omit<WorkshopPart, 'id' | 'companyId'>[] = [
    {
      nombre: 'Bomper de Acero Inoxidable 20" Corte Láser & LED',
      sku: 'BOMP-INOX-20-KW',
      precio: 3850000,
      stock: 4,
      min_stock_alert: 2,
      categoria: 'Acero Inoxidable',
      imagen_url: '/images/showroom/detail_bumper_chrome.jpg',
      descripcion: 'Fabricado en lámina de acero inoxidable quirúrgico 304 calibre 10 con corte láser CNC. Acabado pulido a espejo automotriz con bahías LED estancas y platinas reforzadas.',
      material: 'Acero Inox 304 Calibre 10 (Grado Espejo)',
      compatibilidad: ['Kenworth T800', 'Kenworth W900', 'Peterbilt 389', 'Freightliner Cascadia'],
      tiempo_instalacion: '3 a 4 Horas en Patio de Taller',
      garantia: 'Garantía de por vida en soldadura TIG y contra óxido',
      incluye: [
        'Platinas de anclaje reforzadas en acero estructural',
        'Tornillería galvanizada Grado 8 con arandelas de presión',
        'Empaques antivibración de caucho nitrilo de alta densidad',
        'Ranuras listas para luces galoneras LED',
      ],
    },
    {
      nombre: 'Visera Americana Drop Visor Acero Espejo T800',
      sku: 'VIS-AMER-KW-T800',
      precio: 1450000,
      stock: 6,
      min_stock_alert: 3,
      categoria: 'Acero Inoxidable',
      imagen_url: '/images/showroom/detail_visera_cornetas.jpg',
      descripcion: 'Diseño aerodinámico tipo Gangsta Drop Visor fabricado en acero inoxidable 304 calibre 10. Proporciona una mirada agresiva e imponente a la cabina.',
      material: 'Acero Inox 304 Calibre 10 (Grado Espejo)',
      compatibilidad: ['Kenworth T800 Aerocab', 'Kenworth W900', 'Mack Anthem'],
      tiempo_instalacion: '1.5 a 2 Horas en Patio',
      garantia: 'Garantía total contra deformación y corrosión',
      incluye: [
        'Brazos tensores y soportes en acero inoxidable pulido',
        'Tornillería Bristol en acero inoxidable con tuercas de seguridad',
      ],
    },
    {
      nombre: 'Doble Corneta de Tren Neumática Hadley Cromo 24V',
      sku: 'CORN-HADLEY-24V',
      precio: 980000,
      stock: 5,
      min_stock_alert: 2,
      categoria: 'Escapes y Cornetas',
      imagen_url: '/images/showroom/detail_visera_cornetas.jpg',
      descripcion: 'Sistema de cornetas neumáticas dobles estilo tren americano Hadley en latón fundido con triple baño de cromo. Resonancia de 135 decibeles.',
      material: 'Latón Macizo con Triple Cromo Brillante',
      compatibilidad: ['Universal para Tractomulas con Sistema Neumático 24V'],
      tiempo_instalacion: '2 Horas en Patio de Taller',
      garantia: '1 Año de garantía en solenoide y diafragma',
      incluye: ['Válvula solenoide electro-neumática', 'Manguera neumática reforzada de 8mm'],
    },
    {
      nombre: 'Kit Iluminación LED Watermelon Ámbar IP68 (Pack x10)',
      sku: 'LED-WML-AMB-10PK',
      precio: 320000,
      stock: 35,
      min_stock_alert: 10,
      categoria: 'Iluminación',
      imagen_url: '/images/showroom/mack_truck_custom.jpg',
      descripcion: 'Lente de policarbonato estriado tipo sandía con dispersión 360°, protección IP68 sumergible y bisel en acero inox.',
      material: 'Lente Policarbonato & Bisel Inox 304',
      compatibilidad: ['Universal para Cabinas, Bompers y Faldones'],
      tiempo_instalacion: '1 a 2 Horas según cantidad',
      garantia: '1 Año de garantía en diodos LED',
      incluye: ['10 Luces Watermelon completas', 'Empaques de goma estancos'],
    },
    {
      nombre: 'Rines Forjados Alcoa 22.5" Pulidos Espejo',
      sku: 'RIN-ALCOA-225-ESP',
      precio: 2400000,
      stock: 8,
      min_stock_alert: 4,
      categoria: 'Lujos',
      imagen_url: '/images/showroom/detail_rines_spikes.jpg',
      descripcion: 'Rin forjado en aleación de aluminio monobloque Alcoa de 22.5 x 8.25". Pulido espejo en torno diamantado.',
      material: 'Aluminio Forjado Aeroespacial Pulido Espejo',
      compatibilidad: ['Kenworth, Freightliner, Mack, International (10 Huevos)'],
      tiempo_instalacion: '1 Hora en Patio (Montaje)',
      garantia: '5 Años de garantía estructural',
      incluye: ['Válvula de aire en níquel cromado', 'Sellador hidrofóbico'],
    },
    {
      nombre: 'Juego Copas Spikes Cromadas en Punta (33mm)',
      sku: 'ACC-SPIKE-33MM-SET',
      precio: 185000,
      stock: 20,
      min_stock_alert: 5,
      categoria: 'Lujos',
      imagen_url: '/images/showroom/detail_rines_spikes.jpg',
      descripcion: 'Juego completo de 20 copas cubre tuercas estilo bala puntiaguda de 33mm con cromo electrodepositado.',
      material: 'Compuesto Automotriz con Cromo Electrodepositado',
      compatibilidad: ['Tuercas de 33mm estándar para rines 22.5"'],
      tiempo_instalacion: '15 Minutos',
      garantia: 'Garantía contra decoloración',
      incluye: ['20 Copas Spikes de 33mm', 'Herramienta extractora de seguridad'],
    },
  ];

  partsSeed.forEach((part, idx) => {
    const partRef = doc(db, PARTS_COL, `seed_part_${companyId}_${idx}`);
    batch.set(partRef, {
      ...part,
      companyId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  // 2. Seed Work Orders
  const ordersSeed: Omit<WorkOrder, 'id' | 'companyId'>[] = [
    {
      cliente: 'Don Carlos Rodríguez',
      telefono: '573104567890',
      placa: 'WTL-892',
      marca: 'Kenworth',
      linea: 'T800 Aerocab',
      color: 'Azul Medianoche & Cromo',
      descripcion: 'Fabricación de bomper de 20" con corte láser, visera americana espejo y doble corneta.',
      estado: 'Entregado',
      slug: 'Kenworth-T800-Placa-WTL892',
      magic_token: 'tok_kw_wtl892_live',
      before_url: '/images/showroom/kenworth_before.jpg',
      after_url: '/images/showroom/kenworth_after.jpg',
      fecha_ingreso: new Date(Date.now() - 7 * 86400000).toISOString(),
      fecha_estimada: new Date().toISOString(),
      costo_mano_obra: 2500000,
      costo_repuestos: 5940000,
      costo_total: 8440000,
      items: [
        {
          id: 1,
          productId: `seed_part_${companyId}_0`,
          nombre: 'Bomper de Acero Inoxidable 20" Corte Láser & LED',
          sku: 'BOMP-INOX-20-KW',
          cantidad: 1,
          precio_unitario: 3850000,
          subtotal: 3850000,
        },
        {
          id: 2,
          productId: `seed_part_${companyId}_1`,
          nombre: 'Visera Americana Drop Visor Acero Espejo T800',
          sku: 'VIS-AMER-KW-T800',
          cantidad: 1,
          precio_unitario: 1450000,
          subtotal: 1450000,
        },
      ],
    },
    {
      cliente: 'Transportes La Montaña',
      telefono: '573129876543',
      placa: 'SZZ-514',
      marca: 'Mack',
      linea: 'Vision Elite',
      color: 'Rojo Rubí Metalizado',
      descripcion: 'Instalación de bomper tipo americano, visera drop visor y doble corneta Hadley.',
      estado: 'Taller',
      slug: 'Mack-Vision-Placa-SZZ514',
      magic_token: 'tok_mack_szz514_live',
      before_url: '/images/showroom/kenworth_before.jpg',
      after_url: '/images/showroom/mack_truck_custom.jpg',
      fecha_ingreso: new Date(Date.now() - 3 * 86400000).toISOString(),
      fecha_estimada: new Date(Date.now() + 4 * 86400000).toISOString(),
      costo_mano_obra: 1800000,
      costo_repuestos: 1350000,
      costo_total: 3150000,
      items: [
        {
          id: 3,
          productId: `seed_part_${companyId}_2`,
          nombre: 'Doble Corneta de Tren Neumática Hadley Cromo 24V',
          sku: 'CORN-HADLEY-24V',
          cantidad: 1,
          precio_unitario: 980000,
          subtotal: 980000,
        },
      ],
    },
    {
      cliente: 'Logística del Caribe S.A.S',
      telefono: '573157778899',
      placa: 'SKM-302',
      marca: 'International',
      linea: 'Eagle 9400i',
      color: 'Negro Brillante',
      descripcion: 'Ingreso para diagnóstico de pailería, refuerzo estructural y diseño de visera.',
      estado: 'Ingreso',
      slug: null,
      magic_token: null,
      before_url: '/images/showroom/kenworth_before.jpg',
      after_url: '/images/showroom/detail_bumper_chrome.jpg',
      fecha_ingreso: new Date().toISOString(),
      fecha_estimada: new Date(Date.now() + 8 * 86400000).toISOString(),
      costo_mano_obra: 1200000,
      costo_repuestos: 0,
      costo_total: 1200000,
      items: [],
    },
    {
      cliente: 'Agregados del Huila',
      telefono: '573183344556',
      placa: 'UFT-621',
      marca: 'Peterbilt',
      linea: '389 Pride & Class',
      color: 'Verde Esmeralda Metalizado',
      descripcion: 'Aplicación de base y acabado poliuretano de alta resistencia con brillo cerámico.',
      estado: 'Pintura',
      slug: null,
      magic_token: null,
      before_url: '/images/showroom/kenworth_before.jpg',
      after_url: '/images/showroom/peterbilt_truck_custom.jpg',
      fecha_ingreso: new Date(Date.now() - 4 * 86400000).toISOString(),
      fecha_estimada: new Date(Date.now() + 2 * 86400000).toISOString(),
      costo_mano_obra: 3200000,
      costo_repuestos: 9600000,
      costo_total: 12800000,
      items: [],
    },
    {
      cliente: 'Transportes Valle del Sol',
      telefono: '573112233445',
      placa: 'XVZ-409',
      marca: 'Kenworth',
      linea: 'W900 Icon',
      color: 'Plata Espejo & Naranja',
      descripcion: 'Control de calidad final, prueba neumática y alistamiento estético.',
      estado: 'Terminado',
      slug: 'Kenworth-W900-Placa-XVZ409',
      magic_token: 'tok_kw_xvz409_live',
      before_url: '/images/showroom/kenworth_before.jpg',
      after_url: '/images/showroom/detail_visera_cornetas.jpg',
      fecha_ingreso: new Date(Date.now() - 6 * 86400000).toISOString(),
      fecha_estimada: new Date().toISOString(),
      costo_mano_obra: 2900000,
      costo_repuestos: 4830000,
      costo_total: 7730000,
      items: [],
    },
  ];

  ordersSeed.forEach((order, idx) => {
    const orderRef = doc(db, WORK_ORDERS_COL, `seed_wo_${companyId}_${idx}`);
    batch.set(orderRef, {
      ...order,
      companyId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  // 3. Seed Showroom Projects
  const showroomSeed: Omit<ShowroomProject, 'id' | 'companyId'>[] = [
    {
      clientName: 'Don Carlos Rodríguez',
      phone: '573104567890',
      plate: 'WTL-892',
      brand: 'Kenworth',
      line: 'T800 Aerocab',
      model: '2024',
      color: 'Azul Medianoche & Cromo',
      description: 'Transformación de alto nivel: Bomper de acero inox de 20 pulgadas con cortes láser y luces LED, visera americana de acero espejo, doble corneta Hadley e iluminación perimetral ámbar.',
      status: 'Entregado',
      slug: 'Kenworth-T800-Placa-WTL892',
      magicToken: 'tok_kw_wtl892_live',
      before_url: '/images/showroom/kenworth_before.jpg',
      after_url: '/images/showroom/kenworth_after.jpg',
      views: 142,
      specs: [
        { icon: '⏱️', label: 'Tiempo en Taller', value: '8 Días Hábiles' },
        { icon: '🛡️', label: 'Garantía de Obra', value: 'De por vida en soldadura TIG' },
        { icon: '💎', label: 'Material Principal', value: 'Inox 304 Grado Espejo' },
        { icon: '⚡', label: 'Nivel Modificación', value: 'Stage 3 (Full Custom)' },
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
  ];

  showroomSeed.forEach((sr, idx) => {
    const srRef = doc(db, SHOWROOM_COL, `seed_sr_${companyId}_${idx}`);
    batch.set(srRef, {
      ...sr,
      companyId,
      createdAt: serverTimestamp(),
    });
  });

  // 4. Seed Vehicles
  const vehiclesSeed: Omit<WorkshopVehicle, 'id' | 'companyId'>[] = [
    {
      client_name: 'Don Carlos Rodríguez',
      client_phone: '573104567890',
      plate: 'WTL-892',
      city: 'Bogotá D.C.',
      brand: 'Kenworth',
      line: 'T800 Aerocab',
      model: '2024',
      vehicle_type: 'Tractomula',
      color: 'Azul Medianoche Metalizado',
      engine: 'Cummins ISX 450 HP',
      transmission: 'Eaton Fuller 18 Vel',
      traction: '6x4 Doble Troque',
      accessories: ['Bomper 20" Inox 304', 'Visera Gangsta Espejo', 'Cornetas Hadley 24V'],
      image_url: '/images/showroom/kenworth_after.jpg',
      notes: 'Proyecto insignia del taller.',
    },
    {
      client_name: 'Transportes La Montaña',
      client_phone: '573129876543',
      plate: 'SZZ-514',
      city: 'Medellín',
      brand: 'Mack',
      line: 'Vision Elite',
      model: '2022',
      vehicle_type: 'Tractomula',
      color: 'Rojo Rubí Metalizado',
      engine: 'Mack MP8 505 HP',
      transmission: 'mDRIVE HD 12 Vel',
      traction: '6x4 Doble Troque',
      accessories: ['Bomper americano', 'Visera drop visor', 'Cornetas Hadley'],
      image_url: '/images/showroom/mack_truck_custom.jpg',
      notes: 'Ingreso para adecuación de accesorios.',
    },
  ];

  vehiclesSeed.forEach((veh, idx) => {
    const vehRef = doc(db, VEHICLES_COL, `seed_veh_${companyId}_${idx}`);
    batch.set(vehRef, {
      ...veh,
      companyId,
      createdAt: serverTimestamp(),
    });
  });

  // 5. Seed Clients
  const clientsSeed: Omit<WorkshopClient, 'id' | 'companyId'>[] = [
    {
      name: 'Don Carlos Rodríguez',
      phone: '573104567890',
      whatsapp: '573104567890',
      city: 'Medellín',
      company: 'Transportes El Cóndor',
      notes: 'Cliente frecuente. Dueño de tractomulas Kenworth.',
    },
    {
      name: 'Transportes La Montaña',
      phone: '573129876543',
      whatsapp: '573129876543',
      city: 'Bogotá',
      company: 'Transportes La Montaña S.A.S.',
      notes: 'Flota de carga pesada.',
    },
  ];

  clientsSeed.forEach((cli, idx) => {
    const cliRef = doc(db, CLIENTS_COL, `seed_cli_${companyId}_${idx}`);
    batch.set(cliRef, {
      ...cli,
      companyId,
      createdAt: serverTimestamp(),
    });
  });

  // 6. Seed Landing Config
  const landingRef = doc(db, LANDING_CONFIG_COL, companyId);
  batch.set(
    landingRef,
    {
      ...DEFAULT_WORKSHOP_LANDING_CONFIG,
      companyId,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  await batch.commit();
}
