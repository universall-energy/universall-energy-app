import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

/**
 * =========================================================================
 * STEP 1 (ONLY FILE YOU EDIT TO ENABLE GLOBAL CLOUD SYNC):
 * Paste your 6-line Firebase Web App config below from:
 * Firebase Console -> Project Settings -> Your Apps -> Web App
 *
 * Leave as-is if you want to test locally first — the app automatically
 * works in Local Mode until real Firebase keys are pasted here.
 * =========================================================================
 */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'PASTE_YOUR_API_KEY_HERE',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'PASTE_YOUR_AUTH_DOMAIN_HERE',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'PASTE_YOUR_PROJECT_ID_HERE',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'PASTE_YOUR_STORAGE_BUCKET_HERE',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || 'PASTE_YOUR_SENDER_ID_HERE',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || 'PASTE_YOUR_APP_ID_HERE'
};

// Optional: Set your Firebase Admin Email (matches firestore.rules)
export const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || '';

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    !firebaseConfig.apiKey.startsWith('PASTE_') &&
    firebaseConfig.projectId &&
    !firebaseConfig.projectId.startsWith('PASTE_')
);

let app = null;
let db = null;
let auth = null;

if (isFirebaseConfigured) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
}

export { app, db, auth };
