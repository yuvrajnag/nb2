import { useEffect, useRef } from 'react';

interface SparkleSpec {
  id: string;
  x: number;
  y: number;
  size: number;
  kind: 'star' | 'dot';
  appearDelay: number;
  twinkleDuration: number;
  twinkleDelay: number;
  peakOpacity: number;
  mobileVisible?: boolean;
}

/* Placed in open sky margins & section breathing room so stars never clash with white text.
   10 balanced sparkles show on screens < 768px; all 28 show on tablet/desktop. */
const SPARKLES: SparkleSpec[] = [
  // Upper Hero open sky (above NOVA BLAZE) & outer side margins
  { id: 'sp-1', x: 14, y: 3.2, size: 20, kind: 'star', appearDelay: 3.78, twinkleDuration: 4.5, twinkleDelay: 0.2, peakOpacity: 0.86, mobileVisible: true },
  { id: 'sp-2', x: 86, y: 4.6, size: 15, kind: 'star', appearDelay: 3.92, twinkleDuration: 5.2, twinkleDelay: 1.1, peakOpacity: 0.8, mobileVisible: true },
  { id: 'sp-3', x: 54, y: 2.2, size: 3, kind: 'dot', appearDelay: 3.86, twinkleDuration: 4.9, twinkleDelay: 1.8, peakOpacity: 0.5 },
  { id: 'sp-4', x: 6, y: 8.8, size: 3, kind: 'dot', appearDelay: 4.02, twinkleDuration: 3.9, twinkleDelay: 0.6, peakOpacity: 0.55 },
  { id: 'sp-5', x: 94, y: 10.4, size: 17, kind: 'star', appearDelay: 4.14, twinkleDuration: 5.4, twinkleDelay: 0.8, peakOpacity: 0.82 },
  { id: 'sp-6', x: 7, y: 16.4, size: 14, kind: 'star', appearDelay: 4.24, twinkleDuration: 4.2, twinkleDelay: 1.5, peakOpacity: 0.78 },
  { id: 'sp-7', x: 92, y: 17.6, size: 3, kind: 'dot', appearDelay: 4.08, twinkleDuration: 4.6, twinkleDelay: 2.2, peakOpacity: 0.55 },
  // Open lower Hero sky flanking Join Now button
  { id: 'sp-8', x: 15, y: 21.8, size: 19, kind: 'star', appearDelay: 4.34, twinkleDuration: 5.0, twinkleDelay: 0.4, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-9', x: 84, y: 20.6, size: 12, kind: 'star', appearDelay: 4.42, twinkleDuration: 4.7, twinkleDelay: 2.0, peakOpacity: 0.76, mobileVisible: true },
  { id: 'sp-10', x: 24, y: 23.8, size: 2.5, kind: 'dot', appearDelay: 4.46, twinkleDuration: 4.1, twinkleDelay: 1.3, peakOpacity: 0.48 },
  { id: 'sp-11', x: 76, y: 23.2, size: 2.5, kind: 'dot', appearDelay: 4.38, twinkleDuration: 4.4, twinkleDelay: 0.9, peakOpacity: 0.48 },

  // Cards & Explore outer margins + vertical gaps
  { id: 'sp-12', x: 5, y: 29.5, size: 13, kind: 'star', appearDelay: 4.12, twinkleDuration: 4.8, twinkleDelay: 0.5, peakOpacity: 0.76 },
  { id: 'sp-13', x: 95, y: 33.4, size: 20, kind: 'star', appearDelay: 4.28, twinkleDuration: 5.5, twinkleDelay: 1.6, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-14', x: 6, y: 39.8, size: 18, kind: 'star', appearDelay: 4.36, twinkleDuration: 5.1, twinkleDelay: 0.3, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-15', x: 94, y: 43.2, size: 3, kind: 'dot', appearDelay: 4.18, twinkleDuration: 4.4, twinkleDelay: 1.2, peakOpacity: 0.52 },
  { id: 'sp-16', x: 4.5, y: 49.2, size: 11, kind: 'star', appearDelay: 4.44, twinkleDuration: 3.9, twinkleDelay: 2.4, peakOpacity: 0.74 },
  { id: 'sp-17', x: 95.5, y: 51.4, size: 16, kind: 'star', appearDelay: 4.3, twinkleDuration: 5.3, twinkleDelay: 0.7, peakOpacity: 0.8 },

  // Rep Nova Blaze & FAQ outer margins only (clear of all text)
  { id: 'sp-18', x: 5.5, y: 59.8, size: 16, kind: 'star', appearDelay: 4.22, twinkleDuration: 5.0, twinkleDelay: 1.0, peakOpacity: 0.8, mobileVisible: true },
  { id: 'sp-19', x: 94.5, y: 62.4, size: 12, kind: 'star', appearDelay: 4.4, twinkleDuration: 4.3, twinkleDelay: 2.1, peakOpacity: 0.76 },
  { id: 'sp-20', x: 4.5, y: 71.2, size: 19, kind: 'star', appearDelay: 4.32, twinkleDuration: 5.6, twinkleDelay: 1.4, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-21', x: 95, y: 73.6, size: 3, kind: 'dot', appearDelay: 4.16, twinkleDuration: 4.5, twinkleDelay: 2.3, peakOpacity: 0.54 },
  { id: 'sp-22', x: 6, y: 79.4, size: 3, kind: 'dot', appearDelay: 4.24, twinkleDuration: 5.1, twinkleDelay: 1.9, peakOpacity: 0.5 },
  { id: 'sp-23', x: 94, y: 80.8, size: 15, kind: 'star', appearDelay: 4.36, twinkleDuration: 4.9, twinkleDelay: 0.6, peakOpacity: 0.78 },

  // Footer open sky flanking heading & ZENO
  { id: 'sp-24', x: 10, y: 85.4, size: 18, kind: 'star', appearDelay: 4.28, twinkleDuration: 5.4, twinkleDelay: 1.3, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-25', x: 90, y: 86.8, size: 14, kind: 'star', appearDelay: 4.42, twinkleDuration: 4.4, twinkleDelay: 2.0, peakOpacity: 0.78, mobileVisible: true },
  { id: 'sp-26', x: 14, y: 90.4, size: 3, kind: 'dot', appearDelay: 4.18, twinkleDuration: 4.0, twinkleDelay: 0.7, peakOpacity: 0.54 },
  { id: 'sp-27', x: 86, y: 91.2, size: 12, kind: 'star', appearDelay: 4.48, twinkleDuration: 4.7, twinkleDelay: 1.5, peakOpacity: 0.74 },
  { id: 'sp-28', x: 8, y: 93.6, size: 3, kind: 'dot', appearDelay: 4.34, twinkleDuration: 3.9, twinkleDelay: 2.2, peakOpacity: 0.5 },
];

export function SparkleField() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    const nodes = layer.querySelectorAll<HTMLElement>('.nova-sparkle-wrap');
    if (nodes.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-offscreen', !entry.isIntersecting);
        }
      },
      { rootMargin: '40px 0px' },
    );

    nodes.forEach((node) => io.observe(node));
    return () => io.disconnect();
  }, []);

  return (
    <div className="nova-sparkles-layer" ref={layerRef} aria-hidden="true">
      {/* Shared radial glow gradient so stars have a soft pre-baked glow with zero CSS drop-shadow filter */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <radialGradient id="novaSparkleHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#cfe2ff" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#9ec2ff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#9ec2ff" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {SPARKLES.map((sp) => (
        <span
          key={sp.id}
          className={`nova-sparkle-wrap nova-sparkle-wrap--${sp.kind}${
            sp.mobileVisible ? '' : ' nova-sparkle-desktop-only'
          }`}
          style={{
            left: `${sp.x}%`,
            top: `${sp.y}%`,
            width: `${sp.kind === 'star' ? Math.round(sp.size * 1.45) : sp.size}px`,
            height: `${sp.kind === 'star' ? Math.round(sp.size * 1.45) : sp.size}px`,
            animationDelay: `${sp.appearDelay}s`,
          }}
        >
          {sp.kind === 'star' ? (
            <svg
              className="nova-sparkle-star"
              viewBox="-6 -6 36 36"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{
                animationDuration: `${sp.twinkleDuration}s`,
                animationDelay: `${sp.appearDelay + sp.twinkleDelay}s`,
                ['--sp-peak' as string]: sp.peakOpacity,
              }}
            >
              <circle cx="12" cy="12" r="16" fill="url(#novaSparkleHalo)" />
              <path
                d="M12 0.5C12.35 7.9 16.1 11.65 23.5 12C16.1 12.35 12.35 16.1 12 23.5C11.65 16.1 7.9 12.35 0.5 12C7.9 11.65 11.65 7.9 12 0.5Z"
                fill="#FFFFFF"
              />
            </svg>
          ) : (
            <span
              className="nova-sparkle-dot"
              style={{
                animationDuration: `${sp.twinkleDuration}s`,
                animationDelay: `${sp.appearDelay + sp.twinkleDelay}s`,
                ['--sp-peak' as string]: sp.peakOpacity,
              }}
            />
          )}
        </span>
      ))}
    </div>
  );
}
