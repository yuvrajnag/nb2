import { useEffect, useRef } from 'react';

interface RowRevealOptions {
  /** Re-run observation when list contents change (e.g., pagination/search). */
  resetKey?: string | number;
  /** Per-item stagger delay in ms when multiple rows enter viewport together. */
  staggerMs?: number;
  /** Cap total stagger in ms so fast scrolls stay snappy. */
  maxDelayMs?: number;
}

/**
 * Observes individual `[data-reveal-row]` children inside a container with one shared
 * IntersectionObserver and reveals each row one-by-one as it enters the viewport.
 */
export function useRowScrollReveal<T extends HTMLElement>({
  resetKey = '',
  staggerMs = 68,
  maxDelayMs = 420,
}: RowRevealOptions = {}) {
  const containerRef = useRef<T>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const rows = Array.from(container.querySelectorAll<HTMLElement>('[data-reveal-row]'));
    if (rows.length === 0) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      for (const row of rows) {
        row.style.transitionDelay = '0ms';
        row.classList.add('is-row-visible');
      }
      return;
    }

    const rowIndex = new Map<Element, number>();
    rows.forEach((row, idx) => {
      rowIndex.set(row, idx);
      row.classList.remove('is-row-visible');
      row.style.transitionDelay = '0ms';
    });

    // Track rolling wave timestamp so rows entering across consecutive scroll frames
    // still cascade smoothly one by one instead of colliding at 0ms.
    let nextWaveAt = 0;

    const io = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => (rowIndex.get(a.target) ?? 0) - (rowIndex.get(b.target) ?? 0));

        if (entering.length === 0) return;

        const now = performance.now();
        let cursor = Math.max(now, nextWaveAt);

        for (const entry of entering) {
          const el = entry.target as HTMLElement;
          const delay = Math.min(maxDelayMs, Math.max(0, Math.round(cursor - now)));
          el.style.transitionDelay = `${delay}ms`;
          el.classList.add('is-row-visible');
          io.unobserve(el);
          cursor += staggerMs;
        }

        nextWaveAt = Math.min(now + maxDelayMs, cursor);
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -4% 0px',
      },
    );

    rows.forEach((row) => io.observe(row));

    return () => io.disconnect();
  }, [resetKey, staggerMs, maxDelayMs]);

  return containerRef;
}
