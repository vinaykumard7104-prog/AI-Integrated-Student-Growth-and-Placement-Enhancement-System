import React, { useState, useEffect } from "react";
import { useAuth } from "../../auth/AuthProvider";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "../../styles/auth.css";
import ParticlesBackground from "../common/ParticlesBackground";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../utils/firebaseConfig";
import { sendEmailVerification, signOut } from "firebase/auth";
import { auth } from "../../utils/firebaseConfig";

export default function Login() {
  const { login, googleLogin, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  /* ===============================
     CLEAR INPUTS ON PAGE LOAD
     =============================== */
  useEffect(() => {
    setEmail("");
    setPassword("");
  }, []);

  /* ===============================
     EMAIL + PASSWORD LOGIN
     =============================== */
  const submit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    try {
      setBusy(true);

      const cred = await login(email, password);

      // 🔄 Reload user to get latest verification state
      await cred.user.reload();

      /* 🚫 BLOCK UNVERIFIED EMAIL */
      if (!cred.user.emailVerified) {
        try {
          await sendEmailVerification(cred.user);
        } catch (err) {
          console.warn("Verification resend blocked:", err.message);
        }

        alert(
          "Your email is not verified.\n\nA verification email has been sent.\nPlease verify your email before logging in."
        );

        // 🔐 FORCE LOGOUT (IMPORTANT)
        await signOut(auth);

        setEmail("");
        setPassword("");
        return;
      }

      /* ✅ FETCH ROLE */
      const snap = await getDoc(doc(db, "users", cred.user.uid));
      const role = snap.exists() ? snap.data().role : "student";

      setEmail("");
      setPassword("");

      navigate(getDashboardPath(role), { replace: true });

    } catch (err) {
      console.error(err);

      if (err.code === "auth/user-not-found") {
        alert("No account found with this email.");
      } else if (err.code === "auth/wrong-password") {
        alert("Incorrect password.");
      } else if (err.code === "auth/invalid-email") {
        alert("Invalid email address.");
      } else {
        alert("Login failed: " + err.message);
      }
    } finally {
      setBusy(false);
    }
  };

  /* ===============================
     GOOGLE LOGIN
     =============================== */
  const onGoogle = async () => {
    try {
      setBusy(true);

      const res = await googleLogin();

      const snap = await getDoc(doc(db, "users", res.user.uid));
      const role = snap.exists() ? snap.data().role : "student";

      setEmail("");
      setPassword("");

      navigate(getDashboardPath(role), { replace: true });

    } catch (err) {
      alert(err.message);
    } finally {
      setBusy(false);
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
        <h2>Welcome Back</h2>

        <form onSubmit={submit} autoComplete="off">
          {/* EMAIL */}
          <motion.input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={busy}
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
            disabled={busy}
            autoComplete="new-password"
            whileFocus={{
              boxShadow: "0 0 0 3px rgba(99,102,241,0.35)",
            }}
          />

          {/* LOGIN BUTTON */}
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={busy}
            className="auth-btn"
          >
            {busy ? <span className="btn-loader" /> : "Login"}
          </motion.button>

          {/* GOOGLE LOGIN */}
          <motion.button
            type="button"
            onClick={onGoogle}
            whileTap={{ scale: 0.97 }}
            disabled={busy}
            className="google-btn"
          >
            Continue with Google
          </motion.button>
        </form>

        <div className="auth-links">
          <Link to="/signup">Create Account</Link>
          <Link to="/forgot-password">Forgot Password?</Link>
        </div>
      </motion.div>
    </div>
  );
}
