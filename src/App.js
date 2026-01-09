// src/App.js
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation,
  Outlet,
} from "react-router-dom";

import "./styles/theme.css"; // dark-only theme (replace with your theme file)

/* Auth + routing helpers */
import { AuthProvider, useAuth, getDashboardPath } from "./auth/AuthProvider";
import ProtectedRoute from "./routes/ProtectedRoute";

/* AUTH PAGES */
import Login from "./components/login/Login";
import Signup from "./components/login/Signup";
import ForgotPassword from "./components/login/ForgotPassword";

/* PUBLIC MODULES */
import ResumeBuilder from "./components/resume/ResumeBuilder";
import AptitudeQuiz from "./components/aptitude/AptitudeQuiz.jsx";

/* DASHBOARD COMPONENTS */
import DashboardHome from "./components/dashboard/DashboardHome";
import TeacherDashboard from "./components/dashboard/TeacherDashboard";
import HRDashboard from "./components/dashboard/HRDashboard";
import AdminPanel from "./components/dashboard/AdminPanel";
import PlacementPanel from "./components/dashboard/PlacementPanel";
import Analytics from "./components/analytics/Analytics";
import Profile from "./components/profile/Profile";
import Assignments from "./components/assignments/Assignments";
import RecruiterShell from "./components/recruiter/RecruiterShell";
import RecruiterDashboard from "./components/recruiter/RecruiterDashboard";
/* Recruiter modules */
import JobManagement from "./components/recruiter/jobs/JobManagement";
import Candidates from "./components/recruiter/candidates/Candidates";
import Interviews from "./components/recruiter/interviews/Interviews";
import RecruiterAnalytics from "./components/recruiter/analytics/Analytics";



/* AI Chatbot */
import Chatbot from "./components/ai/Chatbot";

/* Jobs module */
import Jobs from "./components/jobs/Jobs";

/* Animated sidebar (kept) */
import AnimatedSidebar from "./components/common/AnimatedSidebar";

// debug block — helpful while troubleshooting imports
console.log("AuthProvider:", typeof AuthProvider);
console.log("useAuth:", typeof useAuth);
console.log("AnimatedSidebar:", typeof AnimatedSidebar);
console.log("ProtectedRoute:", typeof ProtectedRoute);
console.log("Chatbot:", typeof Chatbot);
console.log("Jobs:", typeof Jobs);

/* Placeholder component for routes you haven't wired yet */
const Placeholder = ({ title = "Feature" }) => (
  <div style={{ padding: 28 }}>
    <h2>{title}</h2>
    <p style={{ color: "var(--muted)" }}>This is a placeholder. Replace with actual module.</p>
  </div>
);

/* ---------------- AppHeader ----------------
   Header shows search + login/profile. Theme toggle removed (dark-only app). */
function AppHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const baseDashboard =
  user?.role === "recruiter"
    ? "/dashboard/recruiter"
    : "/dashboard/student";



  // avoid showing top nav links when inside dashboard
  const isDashboardRoute = location.pathname.startsWith("/dashboard");

  return (
    <header
      className="app-header"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 12,
        borderBottom: "1px solid var(--border)",
        background: "var(--panel)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Link
          to="/"
          className="logo"
          style={{
            fontWeight: 800,
            fontSize: 20,
            textDecoration: "none",
            color: "var(--accent)",
          }}
        >
          StratoGen Student Portal
        </Link>

        {!isDashboardRoute && (
          <nav
  className="header-nav"
  aria-label="Top navigation"
  style={{ display: "flex", gap: 12 }}
>
  <Link to={baseDashboard}>Dashboard</Link>

  {user.role === "student" && (
    <>
      <Link to={`${baseDashboard}/aptitude`}>Aptitude</Link>
      <Link to={`${baseDashboard}/resume`}>Resume</Link>
      <Link to={`${baseDashboard}/analytics`}>Analytics</Link>
      <Link to={`${baseDashboard}/jobs`}>Jobs</Link>
    </>
  )}

  {user.role === "recruiter" && (
    <>
      <Link to={`${baseDashboard}/jobs`}>Jobs</Link>
      <Link to={`${baseDashboard}/analytics`}>Analytics</Link>
    </>
  )}
</nav>

        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <input
          className="search"
          placeholder="Search..."
          aria-label="Search"
          style={{
            padding: "8px 12px",
            borderRadius: 8,
            border: "1px solid var(--border)",
            background: "var(--panel)",
            color: "var(--fg)",
          }}
        />

        {!user ? (
          <Link to="/login" className="loginLink" style={{ color: "var(--fg)" }}>
            Login
          </Link>
        ) : (
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ textAlign: "right", lineHeight: 1 }}>
              <div style={{ fontSize: 13 }}>
                <Link to="/dashboard/profile" style={{ color: "var(--fg)", textDecoration: "none" }}>
                  {user.email}
                </Link>
              </div>
              <div style={{ color: "var(--muted)", fontSize: 12 }}>{user.role}</div>
            </div>

            <button
              style={{
                padding: "8px 10px",
                borderRadius: 8,
                background: "var(--control-bg)",
                color: "var(--fg)",
                border: "1px solid var(--border)",
              }}
              onClick={() => {
                logout();
                navigate("/login");
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

/* HeaderWrapper: show header only when user is authenticated.
   Keeps auth pages clean for login/signup. */
function HeaderWrapper() {
  const { user } = useAuth();
  const location = useLocation();

  // hide header when not authenticated
  if (!user) return null;

  // also hide header on auth pages
  const authPaths = ["/login", "/signup", "/forgot-password"];
  if (authPaths.includes(location.pathname)) return null;

  return <AppHeader />;
}

/* ---------------- Dashboard shell ---------------- */
function DashboardShell() {
  return (
    <div className="app-shell" style={{ display: "flex", minHeight: "100vh" }}>
      <AnimatedSidebar />

      <main className="app-main" style={{ flex: 1, padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}

/* ---------------- Root redirect ---------------- */
function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getDashboardPath(user.role)} replace />;
}

/* ---------------- MAIN APP ---------------- */
export default function App() {
  
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
          <HeaderWrapper />

          <main style={{ flex: 1 }}>
            <Routes>
              {/* root redirect */}
              <Route path="/" element={<RootRedirect />} />

              {/* auth pages */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* public modules */}
              <Route path="/resume" element={<ResumeBuilder />} />
              <Route path="/aptitude" element={<AptitudeQuiz />} />

              {/* protected dashboard with nested routes (child paths are relative) */}
<Route
  path="/dashboard/student"
  element={
    <ProtectedRoute>
      <DashboardShell />
    </ProtectedRoute>
  }
>
                <Route index element={<DashboardHome />} />
                <Route path="teacher-tools" element={<TeacherDashboard />} />
                <Route path="placement" element={<HRDashboard />} />
                <Route path="profile" element={<Profile />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="assignments" element={<Assignments />} />
                <Route path="jobs" element={<Jobs />} />
                <Route path="resume" element={<ResumeBuilder />} />
                <Route path="aptitude" element={<AptitudeQuiz />} />
                <Route path="coach/mentor" element={<Chatbot />} />
                {/* AI / extra modules */}
                <Route path="resume/scorer" element={<Placeholder title="Resume Scorer (AI)" />} />
                <Route path="resume/rewrite" element={<Placeholder title="Resume Rewriter (AI)" />} />
                <Route path="interview/mock" element={<Placeholder title="Mock Interview" />} />
                <Route path="admin" element={<AdminPanel />} />
                <Route path="placement-panel" element={<PlacementPanel />} />
              </Route>

              <Route
  path="/dashboard/recruiter"
  element={
    <ProtectedRoute>
      <RecruiterShell />
    </ProtectedRoute>
  }
>
  <Route index element={<RecruiterDashboard />} />
  <Route path="jobs" element={<JobManagement />} />
  <Route path="candidates" element={<Candidates />} />
  <Route path="interviews" element={<Interviews />} />
  <Route path="analytics" element={<RecruiterAnalytics />} />
</Route>


              {/* fallback 404 */}
              <Route path="*" element={<div style={{ padding: 28 }}>Page not found</div>} />
            </Routes>
          </main>

          <footer className="app-footer" style={{ textAlign: "center", padding: 14 }}>
            © {new Date().getFullYear()} StratoGen Student Portal
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
