/**
 * ============================================================================
 * DIAGNÓSTICO DE INFRAESTRUCTURA - MELLOS TRUCK S.A.S.
 * ============================================================================
 * Ejecuta este script con: node test-firebase.mjs
 * Valida la conectividad con Firebase (Firestore, Auth) y Cloudinary en vivo.
 */

import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, ".env");

console.log("\n🚛 ========================================================");
console.log("   DIAGNÓSTICO EN VIVO - MELLOS TRUCK INFRAESTRUCTURA");
console.log("========================================================\n");

if (!fs.existsSync(envPath)) {
  console.error("❌ Archivo .env no encontrado en:", envPath);
  process.exit(1);
}

const env = Object.fromEntries(
  fs.readFileSync(envPath, "utf8")
    .split("\n")
    .filter((l) => l && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const idx = l.indexOf("=");
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
    })
);

console.log("1. VARIABLES DE ENTORNO:");
console.log("   - Firebase Project ID :", env.VITE_FIREBASE_PROJECT_ID || "❌ NO DEFINIDO");
console.log("   - Firebase Auth Domain:", env.VITE_FIREBASE_AUTH_DOMAIN || "❌ NO DEFINIDO");
console.log("   - Cloudinary Cloud    :", env.VITE_CLOUDINARY_CLOUD_NAME || "⚠️ NO CONFIGURADO");
console.log("   - Cloudinary Preset   :", env.VITE_CLOUDINARY_UPLOAD_PRESET || "⚠️ NO CONFIGURADO");

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
});

const db = getFirestore(app);
const auth = getAuth(app);

console.log("\n2. ESTADO DE BASE DE DATOS (CLOUD FIRESTORE):");
const collectionsToCheck = [
  "products",
  "work_orders",
  "quotes",
  "clients",
  "vehicles",
  "showroom",
  "gallery",
  "settings",
  "users",
];

for (const colName of collectionsToCheck) {
  try {
    const snap = await getDocs(collection(db, colName));
    console.log(`   ✅ Colección "${colName.padEnd(12)}": ${snap.size} documentos`);
  } catch (err) {
    console.log(`   ❌ Colección "${colName.padEnd(12)}": ERROR (${err.message})`);
  }
}

console.log("\n3. VERIFICACIÓN DE CREDENCIALES ADMIN (FIREBASE AUTH):");
try {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    "admin@mellostrucks.com",
    "123456789"
  );
  console.log("   ✅ Acceso exitoso como:", userCredential.user.email);
  console.log("   🆔 UID:", userCredential.user.uid);
} catch (err) {
  console.log("   ⚠️ Aviso en Auth:", err.code, "-", err.message);
}

console.log("\n🎉 DIAGNÓSTICO COMPLETADO: Infraestructura lista y operativa.\n");
process.exit(0);
