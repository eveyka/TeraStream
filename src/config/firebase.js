import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Environment variables can be configured in .env
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyMockKeyForDevRunningOfflineOnly",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "terastream-mock.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "terastream-mock",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "terastream-mock.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456"
};

let app;
let auth;
let db;
let googleProvider;
let isFirebaseMock = false;

// Determine if we are using mock Firebase settings (no real key supplied)
if (firebaseConfig.apiKey === "AIzaSyMockKeyForDevRunningOfflineOnly") {
  isFirebaseMock = true;
  console.warn("[Firebase Frontend] Using local mock credentials. Login will bypass Firebase and use the backend mock API.");
}

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
} catch (error) {
  console.error("[Firebase Frontend Init Error] Failed to initialize Firebase:", error.message);
  isFirebaseMock = true;
}

export {
  app,
  auth,
  db,
  googleProvider,
  isFirebaseMock
};
