// src/components/resume/LivePreviewA4.jsx
import React, { useEffect, useRef, useState } from 'react';

export default function LivePreviewA4({ children }) {
  const containerRef = useRef(null);
  const sheetRef = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    function recompute() {
      const container = containerRef.current;
      const sheet = sheetRef.current;
      if (!container || !sheet) return;

      const padding = 24;
      const containerW = Math.max(100, container.clientWidth - padding);
      const containerH = Math.max(100, container.clientHeight - padding);

      const sheetW = sheet.offsetWidth || (210 * (96 / 25.4));
      const sheetH = sheet.offsetHeight || (297 * (96 / 25.4));

      const scaleW = containerW / sheetW;
      const scaleH = containerH / sheetH;

      const next = Math.min(scaleW, scaleH, 1);
      setScale(Math.max(next, 0.3));
    }

    recompute();
    window.addEventListener('resize', recompute);

    const ro = new ResizeObserver(recompute);
    if (containerRef.current) ro.observe(containerRef.current);

    return () => {
      window.removeEventListener('resize', recompute);
      try { ro.disconnect(); } catch {}
    };
  }, []);

  return (
    /* OUTER VIEWPORT — owns scrolling */
    <div
      ref={containerRef}
      className="live-preview-a4-viewport"
      style={{
        height: '100%',
        width: '100%',
        overflow: 'auto',
        padding: 12,
        boxSizing: 'border-box',
      }}
    >
      {/* CENTERING LAYER */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-start',
          minHeight: '100%',
        }}
      >
        {/* SCALE LAYER */}
        <div
          className="a4-scale"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            width: 'max-content',
          }}
        >
          {/* A4 SHEET */}
          <div
            ref={sheetRef}
            className="a4-sheet"
            style={{
              width: '210mm',
              minHeight: '297mm',
              background: '#ffffff',
              boxShadow: '0 10px 28px rgba(0,0,0,0.25)',
              boxSizing: 'border-box',
              overflow: 'hidden',
              position: 'relative',
              borderRadius: 4,
            }}
          >
            <div
              className="a4-sheet-inner"
              style={{
                padding: '20mm',
                width: '100%',
                height: '100%',
                boxSizing: 'border-box',
              }}
            >
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
