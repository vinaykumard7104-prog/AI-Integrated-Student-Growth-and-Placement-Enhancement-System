// src/components/resume/ResumeStrengthMeter.jsx
import React, { useMemo,useEffect} from 'react';
import { getAuth } from "firebase/auth";
import { getFirestore, doc, updateDoc } from "firebase/firestore";


export default function ResumeStrengthMeter({ profile = {} }) {
  const { score, suggestions } = useMemo(() => {
    let s = 0;
    const suggestions = [];

    if (profile.name && profile.email) s += 12;
    else suggestions.push('Add full name and professional email');

    if (profile.summary && profile.summary.length > 50) s += 12;
    else suggestions.push('Write a strong summary (50+ characters)');

    if ((profile.skills || []).length >= 5) s += 16;
    else suggestions.push('Add at least 5 relevant skills');

    if ((profile.projects || []).length >= 1) s += 16;
    else suggestions.push('Add at least one project with measurable impact');

    if ((profile.experience || []).length >= 1) s += 14;
    else suggestions.push('Add internship or work experience');

    if ((profile.education || []).length >= 1) s += 12;
    else suggestions.push('Add your education details');

    if ((profile.certificates || []).length >= 1) s += 8;
    else suggestions.push('Add relevant certifications');

    s = Math.min(100, s);
    return { score: s, suggestions };
  }, [profile]);

  useEffect(() => {
  const auth = getAuth();
  const db = getFirestore();
  const user = auth.currentUser;

  if (!user) return;

  updateDoc(doc(db, "users", user.uid), {
    "resume.strength": score,
    "resume.updatedAt": Date.now()
  });
}, [score]);


  return (
    <div className="ats-card">
      <div className="ats-header">
        <h4>ATS Resume Score</h4>
        <span className="ats-score">{score}%</span>
      </div>

      <div className="ats-bar">
        <div
          className="ats-fill"
          style={{ width: `${score}%` }}
        />
      </div>

      <div className="ats-status">
        {score >= 80 && <span className="ok">✔ Excellent – Placement Ready</span>}
        {score >= 60 && score < 80 && <span className="warn">⚠ Good – Needs improvement</span>}
        {score < 60 && <span className="bad">✖ Weak – Improve for ATS</span>}
      </div>

      <div className="ats-suggestions">
        <strong>Suggestions</strong>
        <ul>
          {suggestions.length ? (
            suggestions.map((s, i) => <li key={i}>{s}</li>)
          ) : (
            <li>Your resume looks strong — great job!</li>
          )}
        </ul>
      </div>
    </div>
  );
}
