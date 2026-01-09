// src/components/resume/sections/StepExperience.jsx
import React from 'react';
export default function StepExperience({ profile, onChange }) {
  const arr = profile.experience || [];
  function update(i,k,v){ const c = arr.slice(); c[i] = { ...(c[i]||{}), [k]: v }; onChange({ experience: c }); }
  function add(){ onChange({ experience: [...arr, { role:'', company:'', duration:'', desc:'' }] }); }
  function remove(i){ const c = arr.slice(); c.splice(i,1); onChange({ experience: c }); }
  return (
    <div>
      {arr.map((e,i)=>(
        <div key={i} className="item-block">
          <input value={e.role||''} onChange={ev=>update(i,'role',ev.target.value)} placeholder="Role" />
          <input value={e.company||''} onChange={ev=>update(i,'company',ev.target.value)} placeholder="Company" />
          <input value={e.duration||''} onChange={ev=>update(i,'duration',ev.target.value)} placeholder="Duration" />
          <textarea value={e.desc||''} onChange={ev=>update(i,'desc',ev.target.value)} placeholder="Details" />
          <button className="small-btn" onClick={()=>remove(i)}>Remove</button>
        </div>
      ))}
      <button className="add-btn" onClick={add}>+ Add Experience</button>
    </div>
  );
}
