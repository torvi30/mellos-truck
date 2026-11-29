/**
 * Table Service — Tenant-scoped CRUD for physical tables.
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
  deleteDoc,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Table, TableStatus } from '@/types/bar';

const TABLES_COL = 'tables';

export async function fetchTables(companyId: string): Promise<Table[]> {
  if (!companyId) return [];
  const q = query(
    collection(db, TABLES_COL),
    where('companyId', '==', companyId),
    orderBy('number', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Table);
}

export async function createTable(
  companyId: string,
  data: Omit<Table, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `tbl_${Date.now()}`;
  await setDoc(doc(db, TABLES_COL, id), {
    ...data,
    companyId,
    status: 'libre' as TableStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function updateTable(id: string, data: Partial<Table>): Promise<void> {
  await updateDoc(doc(db, TABLES_COL, id), { ...data, updatedAt: serverTimestamp() });
}

export async function updateTableStatus(
  id: string,
  status: TableStatus,
  currentOrderId?: string | null
): Promise<void> {
  await updateDoc(doc(db, TABLES_COL, id), {
    status,
    currentOrderId: currentOrderId ?? null,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteTable(id: string): Promise<void> {
  await deleteDoc(doc(db, TABLES_COL, id));
}
