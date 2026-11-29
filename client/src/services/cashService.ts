/**
 * Cash Register Service — Tenant-scoped POS session management.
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
  limit,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { CashSession } from '@/types/bar';

const CASH_COL = 'cash_sessions';

export async function fetchCashSessions(companyId: string): Promise<CashSession[]> {
  if (!companyId) return [];
  const q = query(
    collection(db, CASH_COL),
    where('companyId', '==', companyId),
    orderBy('createdAt', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as CashSession);
}

export async function fetchOpenCashSession(companyId: string): Promise<CashSession | null> {
  if (!companyId) return null;
  const q = query(
    collection(db, CASH_COL),
    where('companyId', '==', companyId),
    where('status', '==', 'abierta'),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as CashSession;
}

export async function openCashSession(
  companyId: string,
  data: {
    openedByUid: string;
    openedByName: string;
    openingBalance: number;
    notes?: string;
  }
): Promise<string> {
  const id = `cash_${Date.now()}`;
  await setDoc(doc(db, CASH_COL, id), {
    ...data,
    companyId,
    status: 'abierta',
    totalSales: 0,
    totalOrders: 0,
    closedByUid: null,
    closingBalance: null,
    openedAt: serverTimestamp(),
    closedAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function closeCashSession(
  id: string,
  data: {
    closedByUid: string;
    closingBalance: number;
    totalSales: number;
    totalOrders: number;
    notes?: string;
  }
): Promise<void> {
  await updateDoc(doc(db, CASH_COL, id), {
    ...data,
    status: 'cerrada',
    closedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
