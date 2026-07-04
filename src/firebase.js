import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const PLACEHOLDERS = [
  "tu_api_key_aqui",
  "tu-proyecto",
  "1234567890",
  "abc123def456",
];

export function getFirebaseConfigError() {
  const values = Object.values(firebaseConfig);
  const faltantes = values.some((v) => !v || String(v).trim() === "");
  const ejemplo = values.some((v) =>
    PLACEHOLDERS.some((p) => String(v).includes(p))
  );

  if (faltantes || ejemplo) {
    return "Configura tus credenciales reales en el archivo .env (copia desde Firebase Console).";
  }
  return null;
}

const configError = getFirebaseConfigError();
export const firebaseReady = !configError;

let app = null;
let db = null;

if (firebaseReady) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
}

export { db, configError as firebaseConfigError };
