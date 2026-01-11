
import { initializeApp, getApps, App, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

let app: App;
let firestore: ReturnType<typeof getFirestore>;
let auth: ReturnType<typeof getAuth>;

if (getApps().length === 0) {
  try {
    app = initializeApp({
      credential: applicationDefault(),
    });
  } catch (e) {
    console.error("Firebase Admin initialization error:", e);
    // In a serverless environment, sometimes the default credential isn't found
    // immediately. We might need a fallback or better error handling.
    // For now, we'll let it fail, but the error log will be more descriptive.
    throw new Error("Failed to initialize Firebase Admin SDK. Check server logs for details.");
  }
} else {
  app = getApps()[0];
}

firestore = getFirestore(app);
auth = getAuth(app);

export async function initializeFirebase() {
  // The services are already initialized, so we just return them.
  return {
    firestore,
    auth,
    app,
  };
}
