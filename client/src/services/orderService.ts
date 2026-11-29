/**
 * Order Service — Tenant-scoped CRUD for bar/café orders.
 * ADR 002: All queries filtered by companyId.
 */
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Order, OrderStatus, OrderItem } from '@/types/bar';

const ORDERS_COL = 'orders';

export async function fetchOrders(companyId: string): Promise<Order[]> {
  if (!companyId) return [];
  const q = query(
    collection(db, ORDERS_COL),
    where('companyId', '==', companyId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order);
}

export async function fetchActiveOrders(companyId: string): Promise<Order[]> {
  if (!companyId) return [];
  const q = query(
    collection(db, ORDERS_COL),
    where('companyId', '==', companyId),
    where('status', 'in', ['pendiente', 'en_preparacion', 'listo', 'entregado'])
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order);
}

export async function createOrder(
  companyId: string,
  data: Omit<Order, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `ord_${Date.now()}`;
  await setDoc(doc(db, ORDERS_COL, id), {
    ...data,
    companyId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

/**
 * Public table order creation (unauthenticated customers via QR code).
 * Strictly scopes the new order to the target companyId (ADR 002 & ADR 011).
 */
export async function createPublicOrder(
  companyId: string,
  data: {
    tableNumber: number | string;
    items: OrderItem[];
    total: number;
    notes?: string;
    customerName?: string;
    customerPhone?: string;
    paymentMethod?: string;
  }
): Promise<string> {
  const id = `ord_qr_${Date.now()}`;
  const tableStr = String(data.tableNumber || '1');
  
  await setDoc(doc(db, ORDERS_COL, id), {
    companyId,
    tableId: `table_${tableStr}`,
    tableName: `Mesa #${tableStr}`,
    status: 'pendiente' as OrderStatus,
    items: data.items,
    total: data.total,
    notes: data.notes || '',
    customerName: data.customerName || 'Cliente QR',
    customerPhone: data.customerPhone || '',
    paymentMethod: data.paymentMethod || 'efectivo',
    origin: 'qr_mesa',
    createdByUid: 'public_qr',
    createdByName: data.customerName ? `${data.customerName} (QR Mesa #${tableStr})` : `Mesa #${tableStr}`,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
  extraData?: Partial<Order>
): Promise<void> {
  const paidAt = status === 'pagado' ? serverTimestamp() : null;
  await updateDoc(doc(db, ORDERS_COL, id), {
    status,
    paidAt,
    ...extraData,
    updatedAt: serverTimestamp(),
  });
}

export async function updateOrder(id: string, data: Partial<Order>): Promise<void> {
  await updateDoc(doc(db, ORDERS_COL, id), { ...data, updatedAt: serverTimestamp() });
}
