/**
 * Inventory Service — Tenant-scoped CRUD for stock/inventory items.
 * ADR 002 & ADR 010: Tenant-scoped queries with Cloudinary media integration and sanitized payloads.
 */
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { DEFAULT_PRODUCT_IMAGE } from '@/services/cloudinaryService';
import type { InventoryItem } from '@/types/bar';

const INVENTORY_COL = 'inventory_items';

/**
 * Strips undefined keys from an object to satisfy Firestore's strict data restrictions.
 */
function sanitizePayload<T extends Record<string, unknown>>(data: T): Partial<T> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      result[key] = value;
    }
  }
  return result as Partial<T>;
}

export async function fetchInventory(
  companyId: string | null,
  userRole: string = 'user'
): Promise<InventoryItem[]> {
  try {
    const colRef = collection(db, INVENTORY_COL);
    let q;

    if (userRole === 'superadmin') {
      q = query(colRef, orderBy('name', 'asc'));
    } else {
      if (!companyId) return [];
      q = query(colRef, where('companyId', '==', companyId), orderBy('name', 'asc'));
    }

    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as InventoryItem);
  } catch (err) {
    console.warn('fetchInventory composite query fallback, attempting base query:', err);
    try {
      const colRef = collection(db, INVENTORY_COL);
      const q =
        userRole === 'superadmin' || !companyId
          ? colRef
          : query(colRef, where('companyId', '==', companyId));
      const snap = await getDocs(q);
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as InventoryItem);
      return items.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } catch (fallbackErr) {
      console.error('fetchInventory failed completely:', fallbackErr);
      return [];
    }
  }
}

export async function createInventoryItem(
  companyId: string,
  data: Omit<InventoryItem, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `inv_${Date.now()}`;
  const sanitized = sanitizePayload({
    ...data,
    imageUrl: data.imageUrl || DEFAULT_PRODUCT_IMAGE,
    companyId: companyId || 'comp_global',
  });

  await setDoc(doc(db, INVENTORY_COL, id), {
    ...sanitized,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function updateInventoryItem(
  id: string,
  data: Partial<InventoryItem>
): Promise<void> {
  const sanitized = sanitizePayload(data);
  await updateDoc(doc(db, INVENTORY_COL, id), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteInventoryItem(id: string): Promise<void> {
  await deleteDoc(doc(db, INVENTORY_COL, id));
}
