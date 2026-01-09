const ROLE_SKILLS = {
  frontend: ["html", "css", "javascript", "react", "api", "git"],
  backend: ["node", "express", "mongodb", "sql", "api"],
  java: ["java", "oops", "spring", "sql"],
  data: ["python", "sql", "pandas", "numpy"]
};

export function analyzeSkillGap(userSkills, targetRole) {
  const required = ROLE_SKILLS[targetRole] || [];
  const user = userSkills.map(s => s.toLowerCase());

  return {
    missing: required.filter(skill => !user.includes(skill)),
    matched: required.filter(skill => user.includes(skill))
  };
}
