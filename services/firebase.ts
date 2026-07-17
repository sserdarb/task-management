// Firebase has been replaced by FlowTask's own backend (Express + MongoDB), so
// task-management is an independent system that still integrates with PPG via
// SSO. The rest of the app imports { auth, db } from here unchanged; these now
// resolve to local shims (vite.config.ts aliases firebase/app, firebase/auth
// and firebase/firestore → services/shim-*).
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';

export const firebaseConfig = {}; // no longer used

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

// No-op in the shim (offline persistence not applicable to the REST backend).
try { enableIndexedDbPersistence(db).catch(() => {}); } catch {}
