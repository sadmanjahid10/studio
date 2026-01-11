
import { initializeApp, getApps, App, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

let app: App;

if (getApps().length === 0) {
  // In a serverless environment (like Next.js on Vercel or Firebase App Hosting),
  // GOOGLE_APPLICATION_CREDENTIALS might not be set as an env var.
  // applicationDefault() automatically finds the credentials in such environments.
  app = initializeApp({
    credential: applicationDefault(),
  });
} else {
  app = getApps()[0];
}

const firestore = getFirestore(app);
const auth = getAuth(app);

export async function initializeFirebase() {
  return {
    firestore,
    auth,
    app,
  };
}
