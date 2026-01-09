// src/components/resume/templates/TemplateCorporate.jsx
import React from 'react';

export default function TemplateCorporate({ profile = {}, logo }) {
  const p = profile || {};
  return (
    <div className="template-corporate" style={{ boxSizing: 'border-box', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '19pt', color: '#0b3d91', fontWeight: 900 }}>{p.name || 'Your Name'}</h1>
          <div style={{ marginTop: 6, color: '#333', fontWeight: 700 }}>{p.title}</div>
        </div>
        <div style={{ minWidth: 130, textAlign: 'right', color: '#666' }}>
          <div style={{ fontWeight: 700 }}>{p.email}</div>
          <div style={{ marginTop: 6 }}>{p.phone}</div>
          <div style={{ marginTop: 6 }}>{p.location}</div>
        </div>
      </div>

      <hr style={{ borderTop: '1px solid #e6ecf6', margin: '12px 0' }} />

      <section className="section summary" style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: '13pt', margin: '0 0 8px', fontWeight: 900 }}>Executive summary</h2>
        <p style={{ margin: 0 }}>{p.summary}</p>
      </section>

      <section className="section experience" style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: '12.5pt', fontWeight: 900 }}>Professional experience</h2>
        {(p.experience || []).map((ex, i) => (
          <div key={i} className="experience-item" style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div style={{ fontWeight: 900 }}>{ex.role}</div>
              <div style={{ color: '#666' }}>{ex.duration}</div>
            </div>
            <div style={{ fontWeight: 700, color: '#333' }}>{ex.company}</div>
            <p style={{ marginTop: 6 }}>{ex.desc}</p>
          </div>
        ))}
      </section>

      <div style={{ marginTop: 18, color: '#6b7280', fontSize: '9.5pt' }}>Corporate • {new Date().getFullYear()}</div>
    </div>
  );
}
