// src/auth/AuthProvider.js
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../utils/firebaseConfig";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

/* =========================================
   ROLE → DASHBOARD PATH MAPPING (FIXED)
   ========================================= */
export const getDashboardPath = (role) => {
  switch ((role || "").toLowerCase()) {
    case "recruiter":
      return "/dashboard/recruiter";
    case "student":
    default:
      return "/dashboard/student";
  }
};


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  /* =========================================
     AUTH STATE LISTENER
     ========================================= */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        try {
          const ref = doc(db, "users", fbUser.uid);
          const snap = await getDoc(ref);

          let role = "student";
          if (snap.exists() && snap.data().role) {
            role = snap.data().role.toLowerCase();
          }

          setUser({
            uid: fbUser.uid,
            email: fbUser.email,
            role,
            displayName: fbUser.displayName,
            photoURL: fbUser.photoURL,
            emailVerified: fbUser.emailVerified,
          });
        } catch (err) {
          console.warn("Firestore access issue:", err);

          // fallback user (safe default)
          setUser({
            uid: fbUser.uid,
            email: fbUser.email,
            role: "student",
            displayName: fbUser.displayName,
            photoURL: fbUser.photoURL,
            emailVerified: fbUser.emailVerified,
          });
        }
      } else {
        setUser(null);
      }

      setLoadingAuth(false);
    });

    return () => unsub();
  }, []);

  /* =========================================
     AUTH METHODS
     ========================================= */

  // Email/password login
  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  // Signup (used only if needed)
  const signup = async (email, password, role = "student") => {
    const userCred = await createUserWithEmailAndPassword(auth, email, password);

    await setDoc(doc(db, "users", userCred.user.uid), {
      email,
      role: role.toLowerCase(),
      createdAt: Date.now(),
    });

    return userCred;
  };

  // Forgot password
  const forgotPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  // Logout
  const logout = () => signOut(auth);

  // Google Login
  const googleLogin = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);

    const fbUser = result.user;
    const ref = doc(db, "users", fbUser.uid);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      await setDoc(ref, {
        email: fbUser.email,
        role: "student", // default
        createdAt: Date.now(),
      });
    }

    return result;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        signup,
        forgotPassword,
        logout,
        googleLogin,
        getDashboardPath,
      }}
    >
      {!loadingAuth && children}
    </AuthContext.Provider>
  );
}
