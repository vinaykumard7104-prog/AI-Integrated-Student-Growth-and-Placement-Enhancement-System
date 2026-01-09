// firebaseHelper.js
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, setDoc, doc, getDocs } from 'firebase/firestore/lite';

const firebaseConfig = {
  apiKey: 'REPLACE',
  authDomain: 'REPLACE',
  projectId: 'REPLACE',
  storageBucket: 'REPLACE',
  messagingSenderId: 'REPLACE',
  appId: 'REPLACE'
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export async function saveResume(userId, profile) {
  const col = collection(db, 'users', userId, 'resumes');
  const d = await addDoc(col, { profile, createdAt: new Date().toISOString() });
  return d.id;
}

export async function listResumes(userId) {
  const col = collection(db, 'users', userId, 'resumes');
  const snaps = await getDocs(col);
  return snaps.docs.map(d => ({ id: d.id, data: d.data() }));
}
