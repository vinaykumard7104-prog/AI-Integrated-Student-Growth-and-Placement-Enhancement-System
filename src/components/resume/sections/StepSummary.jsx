// src/components/resume/sections/StepSummary.jsx
import React from 'react';
export default function StepSummary({ profile, onChange }) {
  return (
    <div>
      <label>Summary<textarea value={profile.summary||''} onChange={e=>onChange({ summary: e.target.value })} /></label>
      <div className="rb-hint">Tip: short + measurable.</div>
    </div>
  );
}
