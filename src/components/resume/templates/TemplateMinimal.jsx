// src/components/resume/templates/TemplateMinimal.jsx
import React from 'react';

export default function TemplateMinimal({ profile = {}, logo }) {
  const p = profile || {};
  return (
    <div className="template-minimal" style={{ boxSizing: 'border-box', width: '100%' }}>
      <div>
        <h1 style={{ margin: 0, fontSize: '20pt', fontWeight: 900 }}>{p.name || 'Your Name'}</h1>
        <div style={{ marginTop: 6, color: '#666', fontWeight: 700 }}>{[p.title, p.email].filter(Boolean).join(' • ')}</div>
      </div>

      <hr style={{ borderTop: '1px solid #e9ecef', margin: '12px 0' }} />

      <section className="section summary" style={{ marginBottom: 10 }}>
        <h2 style={{ fontSize: '12.5pt', fontWeight: 900 }}>Profile</h2>
        <p style={{ margin: 0 }}>{p.summary}</p>
      </section>

      <section className="section skills" style={{ marginBottom: 10 }}>
        <h2 style={{ fontSize: '12pt', fontWeight: 900 }}>Skills</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{(p.skills || []).map((s,i)=>(<div key={i} style={{ background:'#f6f7fa', padding:'6px 8px', borderRadius:6, fontWeight:700 }}>{s}</div>))}</div>
      </section>

      <section className="section experience">
        <h2 style={{ fontSize: '12pt', fontWeight: 900 }}>Experience</h2>
        {(p.experience || []).map((ex,i)=>(
          <div key={i} className="experience-item" style={{ marginBottom:8 }}>
            <div style={{ fontWeight:800 }}>{ex.role} • <span style={{ fontWeight:700 }}>{ex.company}</span></div>
            <div style={{ color:'#666' }}>{ex.duration}</div>
            <div style={{ marginTop:6 }}>{ex.desc}</div>
          </div>
        ))}
      </section>

      <div style={{ marginTop: 18, color: '#6b7280', fontSize: '9.5pt' }}>Minimal • {new Date().getFullYear()}</div>
    </div>
  );
}
