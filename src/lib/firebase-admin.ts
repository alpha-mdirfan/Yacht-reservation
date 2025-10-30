import admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';

function ensureFirebaseAdminInitialized() {
  if (getApps().length > 0) {
    return;
  }

  try {
    // Construct the service account object from individual environment variables
    const serviceAccount = {
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // Replace the \n characters with actual newlines
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    };

    if (!serviceAccount.projectId || !serviceAccount.clientEmail || !serviceAccount.privateKey) {
        throw new Error("Firebase Admin SDK credentials are not fully set in environment variables.");
    }

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log('[firebase-admin.ts] Firebase Admin SDK initialized successfully.');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error.';
    console.error("Failed to initialize Firebase Admin SDK:", errorMessage);
    // Re-throw a more specific error to help with server-side debugging
    throw new Error(`Could not initialize Firebase Admin SDK: ${errorMessage}`);
  }
}

export function getAdminAuth() {
  ensureFirebaseAdminInitialized();
  return admin.auth();
}

export function getAdminDb() {
  ensureFirebaseAdminInitialized();
  return admin.firestore();
}
