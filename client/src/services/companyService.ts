import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Company, CreateCompanyInput } from '@/types/company';
import { DEFAULT_PAYMENT_METHODS } from '@/types/company';

const COMPANIES_COLLECTION = 'companies';

// In-memory fallback dataset for seamless local testing if Firestore is empty or demo credentials
let demoCompanies: Company[] = [
  {
    id: 'comp_1',
    name: 'Café & Bar El Refugio',
    vertical: 'bar-cafe',
    slug: 'el-refugio',
    companyTag: 'el-refugio',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'comp_2',
    name: 'Cervecería & Pub La Barra',
    vertical: 'bar',
    slug: 'la-barra',
    companyTag: 'la-barra',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'comp_3',
    name: 'Bistró & Café Central',
    vertical: 'cafe',
    slug: 'cafe-central',
    companyTag: 'cafe-central',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];

/**
 * Fetch all companies (Superadmin only)
 */
export async function fetchCompanies(): Promise<Company[]> {
  try {
    const colRef = collection(db, COMPANIES_COLLECTION);
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) {
      return demoCompanies;
    }
    return snapshot.docs.map((docSnap) => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        name: data.name,
        vertical: data.vertical,
        logoUrl: data.logoUrl || null,
        slug: data.slug || data.companyTag || '',
        companyTag: data.companyTag || data.slug || '',
        website: data.website || '',
        paymentMethods: data.paymentMethods || DEFAULT_PAYMENT_METHODS,
        isActive: data.isActive ?? true,
        createdAt: data.createdAt,
      } as Company;
    });
  } catch (err) {
    console.warn('Firestore fetchCompanies failed or unconfigured, returning demo data:', err);
    return demoCompanies;
  }
}

/**
 * Create a new Company (Superadmin only)
 */
export async function createCompany(input: CreateCompanyInput): Promise<Company> {
  const newId = 'comp_' + Date.now();
  const newCompany: Company = {
    id: newId,
    name: input.name,
    vertical: input.vertical,
    isActive: true,
    createdAt: new Date().toISOString(),
  };

  try {
    const docRef = doc(db, COMPANIES_COLLECTION, newId);
    await setDoc(docRef, {
      ...newCompany,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore createCompany fallback:', err);
  }

  demoCompanies = [newCompany, ...demoCompanies];
  return newCompany;
}

/**
 * Toggle Company active status (Superadmin only)
 */
export async function toggleCompanyStatus(companyId: string, currentStatus: boolean): Promise<void> {
  try {
    const docRef = doc(db, COMPANIES_COLLECTION, companyId);
    await updateDoc(docRef, {
      isActive: !currentStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore toggleCompanyStatus fallback:', err);
  }

  demoCompanies = demoCompanies.map((c) =>
    c.id === companyId ? { ...c, isActive: !currentStatus } : c
  );
}

/**
 * Fetch single company by ID (ADR 002)
 */
export async function fetchCompanyById(companyId: string): Promise<Company | null> {
  try {
    const docRef = doc(db, COMPANIES_COLLECTION, companyId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data();
      const resolvedName = data.name || data.tradeName || data.businessName || 'Establecimiento';
      return {
        id: snap.id,
        name: resolvedName,
        vertical: data.vertical || 'bar-cafe',
        logoUrl: data.logoUrl || null,
        slug: data.slug || data.companyTag || '',
        companyTag: data.companyTag || data.slug || '',
        website: data.website || '',
        paymentMethods: data.paymentMethods || DEFAULT_PAYMENT_METHODS,
        isActive: data.isActive ?? true,
        createdAt: data.createdAt,
      };
    }
  } catch (err) {
    console.warn('Firestore fetchCompanyById fallback:', err);
  }
  return demoCompanies.find((c) => c.id === companyId) || null;
}

/**
 * Fetch company by ID OR custom slug/tag (ADR 012)
 * Allows clean human-friendly URLs such as /la-estacion/landing and /menu/la-estacion
 */
export async function fetchCompanyBySlugOrId(identifier: string): Promise<Company | null> {
  if (!identifier) return null;

  const normalized = identifier.trim().toLowerCase();

  // 1. First, search by custom slug or companyTag (primary for storefront URLs like /wepa/landing)
  try {
    const colRef = collection(db, COMPANIES_COLLECTION);
    const qSlug = query(colRef, where('slug', '==', normalized), limit(1));
    const snapSlug = await getDocs(qSlug);
    if (!snapSlug.empty) {
      const docSnap = snapSlug.docs[0];
      const data = docSnap.data();
      const resolvedName = data.name || data.tradeName || data.businessName || 'Establecimiento';
      return {
        id: docSnap.id,
        name: resolvedName,
        vertical: data.vertical || 'bar-cafe',
        logoUrl: data.logoUrl || null,
        slug: data.slug || data.companyTag || '',
        companyTag: data.companyTag || data.slug || '',
        website: data.website || '',
        paymentMethods: data.paymentMethods || DEFAULT_PAYMENT_METHODS,
        isActive: data.isActive ?? true,
        createdAt: data.createdAt,
      };
    }

    const qTag = query(colRef, where('companyTag', '==', normalized), limit(1));
    const snapTag = await getDocs(qTag);
    if (!snapTag.empty) {
      const docSnap = snapTag.docs[0];
      const data = docSnap.data();
      const resolvedName = data.name || data.tradeName || data.businessName || 'Establecimiento';
      return {
        id: docSnap.id,
        name: resolvedName,
        vertical: data.vertical || 'bar-cafe',
        logoUrl: data.logoUrl || null,
        slug: data.slug || data.companyTag || '',
        companyTag: data.companyTag || data.slug || '',
        website: data.website || '',
        paymentMethods: data.paymentMethods || DEFAULT_PAYMENT_METHODS,
        isActive: data.isActive ?? true,
        createdAt: data.createdAt,
      };
    }
  } catch (err) {
    console.warn('Firestore fetchCompanyBySlugOrId query error:', err);
  }

  // 2. Secondary fallback: direct document ID lookup (e.g. /menu/comp_1795468999136)
  try {
    const byId = await fetchCompanyById(identifier);
    if (byId) return byId;
  } catch {
    // Continue to demo dataset fallback
  }

  // 3. Fallback to demo dataset
  return (
    demoCompanies.find(
      (c) =>
        c.id === identifier ||
        c.companyTag?.toLowerCase() === normalized ||
        c.slug?.toLowerCase() === normalized
    ) || null
  );
}

/**
 * Update Company details (Tenant Admin or Superadmin)
 */
export async function updateCompanyProfile(
  companyId: string,
  updates: Partial<Company>
): Promise<void> {
  try {
    const docRef = doc(db, COMPANIES_COLLECTION, companyId);
    await setDoc(
      docRef,
      {
        ...updates,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Firestore updateCompanyProfile fallback:', err);
  }

  demoCompanies = demoCompanies.map((c) =>
    c.id === companyId ? { ...c, ...updates } : c
  );
}
