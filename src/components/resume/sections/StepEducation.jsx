// src/components/resume/sections/StepEducation.jsx
import React from 'react';
export default function StepEducation({ profile, onChange }) {
  const arr = profile.education || [];
  function update(i,k,v){ const c = arr.slice(); c[i] = { ...(c[i]||{}), [k]: v }; onChange({ education: c }); }
  function add(){ onChange({ education: [...arr, { degree:'', institute:'', year:'', details:'' }] }); }
  function remove(i){ const c = arr.slice(); c.splice(i,1); onChange({ education: c }); }
  return (
    <div>
      {arr.map((ed,i)=>(
        <div key={i} className="item-block">
          <input value={ed.degree||''} onChange={ev=>update(i,'degree',ev.target.value)} placeholder="Degree" />
          <input value={ed.institute||''} onChange={ev=>update(i,'institute',ev.target.value)} placeholder="Institute" />
          <input value={ed.year||''} onChange={ev=>update(i,'year',ev.target.value)} placeholder="Year" />
          <textarea value={ed.details||''} onChange={ev=>update(i,'details',ev.target.value)} placeholder="Notes" />
          <button className="small-btn" onClick={()=>remove(i)}>Remove</button>
        </div>
      ))}
      <button className="add-btn" onClick={add}>+ Add Education</button>
    </div>
  );
}
