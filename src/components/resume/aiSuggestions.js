export function getAISuggestions(resume) {
  const suggestions = [];

  if (!resume.name || !resume.email) {
    suggestions.push("Add full name and professional email.");
  }

  if (!resume.summary || resume.summary.length < 50) {
    suggestions.push("Write a stronger summary (50–80 words, role-focused).");
  }

  if (resume.skills.length < 5) {
    suggestions.push("Add at least 5 relevant technical skills.");
  }

  if (resume.projects.length === 0) {
    suggestions.push("Add at least one project with measurable outcomes.");
  } else {
    resume.projects.forEach((p, i) => {
      if (!/\d+/.test(p.description)) {
        suggestions.push(`Project ${i + 1}: add metrics (%, users, speed).`);
      }
    });
  }

  if (resume.experience.length === 0) {
    suggestions.push("Add internship, training, or virtual experience.");
  }

  return suggestions;
}
