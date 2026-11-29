import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  serverTimestamp,
  type QueryConstraint,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Role } from '@/types/auth';

export interface BaseTenantEntity {
  id?: string;
  companyId: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

/**
 * Fetch documents from any root-level collection enforcing tenant isolation (ADR 002).
 */
export async function fetchTenantCollection<T extends BaseTenantEntity>(
  collectionName: string,
  userRole: Role,
  companyId: string | null,
  additionalConstraints: QueryConstraint[] = []
): Promise<T[]> {
  try {
    const colRef = collection(db, collectionName);

    // Superadmin bypasses companyId filter; standard users/admins must filter
    const constraints: QueryConstraint[] = [];
    if (userRole !== 'superadmin') {
      if (!companyId) return [];
      constraints.push(where('companyId', '==', companyId));
    }

    constraints.push(...additionalConstraints);
    const q = query(colRef, ...constraints);
    const snapshot = await getDocs(q);

    return snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as T[];
  } catch (err) {
    console.warn(`Firestore fetchTenantCollection [${collectionName}] fallback:`, err);
    return [];
  }
}

/**
 * Create a new document automatically stamped with the tenant's companyId.
 */
export async function createTenantDoc<T extends Omit<BaseTenantEntity, 'id' | 'companyId'>>(
  collectionName: string,
  companyId: string,
  data: T
): Promise<string> {
  const newId = `${collectionName.slice(0, 4)}_${Date.now()}`;
  const docRef = doc(db, collectionName, newId);

  await setDoc(docRef, {
    ...data,
    companyId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return newId;
}

/**
 * Delete a document from a tenant collection.
 */
export async function deleteTenantDoc(
  collectionName: string,
  docId: string
): Promise<void> {
  const docRef = doc(db, collectionName, docId);
  await deleteDoc(docRef);
}

/**
 * Update an existing document in a tenant collection.
 */
export async function updateTenantDoc<T extends Partial<BaseTenantEntity>>(
  collectionName: string,
  docId: string,
  data: T
): Promise<void> {
  const { updateDoc, serverTimestamp: st } = await import('firebase/firestore');
  const docRef = doc(db, collectionName, docId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: st(),
  });
}
