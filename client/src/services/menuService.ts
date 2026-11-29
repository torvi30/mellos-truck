/**
 * Menu Service — Tenant-scoped CRUD for menu categories and items.
 * ADR 002 & ADR 010: Tenant-scoped queries with sanitized payloads and index fallbacks.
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
import type { MenuCategory, MenuItem } from '@/types/bar';

const CATEGORIES_COL = 'menu_categories';
const ITEMS_COL = 'menu_items';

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

// ─── Categories ───────────────────────────────────────────────────────────────

export async function fetchMenuCategories(
  companyId: string | null,
  userRole: string = 'user'
): Promise<MenuCategory[]> {
  const colRef = collection(db, CATEGORIES_COL);

  try {
    let q;
    if (userRole === 'superadmin' && !companyId) {
      q = query(colRef, orderBy('sortOrder', 'asc'));
    } else {
      if (!companyId) return [];
      q = query(colRef, where('companyId', '==', companyId), orderBy('sortOrder', 'asc'));
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MenuCategory);
  } catch (err) {
    console.warn('fetchMenuCategories composite query fallback, attempting base query:', err);
    try {
      const q =
        userRole === 'superadmin' && !companyId
          ? colRef
          : query(colRef, where('companyId', '==', companyId || 'comp_global'));
      const snap = await getDocs(q);
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MenuCategory);
      return items.sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
    } catch (fallbackErr) {
      console.error('fetchMenuCategories failed completely:', fallbackErr);
      return [];
    }
  }
}

export async function createMenuCategory(
  companyId: string,
  data: Omit<MenuCategory, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `cat_${Date.now()}`;
  const sanitized = sanitizePayload({
    ...data,
    description: data.description || '',
    sortOrder: Number(data.sortOrder) || 0,
    isActive: data.isActive ?? true,
    companyId: companyId || 'comp_global',
  });

  await setDoc(doc(db, CATEGORIES_COL, id), {
    ...sanitized,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function updateMenuCategory(
  id: string,
  data: Partial<MenuCategory>
): Promise<void> {
  const sanitized = sanitizePayload(data);
  await updateDoc(doc(db, CATEGORIES_COL, id), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteMenuCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, CATEGORIES_COL, id));
}

// ─── Items ────────────────────────────────────────────────────────────────────

export async function fetchMenuItems(
  companyId: string | null,
  userRole: string = 'user'
): Promise<MenuItem[]> {
  const colRef = collection(db, ITEMS_COL);

  try {
    let q;
    if (userRole === 'superadmin' && !companyId) {
      q = query(colRef, orderBy('categoryId', 'asc'));
    } else {
      if (!companyId) return [];
      q = query(colRef, where('companyId', '==', companyId), orderBy('categoryId', 'asc'));
    }
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MenuItem);
  } catch (err) {
    console.warn('fetchMenuItems composite query fallback, attempting base query:', err);
    try {
      const q =
        userRole === 'superadmin' && !companyId
          ? colRef
          : query(colRef, where('companyId', '==', companyId || 'comp_global'));
      const snap = await getDocs(q);
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MenuItem);
      return items.sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
    } catch (fallbackErr) {
      console.error('fetchMenuItems failed completely:', fallbackErr);
      return [];
    }
  }
}

export async function fetchMenuItemsByCategory(
  companyId: string,
  categoryId: string
): Promise<MenuItem[]> {
  if (!companyId) return [];
  const q = query(
    collection(db, ITEMS_COL),
    where('companyId', '==', companyId),
    where('categoryId', '==', categoryId)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as MenuItem);
}

export async function createMenuItem(
  companyId: string,
  data: Omit<MenuItem, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `item_${Date.now()}`;
  const sanitized = sanitizePayload({
    ...data,
    companyId: companyId || 'comp_global',
    price: Number(data.price) || 0,
    sortOrder: Number(data.sortOrder) || 0,
    isAvailable: data.isAvailable ?? true,
  });

  await setDoc(doc(db, ITEMS_COL, id), {
    ...sanitized,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function updateMenuItem(id: string, data: Partial<MenuItem>): Promise<void> {
  const sanitized = sanitizePayload(data);
  await updateDoc(doc(db, ITEMS_COL, id), {
    ...sanitized,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteMenuItem(id: string): Promise<void> {
  await deleteDoc(doc(db, ITEMS_COL, id));
}

// ─── Public (no auth) ─────────────────────────────────────────────────────────

export async function fetchPublicMenu(companyId: string): Promise<{
  categories: MenuCategory[];
  items: MenuItem[];
}> {
  const [categories, items] = await Promise.all([
    fetchMenuCategories(companyId),
    fetchMenuItems(companyId),
  ]);
  return { categories, items };
}
