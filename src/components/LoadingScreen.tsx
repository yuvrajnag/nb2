import { useEffect, useRef, useState } from 'react';
import { AlphaVideo, needsStackedAlphaVideo } from './AlphaVideo';

interface LoadingScreenProps {
  onComplete: () => void;
}

/* 4-stage choreographed bar schedule after initial 380ms smooth galaxy + dock entrance */
const START_LEAD_MS = 380;
const BAR_STAGES = [
  { start: START_LEAD_MS, fillEnd: START_LEAD_MS + 880, holdEnd: START_LEAD_MS + 1180, from: 0, to: 25, label: 'IGNITION' },
  { start: START_LEAD_MS + 1180, fillEnd: START_LEAD_MS + 2060, holdEnd: START_LEAD_MS + 2360, from: 25, to: 50, label: 'CALIBRATING' },
  { start: START_LEAD_MS + 2360, fillEnd: START_LEAD_MS + 3280, holdEnd: START_LEAD_MS + 3600, from: 50, to: 75, label: 'SYNCING' },
  { start: START_LEAD_MS + 3600, fillEnd: START_LEAD_MS + 4520, holdEnd: START_LEAD_MS + 4860, from: 75, to: 100, label: 'LOCKED' },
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
  if (elapsed < START_LEAD_MS) {
    return { pct: 0, stageIdx: 0 };
  }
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
  const [dockReady, setDockReady] = useState(false);
  const [runnerVisible, setRunnerVisible] = useState(false);
  const [phase, setPhase] = useState<'loading' | 'exiting'>('loading');
  const videoRef = useRef<HTMLVideoElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const activeBuzzword = BAR_STAGES[stageIdx].label;

  useEffect(() => {
    const vid = videoRef.current;
    let fallbackRunnerTimer: number | undefined;

    const revealRunner = () => setRunnerVisible(true);

    if (vid) {
      vid.addEventListener('playing', revealRunner, { once: true });
      vid.addEventListener('canplay', revealRunner, { once: true });
      void vid.play().catch(() => {});
    }
    // Smooth dock entrance right after galaxy starts fading in from pure black
    const dockTimer = window.setTimeout(() => setDockReady(true), 120);
    fallbackRunnerTimer = window.setTimeout(revealRunner, 420);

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
      window.clearTimeout(dockTimer);
      window.clearTimeout(fallbackRunnerTimer);
      if (vid) {
        vid.removeEventListener('playing', revealRunner);
        vid.removeEventListener('canplay', revealRunner);
      }
      if (rafId) window.cancelAnimationFrame(rafId);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, []);

  const displayPct = Math.min(100, Math.round(progress));
  const segments = [0, 1, 2, 3];
  const runnerLeft = Math.min(96, Math.max(4, progress));

  return (
    <div
      className={`nova-loader${dockReady ? ' is-ready' : ''}${phase === 'exiting' ? ' is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`${activeBuzzword} ${displayPct}%`}
    >
      <div className="nova-loader-dock">
        {/* Walking ZENO fades in cleanly once playing and strides right off-screen at 100% */}
        <div className="nova-loader-runner-track" aria-hidden="true">
          <div
            className={`nova-loader-runner-pos${runnerVisible ? ' is-visible' : ''}`}
            style={{ left: `${runnerLeft}%` }}
          >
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

        {/* 4 sharp borderless white-fill segmented bars */}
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

        {/* Left: single sci-fi buzzword | Right: Orbitron percentage */}
        <div className="nova-loader-meta">
          <span className="nova-loader-label">
            <i className="nova-loader-pulse" aria-hidden="true" />
            <span key={activeBuzzword} className="nova-loader-word">
              {activeBuzzword}
            </span>
          </span>
          <span className="nova-loader-pct">{String(displayPct).padStart(2, '0')}%</span>
        </div>
      </div>
    </div>
  );
}
