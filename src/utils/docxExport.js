// src/components/resume/utils/docxExport.js
// Exports: exportDocx(profile)
// Requires: "docx" and "file-saver" packages

import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';

/**
 * exportDocx(profile)
 * Creates a simple .docx from the profile object and triggers download.
 * This is intentionally minimal — you can expand formatting, fonts, etc.
 */
export async function exportDocx(profile = {}) {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Name (large)
          new Paragraph({
            children: [
              new TextRun({
                text: profile.name || 'Your Name',
                bold: true,
                size: 48
              })
            ]
          }),
          // Title
          new Paragraph({
            children: [
              new TextRun({
                text: profile.title || '',
                italics: true
              })
            ]
          }),
          new Paragraph({ text: '' }),

          // Contact line
          new Paragraph({
            children: [
              new TextRun({
                text: `${profile.email || ''} ${profile.phone ? ' • ' + profile.phone : ''} ${profile.location ? ' • ' + profile.location : ''}`,
              })
            ]
          }),

          new Paragraph({ text: '' }),

          // Summary
          new Paragraph({ children: [ new TextRun({ text: 'Summary', bold: true }) ] }),
          new Paragraph({ text: profile.summary || '' }),
          new Paragraph({ text: '' }),

          // Skills
          new Paragraph({ children: [ new TextRun({ text: 'Skills', bold: true }) ] }),
          new Paragraph({ text: (profile.skills || []).join(', ') }),
          new Paragraph({ text: '' }),

          // Experience
          new Paragraph({ children: [ new TextRun({ text: 'Experience', bold: true }) ] }),
          ...(profile.experience || []).flatMap(ex => [
            new Paragraph({ children: [ new TextRun({ text: `${ex.role || ''} — ${ex.company || ''} ${ex.duration ? '('+ex.duration+')' : ''}`, bold: true }) ] }),
            new Paragraph({ text: ex.desc || '' }),
            new Paragraph({ text: '' })
          ]),

          // Projects
          new Paragraph({ children: [ new TextRun({ text: 'Projects', bold: true }) ] }),
          ...(profile.projects || []).flatMap(p => [
            new Paragraph({ children: [ new TextRun({ text: p.title || '', bold: true }) ] }),
            new Paragraph({ text: `${p.desc || ''} ${p.metrics ? ' • ' + p.metrics : ''}` }),
            new Paragraph({ text: '' })
          ]),

          // Education
          new Paragraph({ children: [ new TextRun({ text: 'Education', bold: true }) ] }),
          ...(profile.education || []).flatMap(ed => [
            new Paragraph({ children: [ new TextRun({ text: `${ed.degree || ''} — ${ed.institute || ''}`, bold: true }) ] }),
            new Paragraph({ text: ed.year ? `Year: ${ed.year}` : (ed.details || '') }),
            new Paragraph({ text: '' })
          ]),

          // Certificates
          new Paragraph({ children: [ new TextRun({ text: 'Certificates', bold: true }) ] }),
          ...(profile.certificates || []).map(c => new Paragraph({ text: `${c.title || ''} — ${c.issuer || ''} ${c.year ? '('+c.year+')' : ''}` })),

          new Paragraph({ text: '' }),

          // Extras: achievements
          ...(profile.achievements && profile.achievements.length ? [
            new Paragraph({ children: [ new TextRun({ text: 'Achievements', bold: true }) ] }),
            new Paragraph({ text: (profile.achievements || []).join(', ') }),
            new Paragraph({ text: '' })
          ] : [])
        ]
      }
    ]
  });

  const blob = await Packer.toBlob(doc);
  const fileName = `${(profile.name || 'resume').replace(/\s+/g, '_')}.docx`;
  saveAs(blob, fileName);
}
