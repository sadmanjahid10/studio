
import { initializeApp, getApps, App, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

// This function ensures Firebase Admin is initialized only once.
function initializeAdminApp() {
  if (getApps().length > 0) {
    return getApps()[0];
  }
  try {
    // In a managed environment like App Hosting, applicationDefault() finds the credentials.
    return initializeApp({
      credential: applicationDefault(),
    });
  } catch (e) {
    console.error("Firebase Admin initialization error:", e);
    throw new Error("Failed to initialize Firebase Admin SDK. Check server logs for details.");
  }
}

const adminApp = initializeAdminApp();
const firestore = getFirestore(adminApp);
const auth = getAuth(adminApp);

export { firestore, auth, adminApp as app };
