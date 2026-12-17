import {
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  collection,
  updateDoc,
  query,
  orderBy,
  limit
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { db, auth, isFirebaseConfigured } from '../firebaseConfig';

function generateReferralCode(name = '') {
  const clean = name.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 3) || 'UEF';
  const digits = Math.floor(1000 + Math.random() * 9000);
  return `${clean}-${digits}`;
}

export async function registerMemberAccount({ fullName, whatsapp, email, password, referredBy = '' }) {
  if (!isFirebaseConfigured || !auth || !db) {
    throw new Error('Cloud sync is not configured.');
  }
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const uid = cred.user.uid;
  const profile = {
    uid,
    fullName: fullName.trim(),
    whatsapp: whatsapp.trim(),
    email: email.trim().toLowerCase(),
    isSubscriber: false,
    subscriptionPlan: '',
    referralCode: generateReferralCode(fullName),
    referredBy: referredBy.trim(),
    createdAt: new Date().toISOString()
  };
  await setDoc(doc(db, 'users', uid), profile);
  return profile;
}

export async function loginMemberAccount(email, password) {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Cloud sync is not configured.');
  }
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const snap = await getDoc(doc(db, 'users', cred.user.uid));
  return snap.exists() ? snap.data() : null;
}

export async function logoutMemberAccount() {
  if (!auth) return;
  return signOut(auth);
}

export function subscribeMemberProfile(uid, onProfile) {
  if (!isFirebaseConfigured || !db || !uid) {
    onProfile(null);
    return () => {};
  }
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      onProfile(snap.exists() ? snap.data() : null);
    },
    (err) => {
      console.warn('Member profile listener error:', err.message);
      onProfile(null);
    }
  );
}

export function subscribeAllMembers(isAdminAuthenticated, onMembers) {
  if (!isFirebaseConfigured || !db || !isAdminAuthenticated) {
    onMembers([]);
    return () => {};
  }
  const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      onMembers(snap.docs.map((d) => ({ uid: d.id, ...d.data() })));
    },
    (err) => {
      console.warn('Members list requires Admin login:', err.message);
    }
  );
}

export async function toggleMemberSubscription(uid, nextIsSubscriber, planName = '') {
  if (!isFirebaseConfigured || !db || !uid) return;
  await updateDoc(doc(db, 'users', uid), {
    isSubscriber: Boolean(nextIsSubscriber),
    subscriptionPlan: nextIsSubscriber ? planName || 'Active Member' : '',
    updatedAt: new Date().toISOString()
  });
}
