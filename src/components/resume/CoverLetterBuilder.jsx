// src/components/resume/CoverLetterBuilder.jsx
import React, { useState } from 'react';

export default function CoverLetterBuilder({ profile = {} }) {
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [jd, setJd] = useState('');
  const [letter, setLetter] = useState('');

  function generate() {
    const name = profile.name || 'Candidate';
    const skills = (profile.skills || []).slice(0,4).join(', ') || 'relevant skills';
    const exampleProject = (profile.projects || [])[0]?.title || 'a project';
    const intro = `Dear Hiring Manager,\n\nI am ${name} and I am excited to apply for the ${position || 'the role'} at ${company || 'your company'}.`;
    const body = `I have experience with ${skills} and have worked on ${exampleProject}. I believe my background makes me a good fit for this role.`;
    const outro = `I look forward to the opportunity to discuss how I can contribute.\n\nSincerely,\n${name}`;
    setLetter(`${intro}\n\n${body}\n\n${outro}`);
  }

  return (
    <div>
      <h4>Cover Letter</h4>
      <input placeholder="Company" value={company} onChange={e => setCompany(e.target.value)} />
      <input placeholder="Position" value={position} onChange={e => setPosition(e.target.value)} />
      <textarea placeholder="Paste job description (optional)" value={jd} onChange={e => setJd(e.target.value)} />
      <div style={{ display:'flex', gap:8, marginTop:8 }}>
        <button className="btn primary" onClick={generate}>Generate</button>
        <button className="btn" onClick={() => { navigator.clipboard?.writeText(letter); alert('Copied'); }}>Copy</button>
      </div>
      {letter && <div style={{ marginTop:8, background:'#fff', padding:8, borderRadius:6 }}><pre style={{ whiteSpace:'pre-wrap' }}>{letter}</pre></div>}
    </div>
  );
}
