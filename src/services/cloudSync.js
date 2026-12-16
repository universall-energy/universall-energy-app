import {
  doc,
  onSnapshot,
  setDoc,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { db, auth, isFirebaseConfigured } from '../firebaseConfig';
import { DEFAULT_APP_DATA } from '../data/initialAppData';

const LOCAL_DATA_KEY = 'uef_app_data_v1';
const LOCAL_BOOKINGS_KEY = 'uef_bookings_v1';
const CONFIG_DOC_REF = isFirebaseConfigured ? doc(db, 'app_config', 'main') : null;

export function loadLocalAppData() {
  try {
    const raw = localStorage.getItem(LOCAL_DATA_KEY);
    if (!raw) return DEFAULT_APP_DATA;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_APP_DATA,
      ...parsed,
      brand: { ...DEFAULT_APP_DATA.brand, ...(parsed.brand || {}) },
      payments: { ...DEFAULT_APP_DATA.payments, ...(parsed.payments || {}) },
      referralBonus: { ...DEFAULT_APP_DATA.referralBonus, ...(parsed.referralBonus || {}) },
      sevaDonation: { ...DEFAULT_APP_DATA.sevaDonation, ...(parsed.sevaDonation || {}) }
    };
  } catch {
    return DEFAULT_APP_DATA;
  }
}

export function saveLocalAppData(data) {
  try {
    localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Could not save local data:', e);
  }
}

export function loadLocalBookings() {
  try {
    const raw = localStorage.getItem(LOCAL_BOOKINGS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveLocalBookings(bookings) {
  try {
    localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(bookings));
  } catch (e) {
    console.warn('Could not save local bookings:', e);
  }
}

/**
 * Subscribe to live App Catalog updates (Firestore if connected, otherwise LocalStorage)
 */
export function subscribeAppData(onData, onSyncStatus) {
  // Immediately render local cache so the app feels instant
  onData(loadLocalAppData());

  if (!isFirebaseConfigured || !CONFIG_DOC_REF) {
    onSyncStatus?.({ mode: 'local', connected: false });
    return () => {};
  }

  onSyncStatus?.({ mode: 'cloud', connected: true });
  return onSnapshot(
    CONFIG_DOC_REF,
    (snap) => {
      if (snap.exists()) {
        const cloud = snap.data();
        const merged = {
          ...DEFAULT_APP_DATA,
          ...cloud,
          brand: { ...DEFAULT_APP_DATA.brand, ...(cloud.brand || {}) },
          payments: { ...DEFAULT_APP_DATA.payments, ...(cloud.payments || {}) },
          referralBonus: { ...DEFAULT_APP_DATA.referralBonus, ...(cloud.referralBonus || {}) },
          sevaDonation: { ...DEFAULT_APP_DATA.sevaDonation, ...(cloud.sevaDonation || {}) }
        };
        saveLocalAppData(merged);
        onData(merged);
      }
      onSyncStatus?.({ mode: 'cloud', connected: true });
    },
    (err) => {
      console.warn('Firestore read fallback to local:', err.message);
      onSyncStatus?.({ mode: 'local', connected: false, error: err.message });
    }
  );
}

/**
 * Persist updated App Catalog globally to Firestore + local cache
 */
export async function persistAppData(nextData) {
  saveLocalAppData(nextData);
  if (!isFirebaseConfigured || !CONFIG_DOC_REF) {
    return { savedTo: 'local' };
  }
  await setDoc(CONFIG_DOC_REF, { ...nextData, updatedAt: new Date().toISOString() }, { merge: true });
  return { savedTo: 'cloud' };
}

/**
 * Create a client booking / subscription record
 */
export async function createBookingRecord(booking) {
  const entry = {
    ...booking,
    id: booking.id || `UEF-${Date.now().toString().slice(-6)}`,
    status: booking.status || 'Pending Verification',
    createdAt: new Date().toISOString()
  };

  // Always save locally so the client sees their own receipt immediately
  const existing = loadLocalBookings();
  const nextLocal = [entry, ...existing];
  saveLocalBookings(nextLocal);

  if (isFirebaseConfigured && db) {
    try {
      const ref = await addDoc(collection(db, 'bookings'), entry);
      return { ...entry, firestoreId: ref.id };
    } catch (e) {
      console.warn('Booking stored locally (cloud error):', e.message);
    }
  }
  return entry;
}

/**
 * Subscribe to all cloud bookings (Admin only when Firebase Auth is signed in)
 */
export function subscribeCloudBookings(isAdminAuthenticated, onBookings) {
  const local = loadLocalBookings();
  onBookings(local);

  if (!isFirebaseConfigured || !db || !isAdminAuthenticated) {
    return () => {};
  }

  const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(150));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => ({ firestoreId: d.id, ...d.data() }));
      onBookings(items);
    },
    (err) => {
      console.warn('Bookings listener requires Founder Admin login:', err.message);
    }
  );
}

export async function updateBookingStatus(booking, newStatus) {
  const local = loadLocalBookings().map((b) =>
    b.id === booking.id ? { ...b, status: newStatus } : b
  );
  saveLocalBookings(local);

  if (isFirebaseConfigured && db && booking.firestoreId) {
    await updateDoc(doc(db, 'bookings', booking.firestoreId), { status: newStatus });
  }
}

export async function deleteBookingRecord(booking) {
  const local = loadLocalBookings().filter((b) => b.id !== booking.id);
  saveLocalBookings(local);

  if (isFirebaseConfigured && db && booking.firestoreId) {
    await deleteDoc(doc(db, 'bookings', booking.firestoreId));
  }
}

export async function signInAdminFirebase(email, password) {
  if (!auth) throw new Error('Firebase is not configured yet.');
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signOutAdminFirebase() {
  if (!auth) return;
  return signOut(auth);
}

export function subscribeAuthUser(cb) {
  if (!auth) {
    cb(null);
    return () => {};
  }
  return onAuthStateChanged(auth, cb);
}
