import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyAt6zcKTm5rq1a6N2kPoFdI2bI8KEMeyA0",
  authDomain: "flowtask-cbc1c.firebaseapp.com",
  projectId: "flowtask-cbc1c",
  storageBucket: "flowtask-cbc1c.firebasestorage.app",
  messagingSenderId: "995334682924",
  appId: "1:995334682924:web:cf8d87b2df49dcc4e45489",
  measurementId: "G-NC0DWVHXLF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Enable Offline Persistence
// This allows the app to work without internet by caching data in the browser (IndexedDB)
try {
    enableIndexedDbPersistence(db).catch((err) => {
        if (err.code == 'failed-precondition') {
            // Multiple tabs open, persistence can only be enabled in one tab at a a time.
            console.warn('Firebase persistence failed: Multiple tabs open');
        } else if (err.code == 'unimplemented') {
            // The current browser does not support all of the features required to enable persistence
            console.warn('Firebase persistence not supported by browser');
        } else {
            console.warn('Firebase persistence error:', err);
        }
    });
} catch (e) {
    console.warn("Failed to initialize persistence", e);
}