// src/components/resume/sections/StepExtras.jsx
import React from 'react';
export default function StepExtras({ profile, onChange }) {
  return (
    <div>
      <label>Achievements (comma separated)</label>
      <input value={(profile.achievements||[]).join(', ')} onChange={e=>onChange({ achievements: e.target.value.split(',').map(s=>s.trim()).filter(Boolean) })} />
      <label>Languages</label>
      <input value={(profile.languages||[]).join(', ')} onChange={e=>onChange({ languages: e.target.value.split(',').map(s=>s.trim()).filter(Boolean) })} />
      <label>Hobbies</label>
      <input value={(profile.hobbies||[]).join(', ')} onChange={e=>onChange({ hobbies: e.target.value.split(',').map(s=>s.trim()).filter(Boolean) })} />
      <label>LinkedIn</label>
      <input value={profile.socials?.linkedin||''} onChange={e=>onChange({ socials: { ...(profile.socials||{}), linkedin: e.target.value } })} />
      <label>GitHub</label>
      <input value={profile.socials?.github||''} onChange={e=>onChange({ socials: { ...(profile.socials||{}), github: e.target.value } })} />
    </div>
  );
}
