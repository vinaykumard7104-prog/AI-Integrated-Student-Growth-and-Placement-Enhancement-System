import express from "express";
import { saveAptitudeAttempt } from "../controllers/aptitude.controller.js";

const router = express.Router();
router.post("/save", saveAptitudeAttempt);

export default router;