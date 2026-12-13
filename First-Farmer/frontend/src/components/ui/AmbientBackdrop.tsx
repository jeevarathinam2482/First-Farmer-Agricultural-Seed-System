import React from 'react';

/**
 * AmbientBackdrop
 * Layered botanical atmosphere behind the whole application.
 *
 * This used to be a full-viewport WebGL shader plus three 38rem blurred orbs
 * animating on top of it — a permanent ~2 megapixel redraw pinned behind every
 * route. It is now a set of static CSS gradients with a single transform-only
 * composited layer, which costs effectively nothing per frame while looking
 * the same at these opacities.
 */
export const AmbientBackdrop: React.FC = () => {
  return (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
  {/* Aurora wash — one layer, transform-only drift (GPU composited, no filters) */}
  <div
  className="absolute -inset-[18%] animate-aurora-slow will-change-transform"
  style={{
  background:
  'radial-gradient(38% 32% at 16% 16%, rgba(73,188,125,0.30), rgba(73,188,125,0) 70%),' +
  'radial-gradient(34% 30% at 86% 8%, rgba(245,158,11,0.20), rgba(245,158,11,0) 72%),' +
  'radial-gradient(42% 36% at 56% 96%, rgba(13,148,136,0.20), rgba(13,148,136,0) 72%),' +
  'radial-gradient(30% 26% at 26% 82%, rgba(147,51,234,0.10), rgba(147,51,234,0) 74%)',
  }}
  />

  {/* Dot-grid texture, faded at the edges */}
  <div
  className="absolute inset-0 bg-botanical-grid opacity-50"
  style={{
  backgroundSize: '22px 22px',
  maskImage: 'radial-gradient(120% 90% at 50% 10%, #000 35%, transparent 78%)',
  WebkitMaskImage: 'radial-gradient(120% 90% at 50% 10%, #000 35%, transparent 78%)',
  }}
  />

  {/* Pre-baked grain */}
  <div className="noise-overlay absolute inset-0" />

  {/* Soft top light */}
  <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/55 to-transparent" />
  </div>
  );
};
