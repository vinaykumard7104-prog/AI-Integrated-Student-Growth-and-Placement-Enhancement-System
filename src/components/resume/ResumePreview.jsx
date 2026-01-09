// src/components/resume/ResumePreview.jsx
import React, { memo } from 'react';
import TemplateModern from './templates/TemplateModern';
import TemplatePremium from './templates/TemplatePremium';
import TemplateClassic from './templates/TemplateClassic';
import TemplateTimeline from './templates/TemplateTimeline';
import TemplateCreative from './templates/TemplateCreative';
import TemplateCorporate from './templates/TemplateCorporate';
import TemplateMinimal from './templates/TemplateMinimal';
import TemplateATS from './templates/TemplateATS';

// Import the A4/print CSS so preview rules apply when this component is used directly.
import '../../styles/preview-a4.css';

/**
 * ResumePreview
 * - data: profile object
 * - template: template key string
 * - logo: optional logo url
 *
 * This component ONLY renders content.
 * Layout, scaling and scrolling are handled by LivePreviewA4.
 */
function ResumePreview({ data = {}, template = 'modern', logo }) {
  const props = { profile: data, logo };

  let TemplateComponent;
  switch ((template || 'modern').toLowerCase()) {
    case 'premium': TemplateComponent = TemplatePremium; break;
    case 'classic': TemplateComponent = TemplateClassic; break;
    case 'timeline': TemplateComponent = TemplateTimeline; break;
    case 'creative': TemplateComponent = TemplateCreative; break;
    case 'corporate': TemplateComponent = TemplateCorporate; break;
    case 'minimal': TemplateComponent = TemplateMinimal; break;
    case 'ats': TemplateComponent = TemplateATS; break;
    default: TemplateComponent = TemplateModern; break;
  }

  return (
    <div
      className="resume-a4-inner"
      style={{
        width: '100%',           // ✅ lock to A4 width
        minHeight: '100%',       // ✅ allow natural growth
        boxSizing: 'border-box',
      }}
    >
      <TemplateComponent {...props} />
    </div>
  );
}

/**
 * Memoized to prevent unnecessary re-layout
 * Live preview updates still happen correctly
 */
export default memo(ResumePreview);
