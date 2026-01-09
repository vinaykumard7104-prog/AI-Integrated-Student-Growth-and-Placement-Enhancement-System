import { db } from "../firebaseAdmin.js";

export async function getStudentAnalytics(req, res) {
  const { userId } = req.params;

  const aptitudeSnap = await db
    .collection("aptitudeAttempts")
    .where("userId", "==", userId)
    .get();

  let total = 0;
  aptitudeSnap.forEach(d => total += d.data().score);
  const avgAptitude = aptitudeSnap.size ? total / aptitudeSnap.size : 0;

  const resumeDoc = await db.collection("resumes").doc(userId).get();

  res.json({
    avgAptitude: Math.round(avgAptitude),
    resumeCompleted: resumeDoc.exists,
  });
}
