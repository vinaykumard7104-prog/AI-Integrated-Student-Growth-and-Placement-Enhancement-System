// src/components/resume/templates/TemplateClassic.jsx
import React from 'react';

export default function TemplateClassic({ profile = {}, logo }) {
  const p = profile || {};
  return (
    <div className="template-classic" style={{ boxSizing: 'border-box', width: '100%', fontFamily: 'Georgia, serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '20pt', fontWeight: 900 }}>{p.name || 'Your Name'}</h1>
          <div style={{ color: '#444', fontStyle: 'italic', marginTop: 6 }}>{p.title}</div>
        </div>
        <div style={{ textAlign: 'right', minWidth: 120 }}>
          <div style={{ color: '#333', fontWeight: 700 }}>{p.email}</div>
          <div style={{ color: '#666', marginTop: 6 }}>{[p.phone, p.location].filter(Boolean).join(' • ')}</div>
        </div>
      </div>

      <hr style={{ border: 0, borderTop: '1px solid #d4d7db', margin: '12px 0' }} />

      <section className="section summary" style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: '13pt', margin: '0 0 8px' }}>Summary</h2>
        <p style={{ margin: 0 }}>{p.summary}</p>
      </section>

      <section className="section experience" style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: '12.5pt', margin: '0 0 8px' }}>Experience</h2>
        {(p.experience || []).map((ex, i) => (
          <div key={i} className="experience-item" style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 800 }}>{ex.role}</div>
            <div style={{ color: '#333' }}>{ex.company} • <span style={{ color: '#666' }}>{ex.duration}</span></div>
            <p style={{ marginTop: 6 }}>{ex.desc}</p>
          </div>
        ))}
      </section>

      <section className="section education">
        <h2 style={{ fontSize: '12pt', margin: '0 0 8px' }}>Education</h2>
        {(p.education || []).map((ed, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <div style={{ fontWeight: 800 }}>{ed.degree}</div>
            <div style={{ color: '#333' }}>{ed.institute} • {ed.year}</div>
            <p style={{ margin: '6px 0 0' }}>{ed.details}</p>
          </div>
        ))}
      </section>

      <div style={{ marginTop: 18, color: '#6b7280', fontSize: '9.5pt' }}>Classic • {new Date().getFullYear()}</div>
    </div>
  );
}
