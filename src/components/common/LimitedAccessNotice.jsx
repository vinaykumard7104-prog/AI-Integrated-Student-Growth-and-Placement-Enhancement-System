// src/components/common/LimitedAccessNotice.jsx
import React from "react";
import { useAuth } from "../../auth/AuthProvider";
import { Link } from "react-router-dom";

export default function LimitedAccessNotice({ children }) {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) return <>{children}</>;

  return (
    <div>
      <div style={banner}>
        You have <strong>limited access</strong>. <Link to="/login" style={{ color: "#fff", textDecoration: "underline" }}>Login</Link> or <Link to="/signup" style={{ color: "#fff", textDecoration: "underline" }}>Sign up</Link> to unlock full features.
      </div>
      <div>{children}</div>
    </div>
  );
}

const banner = {
  background: "linear-gradient(90deg,#ff8a65,#ffb86b)",
  color: "#fff", padding: "10px 14px", borderRadius: 6, margin: "12px 0", fontWeight: 700
};
