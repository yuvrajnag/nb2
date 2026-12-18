import { useEffect, useRef, useState } from 'react';
import { useScrambleText } from '../utils/scrambleText';
import { AlphaVideo, needsStackedAlphaVideo } from './AlphaVideo';

interface LoadingScreenProps {
  onComplete: () => void;
}

/* Deliberate choreographed 4-bar schedule (ms):
   each 25% bar fills smoothly, then holds briefly before the next bar starts. */
const BAR_STAGES = [
  { start: 0, fillEnd: 880, holdEnd: 1180, from: 0, to: 25, label: 'INITIALIZING WARP CORE' },
  { start: 1180, fillEnd: 2060, holdEnd: 2360, from: 25, to: 50, label: 'CALIBRATING STAR MAP' },
  { start: 2360, fillEnd: 3280, holdEnd: 3600, from: 50, to: 75, label: 'SYNCING ZENO SYSTEMS' },
  { start: 3600, fillEnd: 4520, holdEnd: 4860, from: 75, to: 100, label: 'LOCKING NOVA BLAZE' },
] as const;

const TOTAL_LOAD_MS = BAR_STAGES[BAR_STAGES.length - 1].holdEnd;
const EXIT_DURATION_MS = 1020;

const PRELOAD_IMAGES = [
  '/cockpit.webp',
  '/avatar-mascot.webp',
  '/zeno-rose.webp',
  '/zeno-walk-poster.webp',
  '/zeno-footer-still.png',
];

function warmCoreAssets() {
  for (const src of PRELOAD_IMAGES) {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
  }
  const v = document.createElement('video');
  v.preload = 'metadata';
  v.muted = true;
  v.src = needsStackedAlphaVideo() ? '/robot-loop-30-alpha.mp4' : '/robot-loop-30.webm';
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function sampleChoreographedProgress(elapsed: number): { pct: number; stageIdx: number } {
  for (let i = 0; i < BAR_STAGES.length; i++) {
    const stage = BAR_STAGES[i];
    if (elapsed < stage.fillEnd) {
      const t = Math.max(0, Math.min(1, (elapsed - stage.start) / (stage.fillEnd - stage.start)));
      return { pct: stage.from + (stage.to - stage.from) * easeOutCubic(t), stageIdx: i };
    }
    if (elapsed < stage.holdEnd) {
      return { pct: stage.to, stageIdx: i };
    }
  }
  return { pct: 100, stageIdx: BAR_STAGES.length - 1 };
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [stageIdx, setStageIdx] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'exiting'>('loading');
  const videoRef = useRef<HTMLVideoElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const activeBuzzword = BAR_STAGES[stageIdx].label;
  const decodedBuzzword = useScrambleText(activeBuzzword, true, {
    delayMs: 0,
    stepMs: 22,
    cyclesPerChar: 2,
  });

  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      void vid.play().catch(() => {});
    }

    warmCoreAssets();

    let cancelled = false;
    let rafId = 0;
    let exitTimer: number | undefined;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const sample = sampleChoreographedProgress(elapsed);
      setProgress(sample.pct);
      setStageIdx((prev) => (prev === sample.stageIdx ? prev : sample.stageIdx));

      if (elapsed >= TOTAL_LOAD_MS) {
        setProgress(100);
        setStageIdx(BAR_STAGES.length - 1);
        setPhase('exiting');
        exitTimer = window.setTimeout(() => {
          if (!cancelled) onCompleteRef.current();
        }, EXIT_DURATION_MS);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, []);

  const displayPct = Math.min(100, Math.round(progress));
  const segments = [0, 1, 2, 3];
  const runnerLeft = Math.min(96, Math.max(4, progress));

  return (
    <div
      className={`nova-loader${phase === 'exiting' ? ' is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`${activeBuzzword} ${displayPct}%`}
    >
      <div className="nova-loader-dock">
        {/* Walking ZENO strides across the 4 sharp bars and walks straight off-screen at 100% */}
        <div className="nova-loader-runner-track" aria-hidden="true">
          <div className="nova-loader-runner-pos" style={{ left: `${runnerLeft}%` }}>
            <AlphaVideo
              ref={videoRef}
              className="nova-loader-runner-video"
              webmSrc="/robot4-walk-loop-web-lite.webm"
              alphaMp4Src="/robot4-walk-loop-web-lite-alpha.mp4"
              poster="/zeno-walk-poster.webp"
              width={360}
              height={522}
              autoPlay
              loop
              preload="auto"
            />
          </div>
        </div>

        {/* 4 sharp sci-fi segmented bars (each 25% of total progress, pure white fill) */}
        <div className="nova-loader-bars" aria-hidden="true">
          {segments.map((idx) => {
            const segFill = Math.max(0, Math.min(1, (progress - idx * 25) / 25));
            const isFull = segFill >= 0.999;
            return (
              <div
                key={idx}
                className={`nova-loader-seg${isFull ? ' is-full' : ''}`}
                style={{ ['--bar-delay' as string]: `${(0.12 + idx * 0.115).toFixed(3)}s` }}
              >
                <span
                  className="nova-loader-seg-fill"
                  style={{ transform: `scaleX(${segFill.toFixed(4)})` }}
                />
              </div>
            );
          })}
        </div>

        {/* Left: sci-fi decoded buzzword | Right: Orbitron percentage */}
        <div className="nova-loader-meta">
          <span className="nova-loader-label">
            <i className="nova-loader-pulse" aria-hidden="true" />
            <span>{decodedBuzzword || activeBuzzword}</span>
          </span>
          <span className="nova-loader-pct">{String(displayPct).padStart(2, '0')}%</span>
        </div>
      </div>
    </div>
  );
}
