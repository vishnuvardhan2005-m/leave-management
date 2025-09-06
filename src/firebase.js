import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyBb-1laNPz0xVN25E-0Fhed9qa_t9Ul1q0",
  authDomain: "student-leave-2087b.firebaseapp.com",
  projectId: "student-leave-2087b",
  storageBucket: "student-leave-2087b.firebasestorage.app",
  messagingSenderId: "1083096763574",
  appId: "1:1083096763574:web:a2e3cff9cf9b2338fa6a17"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;