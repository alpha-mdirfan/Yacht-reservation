import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore } from "firebase/firestore";
import { getStorage, FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (process.env.NODE_ENV !== 'production') {
  console.log('[DBG firebaseConfig]', { storageBucket: firebaseConfig.storageBucket });
}

// VALIDACIÓN CRÍTICA: Asegurarse de que las variables de entorno están cargadas.
// Si alguna de estas variables no está definida en .env.local, la aplicación fallará al iniciar
// con un error claro, previniendo la conexión a un proyecto incorrecto.
if (!firebaseConfig.apiKey || !firebaseConfig.authDomain || !firebaseConfig.projectId) {
    throw new Error(
        "CRITICAL ERROR: Firebase client configuration variables are missing. " +
        "Please ensure your .env.local file is correctly set up with all NEXT_PUBLIC_FIREBASE_ variables."
    );
}

console.log(`[FIREBASE_INIT] Connecting to Firebase project: ${firebaseConfig.projectId}`);


// Patrón Singleton para asegurar una única instancia de los servicios de Firebase.
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;

if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

auth = getAuth(app);
db = getFirestore(app);
storage = getStorage(app);

// La analítica solo se inicializa en el lado del cliente.
if (typeof window !== 'undefined') {
  // To-do: Add analytics initialization if needed in the future.
  // isSupported().then(supported => { ... });
}

export { app, auth, db, storage };
