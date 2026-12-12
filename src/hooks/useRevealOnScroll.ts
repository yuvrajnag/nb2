import { useEffect, useRef, useState } from 'react';

interface RevealOptions {
  threshold?: number;
  rootMargin?: string;
  delayMs?: number;
}

export function useRevealOnScroll<T extends HTMLElement>({
  threshold = 0.3,
  rootMargin = '0px 0px -8% 0px',
  delayMs = 0,
}: RevealOptions = {}) {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    let timerId: number | undefined;
    let revealed = false;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const intersecting = Boolean(entry?.isIntersecting);
        setInView(intersecting);

        if (intersecting && !revealed) {
          revealed = true;
          if (delayMs > 0) {
            timerId = window.setTimeout(() => setIsVisible(true), delayMs);
          } else {
            setIsVisible(true);
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [delayMs, rootMargin, threshold]);

  return { ref, isVisible, inView };
}
