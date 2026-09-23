import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase.js";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(() => {
    return localStorage.getItem("mello_user_role") || "admin";
  });

  const switchRole = (newRole) => {
    const validRole = newRole === "workshop" ? "workshop" : "admin";
    setRole(validRole);
    localStorage.setItem("mello_user_role", validRole);
  };

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    try {
      const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
        if (currentUser) {
          if (db) {
            try {
              const userDocRef = doc(db, "users", currentUser.uid);
              const userSnap = await getDoc(userDocRef);
              if (userSnap.exists() && userSnap.data()?.role) {
                const assignedRole = userSnap.data().role;
                setRole(assignedRole);
                localStorage.setItem("mello_user_role", assignedRole);
              }
            } catch (err) {
              console.warn("Could not retrieve user role from Firestore:", err.message);
            }
          }
        }
        setUser(currentUser);
        setLoading(false);
      });
      return () => unsubscribe();
    } catch (err) {
      console.warn("Firebase Auth not available in this environment:", err.message);
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    if (!auth) {
      // Local development fallback without active Firebase instance
      if (email === "admin@mellostrucks.com" && password === "123456789") {
        const mockUser = {
          uid: "dev-mock-admin-uid",
          email,
          displayName: "Administrador Mellos Truck",
        };
        setUser(mockUser);
        return mockUser;
      }
      throw new Error("Credenciales inválidas en modo local.");
    }

    try {
      const credentials = await signInWithEmailAndPassword(auth, email, password);
      setUser(credentials.user);
      return credentials.user;
    } catch (firebaseErr) {
      // Auto-provision demo admin if first time access
      if (
        (firebaseErr.code === "auth/user-not-found" || firebaseErr.code === "auth/invalid-credential") &&
        email === "admin@mellostrucks.com"
      ) {
        try {
          const created = await createUserWithEmailAndPassword(auth, email, password);
          setUser(created.user);
          return created.user;
        } catch (createErr) {
          if (createErr.code === "auth/operation-not-allowed") {
            throw new Error("Debes habilitar el proveedor 'Correo y contraseña' en Firebase Console > Authentication.");
          }
          if (createErr.code === "auth/email-already-in-use") {
            throw new Error("Contraseña incorrecta para este usuario.");
          }
          throw createErr;
        }
      }

      if (firebaseErr.code === "auth/operation-not-allowed") {
        throw new Error("Debes habilitar el proveedor 'Correo y contraseña' en Firebase Console > Authentication.");
      }
      if (firebaseErr.code === "auth/wrong-password" || firebaseErr.code === "auth/invalid-credential") {
        throw new Error("Correo o contraseña incorrectos.");
      }
      if (firebaseErr.code === "auth/user-not-found") {
        throw new Error("Usuario no encontrado en la base de datos.");
      }
      if (firebaseErr.code === "auth/too-many-requests") {
        throw new Error("Demasiados intentos fallidos. Intenta más tarde.");
      }
      throw new Error(firebaseErr.message || "Error al autenticar.");
    }
  };

  const register = async (email, password, displayName, assignedRole = "admin") => {
    if (!auth) {
      const mockUser = {
        uid: "dev-mock-user-" + Date.now(),
        email,
        displayName: displayName || "Usuario Mellos Truck",
      };
      setUser(mockUser);
      setRole(assignedRole);
      localStorage.setItem("mello_user_role", assignedRole);
      return mockUser;
    }

    try {
      const credentials = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        try {
          await updateProfile(credentials.user, { displayName });
        } catch (_) {}
      }

      if (db) {
        try {
          await setDoc(doc(db, "users", credentials.user.uid), {
            uid: credentials.user.uid,
            email,
            displayName: displayName || "",
            role: assignedRole,
            createdAt: new Date().toISOString(),
          }, { merge: true });
        } catch (dbErr) {
          console.warn("Could not write to users collection:", dbErr);
        }
      }

      setRole(assignedRole);
      localStorage.setItem("mello_user_role", assignedRole);
      setUser({ ...credentials.user, displayName });
      return credentials.user;
    } catch (err) {
      if (err.code === "auth/email-already-in-use") {
        throw new Error("Este correo electrónico ya se encuentra registrado.");
      }
      if (err.code === "auth/weak-password") {
        throw new Error("La contraseña debe tener al menos 6 caracteres.");
      }
      if (err.code === "auth/invalid-email") {
        throw new Error("El formato del correo electrónico no es válido.");
      }
      throw new Error(err.message || "Error al crear la cuenta.");
    }
  };

  const resetPassword = async (email) => {
    if (!auth) {
      return { success: true, message: "Enlace simulado enviado (Modo Offline)" };
    }

    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        throw new Error("No existe una cuenta registrada con este correo.");
      }
      if (err.code === "auth/invalid-email") {
        throw new Error("El correo ingresado no es válido.");
      }
      throw new Error(err.message || "Error enviando correo de recuperación.");
    }
  };

  const logout = async () => {
    if (auth) {
      try {
        await signOut(auth);
      } catch (err) {
        console.warn("Error signing out:", err);
      }
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        resetPassword,
        logout,
        role,
        switchRole,
        isManager: role === "admin",
        isWorkshop: role === "workshop",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
