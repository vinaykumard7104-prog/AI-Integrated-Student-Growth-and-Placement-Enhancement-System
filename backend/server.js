import express from "express";
import cors from "cors";

import aptitudeRoutes from "./routes/aptitude.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import assignmentRoutes from "./routes/assignment.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/aptitude", aptitudeRoutes);
app.use("/api/resume", resumeRoutes);
app.use("/api/assignment", assignmentRoutes);
app.use("/api/analytics", analyticsRoutes);

app.get("/", (req, res) => {
  res.send("Backend running for Placement Enhancement System");
});

app.listen(5000, () => {
  console.log("Backend running at http://localhost:5000");
});
