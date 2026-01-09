// src/components/resume/templates/TemplateCreative.jsx
import React from 'react';

export default function TemplateCreative({ profile = {}, logo }) {
  const p = profile || {};
  return (
    <div className="template-creative" style={{ boxSizing: 'border-box', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '20pt', color: '#9b2cbd', fontWeight: 900 }}>{p.name || 'Your Name'}</h1>
          <div style={{ marginTop: 6, color: '#333', fontWeight: 700 }}>{p.title}</div>
        </div>
        <div style={{ flex: '0 0 auto' }}>
          {logo ? <img src={logo} alt="logo" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8 }} /> : null}
        </div>
      </div>

      <hr style={{ borderTop: '1px solid #e8e6ee', margin: '12px 0' }} />

      <section className="section summary">
        <h2 style={{ fontSize: '13pt', fontWeight: 900 }}>About</h2>
        <p style={{ margin: 0 }}>{p.summary}</p>
      </section>

      <section className="section projects" style={{ marginTop: 10 }}>
        <h2 style={{ fontSize: '12.5pt', fontWeight: 900 }}>Selected Projects</h2>
        {(p.projects || []).map((pr, i) => (
          <div key={i} className="project-item" style={{ marginBottom: 8 }}>
            <div style={{ fontWeight: 800 }}>{pr.title}</div>
            <div style={{ color: '#222' }}>{pr.desc}</div>
            {pr.metrics && <div style={{ marginTop: 6, color: '#666' }}>{pr.metrics}</div>}
          </div>
        ))}
      </section>

      <section className="section skills" style={{ marginTop: 10 }}>
        <h2 style={{ fontSize: '12pt', fontWeight: 900 }}>Skills</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(p.skills || []).map((s, i) => <div key={i} style={{ background: '#f4f3f8', padding: '6px 8px', borderRadius: 6, fontWeight: 700 }}>{s}</div>)}
        </div>
      </section>

      <div style={{ marginTop: 16, color: '#6b7280', fontSize: '9.5pt' }}>Creative • {new Date().getFullYear()}</div>
    </div>
  );
}
