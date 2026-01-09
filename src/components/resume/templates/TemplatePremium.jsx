// src/components/resume/templates/TemplatePremium.jsx
import React from 'react';

export default function TemplatePremium({ profile = {}, logo }) {
  const p = profile || {};
  return (
    <div className="template-premium" style={{ boxSizing: 'border-box', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' }}>
        <div style={{ minWidth: 0, flex: '1 1 auto' }}>
          <h1 style={{ margin: 0, fontSize: '19pt', color: '#0b1226', fontWeight: 900 }}>{p.name || 'Your Name'}</h1>
          <div style={{ marginTop: 6, color: '#333', fontWeight: 700 }}>{p.title}</div>
        </div>

        <div style={{ flex: '0 0 170px', textAlign: 'right', minWidth: 100 }}>
          <div style={{ fontWeight: 700 }}>{p.email}</div>
          <div style={{ marginTop: 6, color: '#666' }}>{[p.phone, p.location].filter(Boolean).join(' • ')}</div>
          {logo ? <img src={logo} alt="logo" style={{ width: 64, height: 64, objectFit: 'cover', marginTop: 8, borderRadius: 6 }} /> : null}
        </div>
      </div>

      <hr style={{ border: 0, borderTop: '1px solid #e0e4e8', margin: '12px 0' }} />

      <section className="section summary" style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: '13pt', margin: '0 0 8px', fontWeight: 900 }}>Profile</h2>
        <p style={{ margin: 0, color: '#222', fontSize: '11pt' }}>{p.summary}</p>
      </section>

      <section className="section experience" style={{ marginBottom: 12 }}>
        <h2 style={{ fontSize: '12.5pt', margin: '0 0 8px', fontWeight: 900 }}>Experience</h2>
        {(p.experience || []).map((ex, i) => (
          <div key={i} className="experience-item" style={{ marginBottom: 10 }}>
            <div style={{ fontWeight: 900, fontSize: '11pt' }}>{ex.role}</div>
            <div style={{ color: '#333', fontWeight: 700 }}>{ex.company} <span style={{ color: '#777', fontWeight: 600 }}>• {ex.duration}</span></div>
            <p style={{ marginTop: 6 }}>{ex.desc}</p>
          </div>
        ))}
      </section>

      <section className="section skills">
        <h2 style={{ fontSize: '12pt', margin: '0 0 8px', fontWeight: 900 }}>Skills</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(p.skills || []).map((s, i) => <div key={i} style={{ background: '#f6f7fa', padding: '6px 8px', borderRadius: 6, fontWeight: 700 }}>{s}</div>)}
        </div>
      </section>

      <div style={{ marginTop: 18, color: '#6b7280', fontSize: '9.5pt' }}>Premium • {new Date().getFullYear()}</div>
    </div>
  );
}
