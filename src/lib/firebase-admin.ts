
import { initializeApp, getApps, App, applicationDefault, deleteApp } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getAuth, Auth } from 'firebase-admin/auth';

const APP_NAME = 'firebase-frameworks';

// This function gets the existing app or initializes a new one if it doesn't exist.
function getAdminApp(): App {
  const apps = getApps();
  const foundApp = apps.find(app => app?.name === APP_NAME);
  if (foundApp) {
    return foundApp;
  }

  try {
    return initializeApp({
      credential: applicationDefault(),
    }, APP_NAME);
  } catch (e) {
    console.error("Firebase Admin initialization error:", e);
    throw new Error("Failed to initialize Firebase Admin SDK. Check server logs for details.");
  }
}


export function getFirestoreAdmin(): Firestore {
    const app = getAdminApp();
    return getFirestore(app);
}

export function getAuthAdmin(): Auth {
    const app = getAdminApp();
    return getAuth(app);
}

// Export a getter for the app if needed elsewhere, though direct service usage is preferred.
export function getAppAdmin(): App {
    return getAdminApp();
}
