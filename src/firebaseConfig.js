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
  apiKey: "AIzaSyAmGTSSyiQfgZFNEGwOWiZqU2k9bSbok1M",
  authDomain: "universall-energy-app.firebaseapp.com",
  projectId: "universall-energy-app",
  storageBucket: "universall-energy-app.firebasestorage.app",
  messagingSenderId: "1071338692270",
  appId: "1:1071338692270:web:5de0a8379a8c614e43173f"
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
