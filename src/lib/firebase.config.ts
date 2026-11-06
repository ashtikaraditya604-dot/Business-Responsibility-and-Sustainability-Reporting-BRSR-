import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
} from "firebase/auth";

import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  query,
  collection,
  limit,
  onSnapshot,
  deleteDoc,
  addDoc,
  Timestamp,
  getDocs,
  orderBy,
  startAfter,
  where,
  getDoc,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";

import {
  getStorage,
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";

// Firebase Config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Validate Firebase configuration
const requiredConfig = [
  "apiKey",
  "authDomain",
  "projectId",
  "appId",
] as const;

const missingConfig = requiredConfig.filter(
  (key) => !firebaseConfig[key]
);

if (missingConfig.length > 0) {
  throw new Error(
    `Missing Firebase configuration: ${missingConfig.join(", ")}`
  );
}

// Initialize Firebase
const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Firebase Services
const firestore = getFirestore(app);
const storage = getStorage(app);

// Exports
export {
  firestore,
  storage,
  auth,
  googleProvider,
  
  // Firestore
  doc,
  setDoc,
  updateDoc,
  query,
  collection,
  limit,
  onSnapshot,
  deleteDoc,
  addDoc,
  Timestamp,
  getDocs,
  orderBy,
  startAfter,
  where,
  getDoc,
  writeBatch,
  serverTimestamp,

  // Storage
  uploadBytes,
  getDownloadURL,
  storageRef,
};
 
export default app;