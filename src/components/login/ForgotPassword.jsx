import React, { useState, useEffect } from "react";
import { useAuth } from "../../auth/AuthProvider";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import "../../styles/auth.css";
import ParticlesBackground from "../common/ParticlesBackground";

export default function ForgotPassword() {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  /* ===============================
     CLEAR INPUT ON PAGE LOAD
     =============================== */
  useEffect(() => {
    setEmail("");
  }, []);

  /* ===============================
     SEND RESET EMAIL
     =============================== */
  const submit = async (e) => {
    e.preventDefault();

    if (!email) {
      alert("Please enter your email address.");
      return;
    }

    try {
      setBusy(true);

      await forgotPassword(email);

      alert(
        "If this email is registered and verified, a password reset link has been sent.\n\nPlease check your inbox and spam folder."
      );

      setEmail("");
    } catch (err) {
      if (err.code === "auth/user-not-found") {
        alert("No account found with this email.");
      } else if (err.code === "auth/invalid-email") {
        alert("Invalid email address.");
      } else {
        alert("Error: " + err.message);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="auth-page"
      style={{ position: "relative", overflow: "hidden" }}
    >
      <ParticlesBackground />

      <motion.div
        className="auth-card"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{ position: "relative", zIndex: 2 }}
      >
        <h2>Reset Password</h2>

        <form onSubmit={submit} autoComplete="off">
          {/* EMAIL INPUT */}
          <motion.input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="off"
            disabled={busy}
            whileFocus={{
              boxShadow: "0 0 0 3px rgba(99,102,241,0.35)",
            }}
            transition={{ duration: 0.2 }}
          />

          {/* SUBMIT BUTTON WITH SPINNER */}
          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            disabled={busy}
            className="auth-btn"
          >
            {busy ? <span className="btn-loader" /> : "Send Reset Link"}
          </motion.button>
        </form>

        <div className="auth-links">
          <Link to="/login">Back to Login</Link>
          <Link to="/signup">Create Account</Link>
        </div>
      </motion.div>
    </div>
  );
}
