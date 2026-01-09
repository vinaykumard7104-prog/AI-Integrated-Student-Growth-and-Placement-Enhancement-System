

// src/utils/firebaseConfig.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB7KM5XwT9cK2PIYTcGm5XSQsAovbCQE2A",
  authDomain: "my-student-app-69052.firebaseapp.com",
  projectId: "my-student-app-69052",
  storageBucket: "my-student-app-69052.firebasestorage.app",
  messagingSenderId: "128097554406",
  appId: "1:128097554406:web:3c0807cd699a8a97d09027",
  measurementId: "G-KDYGXT2M64"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
