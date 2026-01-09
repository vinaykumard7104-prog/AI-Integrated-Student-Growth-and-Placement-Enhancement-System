// src/components/resume/sections/StepProjects.jsx
import React from 'react';
export default function StepProjects({ profile, onChange }) {
  const arr = profile.projects || [];
  function update(i, key, val){ const c = arr.slice(); c[i] = { ...(c[i]||{}), [key]: val }; onChange({ projects: c }); }
  function add(){ onChange({ projects: [...arr, { title:'', desc:'', metrics:'' }] }); }
  function remove(i){ const c = arr.slice(); c.splice(i,1); onChange({ projects: c }); }
  return (
    <div>
      {arr.map((p,i)=>(
        <div key={i} className="item-block">
          <input value={p.title||''} onChange={e=>update(i,'title',e.target.value)} placeholder="Title" />
          <textarea value={p.desc||''} onChange={e=>update(i,'desc',e.target.value)} placeholder="Description" />
          <input value={p.metrics||''} onChange={e=>update(i,'metrics',e.target.value)} placeholder="Metrics" />
          <button className="small-btn" onClick={()=>remove(i)}>Remove</button>
        </div>
      ))}
      <button className="add-btn" onClick={add}>+ Add Project</button>
    </div>
  );
}
