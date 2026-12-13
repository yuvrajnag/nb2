import { useEffect, useRef } from 'react';

type SparkleTone = 'silver' | 'lightblue' | 'blue';

interface SparkleSpec {
  id: string;
  x: number;
  y: number;
  size: number;
  kind: 'star' | 'dot';
  tone?: SparkleTone;
  appearDelay: number;
  twinkleDuration: number;
  twinkleDelay: number;
  peakOpacity: number;
  mobileVisible?: boolean;
}

/* Reduced 50% and kept strictly in Nova Blaze theme tones (silver, light blue, blue).
   14 balanced sparkles render on mobile (< 768px); all 26 render on tablet/desktop. */
const SPARKLES: SparkleSpec[] = [
  // Upper Hero open sky & outer flanks
  { id: 'sp-1', x: 12, y: 3.0, size: 20, kind: 'star', tone: 'silver', appearDelay: 3.76, twinkleDuration: 4.6, twinkleDelay: 0.2, peakOpacity: 0.9, mobileVisible: true },
  { id: 'sp-2', x: 86, y: 4.2, size: 16, kind: 'star', tone: 'lightblue', appearDelay: 3.88, twinkleDuration: 5.1, twinkleDelay: 1.0, peakOpacity: 0.86, mobileVisible: true },
  { id: 'sp-3', x: 48, y: 2.0, size: 11, kind: 'star', tone: 'blue', appearDelay: 3.82, twinkleDuration: 4.7, twinkleDelay: 1.6, peakOpacity: 0.8, mobileVisible: true },
  { id: 'sp-4', x: 69, y: 5.6, size: 12, kind: 'star', tone: 'silver', appearDelay: 4.00, twinkleDuration: 4.9, twinkleDelay: 1.3, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-5', x: 30, y: 4.8, size: 3.5, kind: 'dot', tone: 'lightblue', appearDelay: 3.92, twinkleDuration: 4.1, twinkleDelay: 0.6, peakOpacity: 0.72 },
  { id: 'sp-6', x: 7, y: 15.6, size: 13, kind: 'star', tone: 'lightblue', appearDelay: 4.16, twinkleDuration: 4.5, twinkleDelay: 1.5, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-7', x: 91, y: 14.8, size: 11, kind: 'star', tone: 'blue', appearDelay: 4.12, twinkleDuration: 4.8, twinkleDelay: 2.0, peakOpacity: 0.78 },
  { id: 'sp-8', x: 15, y: 10.6, size: 10, kind: 'star', tone: 'silver', appearDelay: 4.08, twinkleDuration: 5.0, twinkleDelay: 1.1, peakOpacity: 0.76 },

  // Open lower Hero flanking Join Now & above Marquee
  { id: 'sp-9', x: 13, y: 20.6, size: 18, kind: 'star', tone: 'silver', appearDelay: 4.26, twinkleDuration: 5.0, twinkleDelay: 0.4, peakOpacity: 0.88, mobileVisible: true },
  { id: 'sp-10', x: 84, y: 17.6, size: 13, kind: 'star', tone: 'blue', appearDelay: 4.32, twinkleDuration: 4.7, twinkleDelay: 1.9, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-11', x: 35, y: 19.6, size: 10, kind: 'star', tone: 'lightblue', appearDelay: 4.38, twinkleDuration: 4.3, twinkleDelay: 1.2, peakOpacity: 0.78, mobileVisible: true },
  { id: 'sp-12', x: 64, y: 19.0, size: 3.5, kind: 'dot', tone: 'silver', appearDelay: 4.34, twinkleDuration: 4.4, twinkleDelay: 0.5, peakOpacity: 0.68 },

  // Cards & Explore outer margins
  { id: 'sp-13', x: 2.6, y: 29.4, size: 13, kind: 'star', tone: 'lightblue', appearDelay: 4.14, twinkleDuration: 4.8, twinkleDelay: 0.5, peakOpacity: 0.8, mobileVisible: true },
  { id: 'sp-14', x: 97.2, y: 34.4, size: 15, kind: 'star', tone: 'silver', appearDelay: 4.24, twinkleDuration: 5.4, twinkleDelay: 1.5, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-15', x: 2.6, y: 42.0, size: 13, kind: 'star', tone: 'blue', appearDelay: 4.32, twinkleDuration: 5.0, twinkleDelay: 0.3, peakOpacity: 0.8 },
  { id: 'sp-16', x: 97.2, y: 51.6, size: 14, kind: 'star', tone: 'lightblue', appearDelay: 4.28, twinkleDuration: 5.2, twinkleDelay: 0.8, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-17', x: 13, y: 36.2, size: 12, kind: 'star', tone: 'silver', appearDelay: 4.22, twinkleDuration: 4.7, twinkleDelay: 1.8, peakOpacity: 0.76 },
  { id: 'sp-18', x: 88, y: 46.8, size: 11, kind: 'star', tone: 'blue', appearDelay: 4.36, twinkleDuration: 4.9, twinkleDelay: 1.2, peakOpacity: 0.76 },

  // Rep Nova Blaze & FAQ outer margins
  { id: 'sp-19', x: 4.2, y: 59.2, size: 14, kind: 'star', tone: 'silver', appearDelay: 4.22, twinkleDuration: 5.0, twinkleDelay: 1.0, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-20', x: 95.4, y: 63.0, size: 12, kind: 'star', tone: 'lightblue', appearDelay: 4.36, twinkleDuration: 4.4, twinkleDelay: 2.0, peakOpacity: 0.78 },
  { id: 'sp-21', x: 4.4, y: 71.0, size: 14, kind: 'star', tone: 'blue', appearDelay: 4.30, twinkleDuration: 5.4, twinkleDelay: 1.4, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-22', x: 94.8, y: 79.8, size: 13, kind: 'star', tone: 'silver', appearDelay: 4.38, twinkleDuration: 4.8, twinkleDelay: 0.6, peakOpacity: 0.8 },

  // Footer open sky flanking heading & ZENO
  { id: 'sp-23', x: 9, y: 85.0, size: 16, kind: 'star', tone: 'silver', appearDelay: 4.28, twinkleDuration: 5.3, twinkleDelay: 1.3, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-24', x: 91, y: 86.4, size: 13, kind: 'star', tone: 'lightblue', appearDelay: 4.42, twinkleDuration: 4.5, twinkleDelay: 1.9, peakOpacity: 0.8 },
  { id: 'sp-25', x: 14, y: 90.4, size: 3.5, kind: 'dot', tone: 'blue', appearDelay: 4.22, twinkleDuration: 4.1, twinkleDelay: 0.8, peakOpacity: 0.68 },
  { id: 'sp-26', x: 86, y: 91.2, size: 3.5, kind: 'dot', tone: 'silver', appearDelay: 4.46, twinkleDuration: 4.4, twinkleDelay: 1.5, peakOpacity: 0.68 },
];

const STAR_FILL: Record<SparkleTone, string> = {
  silver: '#EEF3FF',
  lightblue: '#BFE4FF',
  blue: '#82C4FF',
};

const HALO_ID: Record<SparkleTone, string> = {
  silver: 'url(#novaSparkleHaloSilver)',
  lightblue: 'url(#novaSparkleHaloLightBlue)',
  blue: 'url(#novaSparkleHaloBlue)',
};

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
      {/* Shared pre-baked theme-colored glow halos (zero CSS drop-shadow filter cost) */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <radialGradient id="novaSparkleHaloSilver" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e2ebff" stopOpacity="0.62" />
            <stop offset="50%" stopColor="#9ebbff" stopOpacity="0.20" />
            <stop offset="100%" stopColor="#9ebbff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="novaSparkleHaloLightBlue" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a6dcff" stopOpacity="0.64" />
            <stop offset="50%" stopColor="#5cb8ff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#5cb8ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="novaSparkleHaloBlue" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#72bfff" stopOpacity="0.64" />
            <stop offset="50%" stopColor="#3c82ff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#3c82ff" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {SPARKLES.map((sp) => {
        const tone = sp.tone ?? 'silver';
        return (
          <span
            key={sp.id}
            className={`nova-sparkle-wrap nova-sparkle-wrap--${sp.kind}${
              sp.mobileVisible ? '' : ' nova-sparkle-desktop-only'
            }`}
            style={{
              left: `${sp.x}%`,
              top: `${sp.y}%`,
              width: `${sp.kind === 'star' ? Math.round(sp.size * 1.5) : sp.size}px`,
              height: `${sp.kind === 'star' ? Math.round(sp.size * 1.5) : sp.size}px`,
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
                <circle cx="12" cy="12" r="16" fill={HALO_ID[tone]} />
                <path
                  d="M12 0.5C12.35 7.9 16.1 11.65 23.5 12C16.1 12.35 12.35 16.1 12 23.5C11.65 16.1 7.9 12.35 0.5 12C7.9 11.65 11.65 7.9 12 0.5Z"
                  fill={STAR_FILL[tone]}
                />
              </svg>
            ) : (
              <span
                className={`nova-sparkle-dot nova-sparkle-dot--${tone}`}
                style={{
                  animationDuration: `${sp.twinkleDuration}s`,
                  animationDelay: `${sp.appearDelay + sp.twinkleDelay}s`,
                  ['--sp-peak' as string]: sp.peakOpacity,
                }}
              />
            )}
          </span>
        );
      })}
    </div>
  );
}
