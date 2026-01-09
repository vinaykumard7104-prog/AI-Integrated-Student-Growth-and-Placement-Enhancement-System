import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

export default function RoleRoute({ allowedRole, children }) {
  const { user } = useAuth();

  /* ===============================
     WAIT FOR AUTH STATE
     =============================== */
  if (user === undefined) {
    return null; // prevents flicker during auth load
  }

  /* ===============================
     NOT LOGGED IN
     =============================== */
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  /* ===============================
     ROLE MISMATCH
     =============================== */
  if (user.role !== allowedRole) {
    // redirect based on actual role
    if (user.role === "recruiter") {
      return <Navigate to="/recruiter/dashboard" replace />;
    }
    return <Navigate to="/student/dashboard" replace />;
  }

  /* ===============================
     ACCESS GRANTED
     =============================== */
  return children;
}
