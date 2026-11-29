import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';
import type { UserProfile } from '@/types/auth';

/**
 * Fetch UserProfile document from /users/{uid}
 */
export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const docRef = doc(db, 'users', uid);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data();
  return {
    uid: snapshot.id,
    email: data.email,
    displayName: data.displayName || null,
    avatarUrl: data.avatarUrl || null,
    role: data.role,
    companyId: data.companyId || null,
    createdAt: data.createdAt,
  };
}

/**
 * Lookup UserProfile by email (useful when an employee was pre-created
 * by an admin before they sign in for the first time).
 */
export async function fetchUserProfileByEmail(email: string): Promise<UserProfile | null> {
  try {
    const colRef = collection(db, 'users');
    const q = query(colRef, where('email', '==', email));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const docSnap = snap.docs[0];
      const data = docSnap.data();
      return {
        uid: docSnap.id,
        email: data.email,
        displayName: data.displayName || null,
        avatarUrl: data.avatarUrl || null,
        role: data.role,
        companyId: data.companyId || null,
        createdAt: data.createdAt,
      };
    }
  } catch (err) {
    console.warn('fetchUserProfileByEmail error:', err);
  }
  return null;
}

/**
 * Creates or updates user profile in /users/{uid}
 */
export async function upsertUserProfile(profile: Partial<UserProfile> & { uid: string; email: string }): Promise<void> {
  const docRef = doc(db, 'users', profile.uid);
  await setDoc(
    docRef,
    {
      ...profile,
      updatedAt: serverTimestamp(),
      ...(profile.createdAt ? {} : { createdAt: serverTimestamp() }),
    },
    { merge: true }
  );
}

/**
 * Sign in with Email and Password
 */
export async function loginWithEmail(email: string, pass: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, pass);
  return credential.user;
}

/**
 * Register account with Email, Password and Display Name
 */
export async function registerWithEmail(email: string, pass: string, displayName: string): Promise<User> {
  const credential = await createUserWithEmailAndPassword(auth, email, pass);
  if (displayName) {
    try {
      await updateProfile(credential.user, { displayName });
    } catch (err) {
      console.warn('Could not update Firebase user displayName:', err);
    }
  }
  return credential.user;
}

/**
 * Sign in with Google Popup
 */
export async function loginWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

/**
 * Send password reset email
 */
export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Sign out current session
 */
export async function logoutUser(): Promise<void> {
  await signOut(auth);
}
