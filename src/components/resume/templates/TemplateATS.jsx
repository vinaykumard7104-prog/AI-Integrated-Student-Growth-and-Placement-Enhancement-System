// src/components/resume/templates/TemplateATS.jsx
import React from 'react';

export default function TemplateATS({ profile = {} }) {
  const p = profile || {};
  return (
    <div className="template-ats" style={{ boxSizing: 'border-box', width: '100%', fontFamily: 'Arial, sans-serif' }}>
      <div>
        <h1 style={{ margin: 0, fontSize: '18pt', fontWeight: 900 }}>{p.name || 'Your Name'}</h1>
        <div style={{ marginTop: 6, color: '#666' }}>{[p.email, p.phone, p.location].filter(Boolean).join(' • ')}</div>
      </div>

      <hr style={{ borderTop: '1px solid #e6e6e6', margin: '12px 0' }} />

      <section className="section summary" style={{ marginBottom: 10 }}>
        <h2 style={{ fontSize: '12pt', fontWeight: 900 }}>Summary</h2>
        <p style={{ margin: 0 }}>{p.summary}</p>
      </section>

      <section className="section skills" style={{ marginBottom: 10 }}>
        <h2 style={{ fontSize: '12pt', fontWeight: 900 }}>Skills</h2>
        <div style={{ color:'#222', fontWeight:700 }}>{(p.skills || []).join(', ')}</div>
      </section>

      <section className="section experience" style={{ marginBottom: 10 }}>
        <h2 style={{ fontSize: '12pt', fontWeight: 900 }}>Experience</h2>
        {(p.experience || []).map((ex,i)=>(
          <div key={i} style={{ marginBottom:8 }}>
            <div style={{ fontWeight: 900 }}>{ex.role} — {ex.company}</div>
            <div style={{ color:'#666' }}>{ex.duration}</div>
            <div>{ex.desc}</div>
          </div>
        ))}
      </section>

      <section className="section education">
        <h2 style={{ fontSize: '12pt', fontWeight: 900 }}>Education</h2>
        {(p.education || []).map((ed,i)=>(
          <div key={i} style={{ marginBottom:8 }}>
            <div style={{ fontWeight: 900 }}>{ed.degree}</div>
            <div style={{ color:'#666' }}>{ed.institute} • {ed.year}</div>
          </div>
        ))}
      </section>

      <div style={{ marginTop: 12, color: '#6b7280', fontSize: '9.5pt' }}>ATS-friendly • {new Date().getFullYear()}</div>
    </div>
  );
}
