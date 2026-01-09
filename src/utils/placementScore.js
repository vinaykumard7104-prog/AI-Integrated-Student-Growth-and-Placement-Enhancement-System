export function calculatePlacementScore({
  aptitudeAccuracy = 0,
  resumeStrength = 0,
  appliedJobs = 0
}) {
  const aptitudeScore = aptitudeAccuracy * 0.4;
  const resumeScore = resumeStrength * 0.4;
  const activityScore = Math.min(appliedJobs * 5, 100) * 0.2;

  return Math.round(aptitudeScore + resumeScore + activityScore);
}
