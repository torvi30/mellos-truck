/**
 * Reservation Service — Tenant-scoped CRUD for table reservations.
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
import type { Reservation, ReservationStatus } from '@/types/bar';

const RESERVATIONS_COL = 'reservations';

export async function fetchReservations(companyId: string): Promise<Reservation[]> {
  if (!companyId) return [];
  const q = query(
    collection(db, RESERVATIONS_COL),
    where('companyId', '==', companyId),
    orderBy('date', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Reservation);
}

export async function createReservation(
  companyId: string,
  data: Omit<Reservation, 'id' | 'companyId' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const id = `res_${Date.now()}`;
  await setDoc(doc(db, RESERVATIONS_COL, id), {
    ...data,
    companyId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

export async function updateReservationStatus(
  id: string,
  status: ReservationStatus
): Promise<void> {
  await updateDoc(doc(db, RESERVATIONS_COL, id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function updateReservation(
  id: string,
  data: Partial<Reservation>
): Promise<void> {
  await updateDoc(doc(db, RESERVATIONS_COL, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteReservation(id: string): Promise<void> {
  await deleteDoc(doc(db, RESERVATIONS_COL, id));
}
