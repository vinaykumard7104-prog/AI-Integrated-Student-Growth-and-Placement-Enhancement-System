// src/components/resume/templates/TemplateTimeline.jsx
import React from 'react';

export default function TemplateTimeline({ profile = {}, logo }) {
  const p = profile || {};
  return (
    <div className="template-timeline" style={{ boxSizing: 'border-box', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '19pt', color: '#0b74de', fontWeight: 900 }}>{p.name || 'Your Name'}</h1>
          <div style={{ marginTop: 6, color: '#333', fontWeight: 700 }}>{p.title}</div>
        </div>
        <div style={{ minWidth: 120, textAlign: 'right', color: '#666' }}>
          {p.email}<div style={{ marginTop: 6 }}>{p.phone}</div>
        </div>
      </div>

      <hr style={{ borderTop: '1px solid #e2e6ea', margin: '12px 0' }} />

      <section className="section summary" style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: '13pt', margin: '0 0 8px', fontWeight: 900 }}>Summary</h2>
        <p style={{ margin: 0 }}>{p.summary}</p>
      </section>

      <section className="section experience" style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: '12.5pt', margin: '0 0 10px', fontWeight: 900 }}>Career timeline</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(p.experience || []).map((ex, i) => (
            <div key={i} className="experience-item" style={{ paddingLeft: 8, borderLeft: '3px solid #eef1f6' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <div style={{ fontWeight: 800 }}>{ex.role}</div>
                <div style={{ color: '#666', fontSize: '10pt' }}>{ex.duration}</div>
              </div>
              <div style={{ color: '#333', fontWeight: 700 }}>{ex.company}</div>
              <div style={{ marginTop: 6 }}>{ex.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <div style={{ marginTop: 18, color: '#6b7280', fontSize: '9.5pt' }}>Timeline • {new Date().getFullYear()}</div>
    </div>
  );
}
