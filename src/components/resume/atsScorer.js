const ATS_KEYWORDS = {
  frontend: ["react", "javascript", "html", "css", "api", "redux"],
  backend: ["node", "express", "mongodb", "sql", "api"],
  java: ["java", "spring", "oops", "jdbc"],
  data: ["python", "pandas", "numpy", "sql"]
};

export function calculateATSScore(resume, role = "frontend") {
  let score = 0;

  // Basic checks
  if (resume.name && resume.email) score += 15;
  if (resume.summary && resume.summary.length >= 50) score += 15;

  // Skills
  const skills = resume.skills.map(s => s.toLowerCase());
  const roleKeywords = ATS_KEYWORDS[role] || [];
  const matched = roleKeywords.filter(k => skills.includes(k));
  score += Math.min(matched.length * 5, 25);

  // Projects
  if (resume.projects.length > 0) score += 15;
  resume.projects.forEach(p => {
    if (/\d+%|\d+\+/.test(p.description)) score += 5;
  });

  // Experience / Internship
  if (resume.experience.length > 0) score += 10;

  return Math.min(score, 100);
}
