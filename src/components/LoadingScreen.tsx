import { useEffect, useRef, useState } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

const MIN_LOAD_MS = 2500;
const MAX_WAIT_MS = 3800;
const HOLD_AT_100_MS = 150;
const EXIT_DURATION_MS = 860;

const PRELOAD_IMAGES = [
  '/avatar-mascot.webp',
  '/zeno-rose.webp',
  '/zeno-fishing-poster.webp',
];

function preloadCoreAssets(): Promise<void> {
  const fontPromise = document.fonts ? document.fonts.ready.then(() => undefined) : Promise.resolve();

  const imgPromises = PRELOAD_IMAGES.map(
    (src) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = src;
      }),
  );

  // Warm up hero flying robot video metadata so playback is ready when hero starts
  const videoWarmup = new Promise<void>((resolve) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    v.onloadedmetadata = () => resolve();
    v.onerror = () => resolve();
    v.src = '/robot-loop-30.webm';
  });

  const timeoutPromise = new Promise<void>((resolve) => {
    window.setTimeout(resolve, MAX_WAIT_MS);
  });

  return Promise.race([
    Promise.all([fontPromise, ...imgPromises, videoWarmup]).then(() => undefined),
    timeoutPromise,
  ]);
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'exiting'>('loading');
  const videoRef = useRef<HTMLVideoElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      void vid.play().catch(() => {});
    }

    let cancelled = false;
    let assetsDone = false;
    let rafId = 0;
    let holdTimer: number | undefined;
    let exitTimer: number | undefined;

    void preloadCoreAssets().then(() => {
      assetsDone = true;
    });

    const startTime = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const linearT = Math.min(1, elapsed / MIN_LOAD_MS);
      // Smooth ease-in-out curve so progress feels alive and deliberate across 4 segments
      const eased =
        linearT < 0.5
          ? 2 * linearT * linearT
          : 1 - Math.pow(-2 * linearT + 2, 2) / 2;

      let pct = eased * 100;

      // Hold gently at 96% if assets are still loading beyond MIN_LOAD_MS (until MAX_WAIT_MS)
      if (!assetsDone && elapsed < MAX_WAIT_MS) {
        pct = Math.min(pct, 96);
      }

      if (pct >= 99.6 && (assetsDone || elapsed >= MAX_WAIT_MS)) {
        setProgress(100);
        holdTimer = window.setTimeout(() => {
          if (cancelled) return;
          setPhase('exiting');
          exitTimer = window.setTimeout(() => {
            if (!cancelled) onCompleteRef.current();
          }, EXIT_DURATION_MS);
        }, HOLD_AT_100_MS);
        return;
      }

      setProgress(pct);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (holdTimer !== undefined) window.clearTimeout(holdTimer);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, []);

  const displayPct = Math.min(100, Math.round(progress));
  const segments = [0, 1, 2, 3];

  return (
    <div
      className={`nova-loader${phase === 'exiting' ? ' is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Loading Nova Blaze ${displayPct}%`}
    >
      <div className="nova-loader-dock">
        {/* Walking ZENO gliding across the top of the 4-bar track */}
        <div className="nova-loader-runner-track" aria-hidden="true">
          <div
            className="nova-loader-runner-pos"
            style={{ left: `${Math.min(96, Math.max(4, progress))}%` }}
          >
            <video
              ref={videoRef}
              className="nova-loader-runner-video"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
            >
              <source src="/robot4-walk-loop-web-lite.webm" type="video/webm" />
            </video>
          </div>
        </div>

        {/* 4 segmented bars (each 25% of total progress) */}
        <div className="nova-loader-bars" aria-hidden="true">
          {segments.map((idx) => {
            const segFill = Math.max(0, Math.min(1, (progress - idx * 25) / 25));
            const isFull = segFill >= 0.999;
            return (
              <div
                key={idx}
                className={`nova-loader-seg${isFull ? ' is-full' : ''}`}
                style={{ ['--bar-delay' as string]: `${(0.08 + idx * 0.095).toFixed(3)}s` }}
              >
                <span
                  className="nova-loader-seg-fill"
                  style={{ transform: `scaleX(${segFill.toFixed(4)})` }}
                />
              </div>
            );
          })}
        </div>

        {/* Left: animated loading.... text | Right: Orbitron percentage */}
        <div className="nova-loader-meta">
          <span className="nova-loader-label">
            <span>LOADING</span>
            <span className="nova-loader-dots" aria-hidden="true">
              <span>.</span>
              <span>.</span>
              <span>.</span>
              <span>.</span>
            </span>
          </span>
          <span className="nova-loader-pct">{String(displayPct).padStart(2, '0')}%</span>
        </div>
      </div>
    </div>
  );
}
