// src/components/resume/sections/StepSkills.jsx
import React from 'react';
export default function StepSkills({ profile, onChange }) {
  const skills = profile.skills || [];
  function setSkill(i, v){ const s = skills.slice(); s[i]=v; onChange({ skills: s }); }
  function add(){ onChange({ skills: [...skills, ''] }); }
  function remove(i){ const s = skills.slice(); s.splice(i,1); onChange({ skills: s }); }
  return (
    <div>
      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
        {skills.map((sk,i)=>(
          <div className="chip" key={i}><input value={sk} onChange={e=>setSkill(i,e.target.value)} /><button className="small-btn" onClick={()=>remove(i)}>✕</button></div>
        ))}
        <button className="add-btn" onClick={add}>+ Add Skill</button>
      </div>
    </div>
  );
}
