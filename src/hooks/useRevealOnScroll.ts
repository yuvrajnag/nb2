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

  useEffect(() => {
    const node = ref.current;
    if (!node || isVisible) return;

    let timerId: number | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          if (delayMs > 0) {
            timerId = window.setTimeout(() => setIsVisible(true), delayMs);
          } else {
            setIsVisible(true);
          }
          observer.disconnect();
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [delayMs, isVisible, rootMargin, threshold]);

  return { ref, isVisible };
}
