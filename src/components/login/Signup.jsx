import React, { useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
} from "firebase/auth";
import { auth } from "../../utils/firebaseConfig";
import { setDoc, doc } from "firebase/firestore";
import { db } from "../../utils/firebaseConfig";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "../../styles/auth.css";
import ParticlesBackground from "../common/ParticlesBackground";

export default function Signup() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);

  /* ===============================
     CLEAR INPUTS ON PAGE LOAD
     =============================== */
  useEffect(() => {
    setEmail("");
    setPassword("");
    setRole("");
  }, []);

  /* ===============================
     SIGNUP HANDLER
     =============================== */
  const handleSignup = async (e) => {
    e.preventDefault();

    if (!role) {
      alert("Please select a role");
      return;
    }

    try {
      setLoading(true);

      /* 1️⃣ CREATE USER */
      const userCred = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      /* 🔄 RELOAD USER (IMPORTANT) */
      await userCred.user.reload();

      /* 2️⃣ SEND EMAIL VERIFICATION */
      await sendEmailVerification(userCred.user);

      /* 3️⃣ SAVE USER TO FIRESTORE */
      await setDoc(doc(db, "users", userCred.user.uid), {
        email,
        role,
        createdAt: Date.now(),
        emailVerified: false,
      });

      alert(
        "Account created successfully!\n\nA verification email has been sent.\nPlease verify your email before logging in."
      );

      /* 🔐 FORCE LOGOUT (CRITICAL FIX) */
      await signOut(auth);

      navigate("/login", { replace: true });

    } catch (err) {
      console.error(err);

      if (err.code === "auth/email-already-in-use") {
        alert("This email is already registered.");
      } else if (err.code === "auth/weak-password") {
        alert("Password should be at least 6 characters.");
      } else if (err.code === "auth/invalid-email") {
        alert("Invalid email address.");
      } else {
        alert("Signup failed: " + err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" style={{ position: "relative", overflow: "hidden" }}>
      <ParticlesBackground />

      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{ position: "relative", zIndex: 2 }}
      >
        <h2>Create Account</h2>

        <form onSubmit={handleSignup} autoComplete="off">
          {/* EMAIL */}
          <motion.input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
            autoComplete="off"
            whileFocus={{
              boxShadow: "0 0 0 3px rgba(99,102,241,0.35)",
            }}
          />

          {/* PASSWORD */}
          <motion.input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
            autoComplete="new-password"
            whileFocus={{
              boxShadow: "0 0 0 3px rgba(99,102,241,0.35)",
            }}
          />

          {/* ROLE */}
          <div className="select-wrapper">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
              disabled={loading}
            >
              <option value="" disabled>
                Select Role
              </option>
              <option value="student">Student</option>
              <option value="recruiter">Recruiter</option>
            </select>
          </div>

          {/* SUBMIT */}
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={loading}
            className="auth-btn"
          >
            {loading ? <span className="btn-loader" /> : "Create Account"}
          </motion.button>
        </form>

        <Link to="/login" className="small-link">
          Already have an account?
        </Link>
      </motion.div>
    </div>
  );
}
