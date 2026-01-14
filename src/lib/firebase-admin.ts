
import { initializeApp, getApps, App, applicationDefault } from 'firebase-admin/app';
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

  // In a serverless environment, you might need to re-initialize.
  // Ensure that credentials are available in the environment.
  return initializeApp({
    credential: applicationDefault(),
  }, APP_NAME);
}

export function getFirestoreAdmin(): Firestore {
    const app = getAdminApp();
    return getFirestore(app);
}

export function getAuthAdmin(): Auth {
    const app = getAdminApp();
    return getAuth(app);
}
