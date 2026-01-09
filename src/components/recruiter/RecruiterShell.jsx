import { Outlet } from "react-router-dom";
import RecruiterSidebar from "./RecruiterSidebar";

export default function RecruiterShell() {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <RecruiterSidebar />
      <main style={{ flex: 1, padding: 24 }}>
        <Outlet />
      </main>
    </div>
  );
}
