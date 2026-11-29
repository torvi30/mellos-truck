import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, updateProfile as updateFbProfile, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import {
  fetchUserProfile,
  fetchUserProfileByEmail,
  loginWithEmail as serviceLoginEmail,
  registerWithEmail as serviceRegisterEmail,
  loginWithGoogle as serviceLoginGoogle,
  resetPassword as serviceResetPassword,
  logoutUser,
  upsertUserProfile,
} from '@/services/authService';
import { isPlatformSuperadminEmail } from '@/lib/constants';
import type { AuthContextType, UserProfile } from '@/types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Clear legacy demo credentials on app startup if any exist
  useEffect(() => {
    localStorage.removeItem('saas_demo_user');
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          let profile = await fetchUserProfile(fbUser.uid);

          // Check if employee was pre-provisioned by email by a tenant admin
          if (!profile && fbUser.email) {
            const preProvisioned = await fetchUserProfileByEmail(fbUser.email);
            if (preProvisioned) {
              profile = {
                ...preProvisioned,
                uid: fbUser.uid,
                displayName: fbUser.displayName || preProvisioned.displayName,
                avatarUrl: fbUser.photoURL || preProvisioned.avatarUrl || null,
              };
              try {
                await upsertUserProfile(profile);
              } catch (e) {
                console.warn('Could not rebind pre-provisioned profile:', e);
              }
            }
          }

          // Platform superadmins: Victor Tamayo & Daniel Buitrago (danielb.alzate1@gmail.com)
          const isSuperadminOwner = isPlatformSuperadminEmail(fbUser.email);

          if (isSuperadminOwner) {
            const savedSuperadminCompany =
              localStorage.getItem('saas_superadmin_active_company') || null;
            profile = {
              uid: fbUser.uid,
              email: fbUser.email || '',
              displayName:
                fbUser.displayName ||
                profile?.displayName ||
                fbUser.email?.split('@')[0] ||
                'Superadmin',
              avatarUrl: fbUser.photoURL || profile?.avatarUrl || null,
              role: 'superadmin',
              companyId: savedSuperadminCompany,
            };
            upsertUserProfile({ ...profile, companyId: null }).catch((e) => {
              console.warn('Could not persist superadmin to Firestore:', e);
            });
          }

          if (profile) {
            // Strictly enforce: ONLY victor is superadmin. Any other account is role 'admin'.
            if (!isSuperadminOwner && profile.role === 'superadmin') {
              profile.role = 'admin';
              upsertUserProfile(profile).catch((err) =>
                console.warn('Could not demote non-owner to admin:', err)
              );
            }

            // Update profile with photoURL if not already set
            if (fbUser.photoURL && !profile.avatarUrl) {
              profile.avatarUrl = fbUser.photoURL;
              upsertUserProfile(profile).catch((err) =>
                console.warn('Could not sync avatarUrl to profile:', err)
              );
            }
            setUser(profile);
          } else {
            // New user registration / first sign-in: create Cloud Firestore profile document.
            // ALL other users are strictly role 'admin' with unassigned company (companyId: null).
            const newProfile: UserProfile = {
              uid: fbUser.uid,
              email: fbUser.email || '',
              displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
              avatarUrl: fbUser.photoURL || null,
              role: isSuperadminOwner ? 'superadmin' : 'admin',
              companyId: null, // STRICT: Unassigned by default!
            };

            try {
              await upsertUserProfile(newProfile);
            } catch (err) {
              console.error('Could not persist new user profile to Firestore:', err);
            }
            setUser(newProfile);
          }
        } catch (err) {
          console.error('Error fetching user profile from Firestore:', err);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await serviceLoginEmail(email, pass);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to sign in with email';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const registerWithEmail = async (email: string, pass: string, displayName: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await serviceRegisterEmail(email, pass, displayName);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to register account';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await serviceLoginGoogle();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Google sign-in failed';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await serviceResetPassword(email);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to send password reset email';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await logoutUser();
    } catch (err) {
      console.warn('Firebase logout error:', err);
    } finally {
      setUser(null);
      setFirebaseUser(null);
      localStorage.removeItem('saas_demo_user');
      localStorage.removeItem('saas_superadmin_active_company');
      setIsLoading(false);
    }
  };

  const updateDisplayName = async (name: string) => {
    if (!user) return;
    const updatedUser: UserProfile = { ...user, displayName: name };
    setUser(updatedUser);

    if (auth.currentUser) {
      try {
        await updateFbProfile(auth.currentUser, { displayName: name });
      } catch (err) {
        console.warn('Could not update Firebase Auth user profile:', err);
      }
    }

    try {
      await upsertUserProfile(updatedUser);
    } catch (err) {
      console.warn('Firestore updateDisplayName error:', err);
    }
  };

  const updateAvatarUrl = async (url: string) => {
    if (!user) return;
    const updatedUser: UserProfile = { ...user, avatarUrl: url };
    setUser(updatedUser);

    if (auth.currentUser) {
      try {
        await updateFbProfile(auth.currentUser, { photoURL: url });
      } catch (err) {
        console.warn('Could not update Firebase Auth photoURL:', err);
      }
    }

    try {
      await upsertUserProfile(updatedUser);
    } catch (err) {
      console.warn('Firestore updateAvatarUrl error:', err);
    }
  };

  const switchSuperadminCompany = (targetCompanyId: string | null) => {
    if (user?.role !== 'superadmin') return;
    if (targetCompanyId) {
      localStorage.setItem('saas_superadmin_active_company', targetCompanyId);
    } else {
      localStorage.removeItem('saas_superadmin_active_company');
    }
    setUser((prev) => (prev ? { ...prev, companyId: targetCompanyId } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isLoading,
        error,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        resetPassword,
        logout,
        updateDisplayName,
        updateAvatarUrl,
        switchSuperadminCompany,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
