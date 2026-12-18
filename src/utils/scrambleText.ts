import { useEffect, useState } from 'react';

const GLYPHS = '/@$%&*#!?+=<>~01';

/**
 * Decodes `target` letter-by-letter from sci-fi gibberish (`/@$%&...`) into the final string.
 * Re-runs cleanly whenever `target` changes or `active` flips to true.
 */
export function useScrambleText(
  target: string,
  active: boolean,
  options?: { delayMs?: number; stepMs?: number; cyclesPerChar?: number },
): string {
  const delayMs = options?.delayMs ?? 0;
  const stepMs = options?.stepMs ?? 28;
  const cyclesPerChar = options?.cyclesPerChar ?? 3;
  const [text, setText] = useState(active ? '' : '');

  useEffect(() => {
    if (!active) {
      setText('');
      return;
    }

    let cancelled = false;
    let intervalId: number | undefined;
    let frame = 0;
    const totalFrames = target.length * cyclesPerChar + 2;

    const startTimer = window.setTimeout(() => {
      if (cancelled) return;
      intervalId = window.setInterval(() => {
        if (cancelled) return;
        frame++;
        const lockedCount = Math.floor(frame / cyclesPerChar);
        let out = '';
        for (let i = 0; i < target.length; i++) {
          const ch = target[i];
          if (ch === ' ') {
            out += ' ';
          } else if (i < lockedCount) {
            out += ch;
          } else if (i < lockedCount + 4) {
            out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
          } else {
            out += GLYPHS[(i * 7 + frame) % GLYPHS.length];
          }
        }
        setText(out);

        if (frame >= totalFrames) {
          setText(target);
          if (intervalId !== undefined) window.clearInterval(intervalId);
        }
      }, stepMs);
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(startTimer);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [target, active, delayMs, stepMs, cyclesPerChar]);

  return text;
}
