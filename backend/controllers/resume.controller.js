import { db } from "../firebaseAdmin.js";

export async function saveResume(req, res) {
  const { userId, profile } = req.body;

  await db.collection("resumes").doc(userId).set({
    profile,
    updatedAt: new Date(),
  });

  res.json({ success: true });
}
