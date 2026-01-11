
import { initializeApp, getApps, App, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';

// It's okay to check for GOOGLE_APPLICATION_CREDENTIALS in development
// as some developers may be using a service account file.
const serviceAccount = process.env.GOOGLE_APPLICATION_CREDENTIALS 
  ? JSON.parse(Buffer.from(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'base64').toString('ascii'))
  : undefined;

let app: App;

if (getApps().length === 0) {
  app = initializeApp({
    credential: serviceAccount ? cert(serviceAccount) : undefined,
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
