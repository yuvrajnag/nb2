import { useEffect, useRef } from 'react';

type SparkleTone = 'white' | 'cyan' | 'violet' | 'gold';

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

/* Carefully placed in open galaxy sky & outer margins so no sparkle overlaps
   NOVA BLAZE, subtext, Join Now, SCROLL DOWN, marquee, or card text.
   28 balanced sparkles render on mobile (< 768px); all 54 render on tablet/desktop. */
const SPARKLES: SparkleSpec[] = [
  // Upper Hero deep galaxy sky (above NOVA BLAZE) & outer side flanks
  { id: 'sp-1', x: 12, y: 2.9, size: 21, kind: 'star', tone: 'white', appearDelay: 3.74, twinkleDuration: 4.5, twinkleDelay: 0.2, peakOpacity: 0.92, mobileVisible: true },
  { id: 'sp-2', x: 86, y: 4.1, size: 17, kind: 'star', tone: 'cyan', appearDelay: 3.86, twinkleDuration: 5.1, twinkleDelay: 1.0, peakOpacity: 0.88, mobileVisible: true },
  { id: 'sp-3', x: 47, y: 1.9, size: 12, kind: 'star', tone: 'violet', appearDelay: 3.80, twinkleDuration: 4.7, twinkleDelay: 1.7, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-4', x: 26, y: 5.2, size: 10, kind: 'star', tone: 'cyan', appearDelay: 3.92, twinkleDuration: 3.9, twinkleDelay: 0.4, peakOpacity: 0.78, mobileVisible: true },
  { id: 'sp-5', x: 69, y: 5.6, size: 13, kind: 'star', tone: 'white', appearDelay: 4.00, twinkleDuration: 4.9, twinkleDelay: 1.4, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-6', x: 6, y: 7.4, size: 9, kind: 'star', tone: 'violet', appearDelay: 3.98, twinkleDuration: 4.2, twinkleDelay: 0.7, peakOpacity: 0.76, mobileVisible: true },
  { id: 'sp-7', x: 90, y: 6.4, size: 11, kind: 'star', tone: 'gold', appearDelay: 4.08, twinkleDuration: 5.3, twinkleDelay: 0.8, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-8', x: 34, y: 3.6, size: 4, kind: 'dot', tone: 'white', appearDelay: 3.88, twinkleDuration: 4.1, twinkleDelay: 1.1, peakOpacity: 0.74, mobileVisible: true },
  { id: 'sp-9', x: 62, y: 2.7, size: 3.5, kind: 'dot', tone: 'cyan', appearDelay: 4.02, twinkleDuration: 4.6, twinkleDelay: 0.3, peakOpacity: 0.72, mobileVisible: true },
  { id: 'sp-10', x: 7, y: 15.6, size: 14, kind: 'star', tone: 'cyan', appearDelay: 4.18, twinkleDuration: 4.4, twinkleDelay: 1.5, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-11', x: 92, y: 14.8, size: 12, kind: 'star', tone: 'white', appearDelay: 4.12, twinkleDuration: 4.7, twinkleDelay: 2.1, peakOpacity: 0.8, mobileVisible: true },
  { id: 'sp-12', x: 18, y: 1.7, size: 3.5, kind: 'dot', tone: 'violet', appearDelay: 3.84, twinkleDuration: 4.3, twinkleDelay: 1.9, peakOpacity: 0.68 },
  { id: 'sp-13', x: 78, y: 2.3, size: 9, kind: 'star', tone: 'white', appearDelay: 3.94, twinkleDuration: 4.8, twinkleDelay: 0.6, peakOpacity: 0.76 },
  { id: 'sp-14', x: 15, y: 10.6, size: 11, kind: 'star', tone: 'violet', appearDelay: 4.10, twinkleDuration: 5.0, twinkleDelay: 1.3, peakOpacity: 0.78 },
  { id: 'sp-15', x: 85, y: 10.8, size: 15, kind: 'star', tone: 'cyan', appearDelay: 4.16, twinkleDuration: 4.6, twinkleDelay: 0.9, peakOpacity: 0.82 },

  // Open lower Hero galaxy flanking Join Now & above Marquee (clear of SCROLL DOWN & PLAY)
  { id: 'sp-16', x: 13, y: 20.6, size: 19, kind: 'star', tone: 'white', appearDelay: 4.26, twinkleDuration: 5.0, twinkleDelay: 0.4, peakOpacity: 0.9, mobileVisible: true },
  { id: 'sp-17', x: 84, y: 17.5, size: 14, kind: 'star', tone: 'violet', appearDelay: 4.32, twinkleDuration: 4.7, twinkleDelay: 2.0, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-18', x: 35, y: 19.6, size: 11, kind: 'star', tone: 'cyan', appearDelay: 4.38, twinkleDuration: 4.2, twinkleDelay: 1.3, peakOpacity: 0.8, mobileVisible: true },
  { id: 'sp-19', x: 56, y: 20.8, size: 9, kind: 'star', tone: 'gold', appearDelay: 4.44, twinkleDuration: 4.9, twinkleDelay: 0.9, peakOpacity: 0.78, mobileVisible: true },
  { id: 'sp-20', x: 24, y: 17.8, size: 4, kind: 'dot', tone: 'cyan', appearDelay: 4.22, twinkleDuration: 3.9, twinkleDelay: 2.2, peakOpacity: 0.72, mobileVisible: true },
  { id: 'sp-21', x: 68, y: 18.6, size: 3.5, kind: 'dot', tone: 'white', appearDelay: 4.34, twinkleDuration: 4.4, twinkleDelay: 0.5, peakOpacity: 0.7, mobileVisible: true },
  { id: 'sp-22', x: 6, y: 18.4, size: 4, kind: 'dot', tone: 'violet', appearDelay: 4.28, twinkleDuration: 4.1, twinkleDelay: 1.7, peakOpacity: 0.68 },
  { id: 'sp-23', x: 92, y: 19.2, size: 10, kind: 'star', tone: 'cyan', appearDelay: 4.40, twinkleDuration: 4.5, twinkleDelay: 1.1, peakOpacity: 0.78 },
  { id: 'sp-24', x: 46, y: 21.8, size: 3.5, kind: 'dot', tone: 'violet', appearDelay: 4.46, twinkleDuration: 4.7, twinkleDelay: 1.5, peakOpacity: 0.66 },

  // Cards & Explore outer edges (clear of card borders on mobile & wide open flanks on desktop)
  { id: 'sp-25', x: 2.6, y: 29.0, size: 13, kind: 'star', tone: 'cyan', appearDelay: 4.12, twinkleDuration: 4.8, twinkleDelay: 0.5, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-26', x: 97.2, y: 34.0, size: 16, kind: 'star', tone: 'white', appearDelay: 4.24, twinkleDuration: 5.5, twinkleDelay: 1.6, peakOpacity: 0.86, mobileVisible: true },
  { id: 'sp-27', x: 2.6, y: 40.4, size: 14, kind: 'star', tone: 'white', appearDelay: 4.32, twinkleDuration: 5.1, twinkleDelay: 0.3, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-28', x: 97.2, y: 44.2, size: 11, kind: 'star', tone: 'violet', appearDelay: 4.18, twinkleDuration: 4.4, twinkleDelay: 1.2, peakOpacity: 0.78, mobileVisible: true },
  { id: 'sp-29', x: 2.6, y: 49.4, size: 12, kind: 'star', tone: 'gold', appearDelay: 4.40, twinkleDuration: 4.1, twinkleDelay: 2.4, peakOpacity: 0.8, mobileVisible: true },
  { id: 'sp-30', x: 97.2, y: 52.8, size: 15, kind: 'star', tone: 'cyan', appearDelay: 4.28, twinkleDuration: 5.3, twinkleDelay: 0.7, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-31', x: 14, y: 27.6, size: 11, kind: 'star', tone: 'violet', appearDelay: 4.16, twinkleDuration: 4.5, twinkleDelay: 1.8, peakOpacity: 0.76 },
  { id: 'sp-32', x: 86, y: 28.0, size: 12, kind: 'star', tone: 'white', appearDelay: 4.22, twinkleDuration: 4.6, twinkleDelay: 0.9, peakOpacity: 0.78 },
  { id: 'sp-33', x: 11, y: 36.2, size: 14, kind: 'star', tone: 'cyan', appearDelay: 4.30, twinkleDuration: 4.9, twinkleDelay: 2.0, peakOpacity: 0.8 },
  { id: 'sp-34', x: 89, y: 39.2, size: 10, kind: 'star', tone: 'gold', appearDelay: 4.36, twinkleDuration: 4.3, twinkleDelay: 0.4, peakOpacity: 0.76 },
  { id: 'sp-35', x: 12, y: 46.8, size: 4, kind: 'dot', tone: 'white', appearDelay: 4.38, twinkleDuration: 4.2, twinkleDelay: 1.4, peakOpacity: 0.66 },
  { id: 'sp-36', x: 88, y: 48.6, size: 13, kind: 'star', tone: 'violet', appearDelay: 4.42, twinkleDuration: 5.0, twinkleDelay: 1.9, peakOpacity: 0.78 },

  // Rep Nova Blaze & FAQ outer margins (clear of headings & questions)
  { id: 'sp-37', x: 4.2, y: 58.6, size: 15, kind: 'star', tone: 'white', appearDelay: 4.22, twinkleDuration: 5.0, twinkleDelay: 1.0, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-38', x: 95.6, y: 61.6, size: 13, kind: 'star', tone: 'cyan', appearDelay: 4.38, twinkleDuration: 4.3, twinkleDelay: 2.1, peakOpacity: 0.8, mobileVisible: true },
  { id: 'sp-39', x: 4.2, y: 69.6, size: 16, kind: 'star', tone: 'violet', appearDelay: 4.30, twinkleDuration: 5.6, twinkleDelay: 1.4, peakOpacity: 0.84, mobileVisible: true },
  { id: 'sp-40', x: 95.4, y: 74.0, size: 12, kind: 'star', tone: 'white', appearDelay: 4.16, twinkleDuration: 4.5, twinkleDelay: 2.3, peakOpacity: 0.78 },
  { id: 'sp-41', x: 4.8, y: 78.6, size: 11, kind: 'star', tone: 'cyan', appearDelay: 4.24, twinkleDuration: 5.1, twinkleDelay: 1.9, peakOpacity: 0.78, mobileVisible: true },
  { id: 'sp-42', x: 94.8, y: 80.2, size: 15, kind: 'star', tone: 'white', appearDelay: 4.36, twinkleDuration: 4.9, twinkleDelay: 0.6, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-43', x: 14, y: 64.6, size: 10, kind: 'star', tone: 'gold', appearDelay: 4.18, twinkleDuration: 4.4, twinkleDelay: 1.5, peakOpacity: 0.74 },
  { id: 'sp-44', x: 86, y: 66.8, size: 12, kind: 'star', tone: 'violet', appearDelay: 4.28, twinkleDuration: 4.7, twinkleDelay: 0.5, peakOpacity: 0.76 },
  { id: 'sp-45', x: 88, y: 56.2, size: 4, kind: 'dot', tone: 'cyan', appearDelay: 4.26, twinkleDuration: 4.4, twinkleDelay: 0.8, peakOpacity: 0.66 },

  // Footer open sky flanking heading & ZENO
  { id: 'sp-46', x: 9, y: 84.8, size: 18, kind: 'star', tone: 'white', appearDelay: 4.28, twinkleDuration: 5.4, twinkleDelay: 1.3, peakOpacity: 0.86, mobileVisible: true },
  { id: 'sp-47', x: 91, y: 86.2, size: 15, kind: 'star', tone: 'cyan', appearDelay: 4.42, twinkleDuration: 4.4, twinkleDelay: 2.0, peakOpacity: 0.82, mobileVisible: true },
  { id: 'sp-48', x: 22, y: 83.2, size: 9, kind: 'star', tone: 'violet', appearDelay: 4.22, twinkleDuration: 4.2, twinkleDelay: 0.5, peakOpacity: 0.74 },
  { id: 'sp-49', x: 78, y: 83.6, size: 10, kind: 'star', tone: 'gold', appearDelay: 4.34, twinkleDuration: 4.8, twinkleDelay: 1.7, peakOpacity: 0.76 },
  { id: 'sp-50', x: 13, y: 89.8, size: 12, kind: 'star', tone: 'cyan', appearDelay: 4.18, twinkleDuration: 4.0, twinkleDelay: 0.7, peakOpacity: 0.78, mobileVisible: true },
  { id: 'sp-51', x: 87, y: 90.8, size: 13, kind: 'star', tone: 'white', appearDelay: 4.48, twinkleDuration: 4.7, twinkleDelay: 1.5, peakOpacity: 0.8, mobileVisible: true },
  { id: 'sp-52', x: 7, y: 93.4, size: 4, kind: 'dot', tone: 'white', appearDelay: 4.34, twinkleDuration: 3.9, twinkleDelay: 2.2, peakOpacity: 0.66 },
  { id: 'sp-53', x: 93, y: 94.0, size: 4, kind: 'dot', tone: 'cyan', appearDelay: 4.4, twinkleDuration: 4.3, twinkleDelay: 1.1, peakOpacity: 0.66 },
  { id: 'sp-54', x: 26, y: 91.6, size: 3.5, kind: 'dot', tone: 'violet', appearDelay: 4.46, twinkleDuration: 4.5, twinkleDelay: 0.3, peakOpacity: 0.62 },
];

const STAR_FILL: Record<SparkleTone, string> = {
  white: '#FFFFFF',
  cyan: '#C8FAFF',
  violet: '#EFE4FF',
  gold: '#FFF5D4',
};

const HALO_ID: Record<SparkleTone, string> = {
  white: 'url(#novaSparkleHaloWhite)',
  cyan: 'url(#novaSparkleHaloCyan)',
  violet: 'url(#novaSparkleHaloViolet)',
  gold: 'url(#novaSparkleHaloGold)',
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
      {/* Shared pre-baked galaxy glow halos (zero CSS drop-shadow filter cost) */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <radialGradient id="novaSparkleHaloWhite" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#dceaff" stopOpacity="0.64" />
            <stop offset="50%" stopColor="#9ec2ff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#9ec2ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="novaSparkleHaloCyan" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8ef7ff" stopOpacity="0.68" />
            <stop offset="50%" stopColor="#48d4ff" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#48d4ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="novaSparkleHaloViolet" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e0c2ff" stopOpacity="0.64" />
            <stop offset="50%" stopColor="#a674ff" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#a674ff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="novaSparkleHaloGold" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffeaa8" stopOpacity="0.62" />
            <stop offset="50%" stopColor="#ffc966" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ffc966" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      {SPARKLES.map((sp) => {
        const tone = sp.tone ?? 'white';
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
