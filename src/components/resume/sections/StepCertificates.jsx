// src/components/resume/sections/StepCertificates.jsx
import React from 'react';
export default function StepCertificates({ profile, onChange }) {
  const arr = profile.certificates || [];
  function update(i,k,v){ const c = arr.slice(); c[i] = { ...(c[i]||{}), [k]: v }; onChange({ certificates: c }); }
  function add(){ onChange({ certificates: [...arr, { title:'', issuer:'', year:'' }] }); }
  function remove(i){ const c = arr.slice(); c.splice(i,1); onChange({ certificates: c }); }
  return (
    <div>
      {arr.map((c,i)=>(
        <div key={i} className="item-block">
          <input value={c.title||''} onChange={ev=>update(i,'title',ev.target.value)} placeholder="Title" />
          <input value={c.issuer||''} onChange={ev=>update(i,'issuer',ev.target.value)} placeholder="Issuer" />
          <input value={c.year||''} onChange={ev=>update(i,'year',ev.target.value)} placeholder="Year" />
          <button className="small-btn" onClick={()=>remove(i)}>Remove</button>
        </div>
      ))}
      <button className="add-btn" onClick={add}>+ Add Certificate</button>
    </div>
  );
}
