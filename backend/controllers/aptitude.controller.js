import { db } from "../firebaseAdmin.js";

export async function saveAptitudeAttempt(req, res) {
  const { userId, score, accuracy, answers } = req.body;

  await db.collection("aptitudeAttempts").add({
    userId,
    score,
    accuracy,
    answers,
    createdAt: new Date(),
  });

  res.json({ success: true });
}
