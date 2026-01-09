// src/components/resume/ResumeBuilder.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import ResumePreview from './ResumePreview';
import StrengthMeter from './ResumeStrengthMeter';
import CoverLetterBuilder from './CoverLetterBuilder';
import { exportDocx } from "../../utils/docxExport";
import LivePreviewA4 from './LivePreviewA4';
import { getAuth } from "firebase/auth";
import { getFirestore, doc, updateDoc } from "firebase/firestore";

import './ResumeBuilder.css';
import confetti from 'canvas-confetti';

// Default logo path (adjust to your environment)
const DEFAULT_LOGO = '/mnt/data/Screenshot 2025-11-25 122231.png';
const STORAGE_KEY = 'ultimate_resume_v2';

const DEFAULT_PROFILE = {
  name: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  summary: '',
  skills: [],
  projects: [],
  experience: [],
  education: [],
  certificates: [],
  achievements: [],
  languages: [],
  hobbies: [],
  socials: { linkedin: '', github: '' }
};

const STEPS = [
  { id: 'personal', title: 'Personal' },
  { id: 'summary', title: 'Summary' },
  { id: 'skills', title: 'Skills' },
  { id: 'projects', title: 'Projects' },
  { id: 'experience', title: 'Experience' },
  { id: 'education', title: 'Education' },
  { id: 'certificates', title: 'Certificates' },
  { id: 'extras', title: 'Extras' }
];

export default function ResumeBuilder() {
  const [profile, setProfile] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [stepIndex, setStepIndex] = useState(0);
  const [template, setTemplate] = useState('modern');
  const previewWrapperRef = useRef(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
  const auth = getAuth();
  const db = getFirestore();
  const user = auth.currentUser;
  if (!user) return;

  const sections = [
    profile.summary,
    profile.skills?.length > 0,
    profile.projects?.length > 0,
    profile.experience?.length > 0,
    profile.education?.length > 0,
    profile.certificates?.length > 0
  ];

  const completed = sections.filter(Boolean).length;
  const strength = Math.min(100, completed * 15);

  updateDoc(doc(db, "users", user.uid), {
    resume: {
      strength,
      completedSections: completed,
      updatedAt: Date.now()
    }
  }).catch(console.error);

}, [profile]);


  useEffect(() => {
    const id = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch {}
    }, 400);
    return () => clearTimeout(id);
  }, [profile]);

  // helpers to update profile
  const patch = (partial) => setProfile(p => ({ ...p, ...partial }));
  function updateArray(field, idx, patchItem) {
    setProfile(p => {
      const arr = (p[field] || []).slice();
      arr[idx] = { ...(arr[idx] || {}), ...patchItem };
      return { ...p, [field]: arr };
    });
  }
  function addArray(field, item) {
    setProfile(p => ({ ...p, [field]: [...(p[field] || []), item] }));
  }
  function removeArray(field, idx) {
    setProfile(p => {
      const arr = (p[field] || []).slice();
      arr.splice(idx, 1);
      return { ...p, [field]: arr };
    });
  }
  function clearDraft() {
    localStorage.removeItem(STORAGE_KEY);
    setProfile(DEFAULT_PROFILE);
    setStepIndex(0);
  }

  // basic validation
  function validateStep(index) {
    if (index === 0) {
      if (!profile.name || !profile.email) { alert('Please provide name and email'); return false; }
    }
    if (index === 1) {
      if (!profile.summary || profile.summary.length < 30) { alert('Write a slightly longer summary (30+ chars)'); return false; }
    }
    if (index === 2) {
      if (!profile.skills || profile.skills.length < 3) { alert('Add at least 3 skills'); return false; }
    }
    return true;
  }

  function next() {
    if (!validateStep(stepIndex)) return;
    setStepIndex(i => Math.min(STEPS.length - 1, i + 1));
  }
  function back() {
    setStepIndex(i => Math.max(0, i - 1));
  }

  // Export A4 PDF: captures the .a4-sheet inside previewWrapperRef
  async function exportPDF_A4() {
    try {
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const wrapper = previewWrapperRef.current;
      if (!wrapper) return alert('Preview not ready');

      const sheet = wrapper.querySelector && wrapper.querySelector('.a4-sheet') ? wrapper.querySelector('.a4-sheet') : null;
      if (!sheet) return alert('A4 sheet not found inside preview');

      const scaleWrapper = wrapper.querySelector && wrapper.querySelector('.a4-scale') ? wrapper.querySelector('.a4-scale') : null;
      let orig = null;
      if (scaleWrapper) { orig = scaleWrapper.style.transform; scaleWrapper.style.transform = 'none'; }

      const canvas = await html2canvas(sheet, { scale: 3, useCORS: true, backgroundColor: '#ffffff' });
      if (scaleWrapper && orig !== null) scaleWrapper.style.transform = orig;

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const imgProps = { width: canvas.width, height: canvas.height };
      const imgHeightMM = (imgProps.height * pageWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pageWidth, imgHeightMM);
      pdf.save((profile.name || 'resume').replace(/\s+/g, '_') + '.pdf');
      confetti({ particleCount: 80, spread: 70 });
    } catch (e) {
      console.error(e);
      alert('Export failed. Ensure html2canvas & jspdf are installed (npm i html2canvas jspdf)');
    }
  }

  async function handleExportDocx() {
    try {
      setSaving(true);
      await exportDocx(profile);
      confetti({ particleCount: 80, spread: 70 });
    } catch (e) {
      console.error(e);
      alert('DOCX export failed. See console.');
    } finally {
      setSaving(false);
    }
  }

  // header progress (simple completeness percent)
  const computedProgress = useMemo(() => {
    const fields = [
      !!(profile.name && profile.name.trim()),
      !!(profile.email && profile.email.trim()),
      !!(profile.summary && profile.summary.trim()),
      (profile.skills || []).length > 0,
      (profile.projects || []).length > 0,
      (profile.experience || []).length > 0,
      (profile.education || []).length > 0
    ];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  }, [profile]);
  

  return (
    <div className="rb-root-full">
       <header className="rb-header">
    <div>
    <h1>Resume Builder (Enhanced)</h1>
    <div className="muted">Multi-step wizard • live templates • export to PDF & DOCX • strength meter</div>
    </div>
        <div className="rb-header-actions">
          <div className="rb-progress-small">Progress <strong>{computedProgress}%</strong></div>

          <select value={template} onChange={e => setTemplate(e.target.value)} className="template-select">
            <option value="modern">Modern</option>
            <option value="premium">Premium</option>
            <option value="classic">Classic</option>
            <option value="timeline">Timeline</option>
            <option value="creative">Creative</option>
            <option value="corporate">Corporate</option>
            <option value="minimal">Minimal</option>
            <option value="ats">ATS (Single column)</option>
          </select>

          <button className="btn primary" onClick={exportPDF_A4}>Export PDF</button>
          <button className="btn" onClick={handleExportDocx} disabled={saving}>{saving ? 'Exporting...' : 'Export DOCX'}</button>
        </div>
      </header>

      <div className="rb-main two-column">
        <main className="rb-form left-column">
          <nav className="rb-steps">
            {STEPS.map((s, i) => (
              <button key={s.id} className={`step-btn ${i === stepIndex ? 'active' : ''}`} onClick={() => setStepIndex(i)}>{s.title}</button>
            ))}
          </nav>

          <section className="rb-step-card">
            {stepIndex === 0 && (
              <>
                <h3>Personal</h3>
                <div className="grid-2">
                  <input value={profile.name} onChange={e => patch({ name: e.target.value })} placeholder="Full name" />
                  <input value={profile.title} onChange={e => patch({ title: e.target.value })} placeholder="Title (e.g. Frontend Engineer)" />
                </div>
                <div className="grid-3">
                  <input value={profile.email} onChange={e => patch({ email: e.target.value })} placeholder="Email" />
                  <input value={profile.phone} onChange={e => patch({ phone: e.target.value })} placeholder="Phone" />
                  <input value={profile.location} onChange={e => patch({ location: e.target.value })} placeholder="Location" />
                </div>
              </>
            )}

            {stepIndex === 1 && (
              <>
                <h3>Summary</h3>
                <textarea value={profile.summary} onChange={e => patch({ summary: e.target.value })} placeholder="1-3 line professional summary" />
                <div className="rb-hint">Good example: “CS student skilled in React & Node, built X that improved Y by 30%.”</div>
              </>
            )}

            {stepIndex === 2 && (
              <>
                <h3>Skills</h3>
                <div className="chips">
                  {(profile.skills || []).map((s, i) => (
                    <div className="chip" key={i}>
                      <input value={s} onChange={e => { const arr = [...(profile.skills || [])]; arr[i] = e.target.value; patch({ skills: arr }); }} />
                      <button className="small-btn" onClick={() => removeArray('skills', i)}>✕</button>
                    </div>
                  ))}
                  <button className="add-btn" onClick={() => addArray('skills', 'New Skill')}>+ Add Skill</button>
                </div>
                <div className="rb-hint">Add 6–10 relevant technical and soft skills.</div>
              </>
            )}

            {stepIndex === 3 && (
              <>
                <h3>Projects</h3>
                {(profile.projects || []).map((p, i) => (
                  <div className="item-block" key={i}>
                    <input value={p.title} onChange={e => updateArray('projects', i, { title: e.target.value })} placeholder="Project title" />
                    <textarea value={p.desc} onChange={e => updateArray('projects', i, { desc: e.target.value })} placeholder="Short description & your role" />
                    <input value={p.metrics || ''} onChange={e => updateArray('projects', i, { metrics: e.target.value })} placeholder="Metrics (e.g. improved X by 30%)" />
                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                      <button className="small-btn" onClick={() => removeArray('projects', i)}>Remove</button>
                    </div>
                  </div>
                ))}
                <button className="add-btn" onClick={() => addArray('projects', { title: '', desc: '', metrics: '' })}>+ Add Project</button>
              </>
            )}

            {stepIndex === 4 && (
              <>
                <h3>Experience</h3>
                {(profile.experience || []).map((ex, i) => (
                  <div className="item-block" key={i}>
                    <input value={ex.role} onChange={e => updateArray('experience', i, { role: e.target.value })} placeholder="Role" />
                    <input value={ex.company} onChange={e => updateArray('experience', i, { company: e.target.value })} placeholder="Company" />
                    <input value={ex.duration} onChange={e => updateArray('experience', i, { duration: e.target.value })} placeholder="Duration" />
                    <textarea value={ex.desc} onChange={e => updateArray('experience', i, { desc: e.target.value })} placeholder="Responsibilities / achievements" />
                    <button className="small-btn" onClick={() => removeArray('experience', i)}>Remove</button>
                  </div>
                ))}
                <button className="add-btn" onClick={() => addArray('experience', { role: '', company: '', duration: '', desc: '' })}>+ Add Experience</button>
              </>
            )}

            {stepIndex === 5 && (
              <>
                <h3>Education</h3>
                {(profile.education || []).map((ed, i) => (
                  <div key={i} className="item-block">
                    <input value={ed.degree} onChange={e => updateArray('education', i, { degree: e.target.value })} placeholder="Degree" />
                    <input value={ed.institute} onChange={e => updateArray('education', i, { institute: e.target.value })} placeholder="Institute" />
                    <input value={ed.year} onChange={e => updateArray('education', i, { year: e.target.value })} placeholder="Year" />
                    <textarea value={ed.details} onChange={e => updateArray('education', i, { details: e.target.value })} placeholder="CGPA / Notes" />
                    <button className="small-btn" onClick={() => removeArray('education', i)}>Remove</button>
                  </div>
                ))}
                <button className="add-btn" onClick={() => addArray('education', { degree: '', institute: '', year: '', details: '' })}>+ Add Education</button>
              </>
            )}

            {stepIndex === 6 && (
              <>
                <h3>Certificates</h3>
                {(profile.certificates || []).map((c, i) => (
                  <div className="item-block" key={i}>
                    <input value={c.title} onChange={e => updateArray('certificates', i, { title: e.target.value })} placeholder="Certificate title" />
                    <input value={c.issuer} onChange={e => updateArray('certificates', i, { issuer: e.target.value })} placeholder="Issuer" />
                    <input value={c.year} onChange={e => updateArray('certificates', i, { year: e.target.value })} placeholder="Year" />
                    <button className="small-btn" onClick={() => removeArray('certificates', i)}>Remove</button>
                  </div>
                ))}
                <button className="add-btn" onClick={() => addArray('certificates', { title: '', issuer: '', year: '' })}>+ Add Certificate</button>
              </>
            )}

            {stepIndex === 7 && (
              <>
                <h3>Extras</h3>
                <label>Achievements (comma separated)</label>
                <input value={(profile.achievements || []).join(', ')} onChange={e => patch({ achievements: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
                <label>Languages (comma separated)</label>
                <input value={(profile.languages || []).join(', ')} onChange={e => patch({ languages: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
                <label>Hobbies (comma separated)</label>
                <input value={(profile.hobbies || []).join(', ')} onChange={e => patch({ hobbies: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
                <label>LinkedIn</label>
                <input value={profile.socials?.linkedin || ''} onChange={e => patch({ socials: { ...profile.socials, linkedin: e.target.value } })} />
                <label>GitHub</label>
                <input value={profile.socials?.github || ''} onChange={e => patch({ socials: { ...profile.socials, github: e.target.value } })} />
              </>
            )}

            <div className="rb-actions">
              <button className="btn ghost" onClick={back} disabled={stepIndex === 0}>Back</button>
              <button className="btn primary" onClick={next}>{stepIndex === STEPS.length - 1 ? 'Done' : 'Next'}</button>
              <button className="btn" onClick={() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); alert('Saved to localStorage'); }}>Save Draft</button>
              <button className="btn ghost" onClick={clearDraft}>Clear Draft</button>
            </div>
          </section>
        </main>

        <aside className="rb-aside right-column">

          <div className="rb-panel preview-panel" style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ margin: 0 }}>Live Preview</h4>

               <div className="small-muted">
                 Editing: <strong>{STEPS[stepIndex].title}</strong>
               </div>
 
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn ghost" onClick={() => navigator.clipboard?.writeText(JSON.stringify(profile, null, 2))}>Copy JSON</button>
                <button className="btn primary" onClick={exportPDF_A4}>Export A4 PDF</button>
              </div>
            </div>

            <div ref={previewWrapperRef} className="rb-previewWrap" style={{ flex: 1, minHeight: 420, overflow: 'auto' }}>
              <LivePreviewA4>
                {/* ResumePreview reads profile and renders readable A4 content.
                    Make sure your template components (TemplateModern etc.) use props.profile fields
                    like profile.name, profile.summary, profile.skills etc. */}
                <ResumePreview
                  data={profile}
                  template={template}
                  logo={DEFAULT_LOGO}
                />
              </LivePreviewA4>
            </div>
          </div>

          <div className="rb-panel">
             <StrengthMeter profile={profile} />
          </div>


          <div className="rb-panel" style={{ marginTop: 12 }}>
            <CoverLetterBuilder profile={profile} />
          </div>
        </aside>
      </div>
    </div>
  );
}
