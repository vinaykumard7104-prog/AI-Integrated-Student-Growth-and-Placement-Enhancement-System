export function recommendJobs(jobs, studentSkills = []) {
  if (!studentSkills.length) return [];

  return jobs
    .map(job => {
      const matchedSkills = job.skills
        ? job.skills.filter(skill => studentSkills.includes(skill))
        : [];

      const matchScore = job.skills?.length
        ? Math.round((matchedSkills.length / job.skills.length) * 100)
        : 0;

      return {
        ...job,
        matchScore,
        matchedSkills // ✅ ALWAYS exists
      };
    })
    .filter(job => job.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 5);
}