import { useEffect, useRef } from 'react';
import { AlphaVideo } from './AlphaVideo';
import { NovaBlazeTitle } from './NovaBlazeTitle';
import { NovaLogo } from './NovaLogo';

const MARQUEE_WORDS = ['HANGOUT', 'CHAT', 'PLAY', 'CHILL', 'ENJOY'];

function MarqueeSequence({ prefix }: { prefix: string }) {
  return (
    <div className="nova-marquee-group" aria-hidden={prefix === 'dup'}>
      {[0, 1].map((repeatIdx) =>
        MARQUEE_WORDS.map((word) => (
          <div className="nova-marquee-item" key={`${prefix}-${repeatIdx}-${word}`}>
            <NovaLogo className="nova-marquee-logo" />
            <span className="nova-marquee-word">{word}</span>
          </div>
        )),
      )}
    </div>
  );
}

export function NovaMarquee() {
  return (
    <div className="nova-marquee nova-marquee--standalone" aria-label="Hangout, chat, play, chill, enjoy">
      <div className="nova-marquee-track">
        <MarqueeSequence prefix="main" />
        <MarqueeSequence prefix="dup" />
      </div>
    </div>
  );
}

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const floaterRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const floater = floaterRef.current;
    const vid = videoRef.current;
    if (!hero || !floater || !vid) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    let heroInView = true;
    let floaterInView = false;
    let flightStarted = false;

    const syncPlay = () => {
      if (heroInView && floaterInView && flightStarted && !document.hidden) {
        void vid.play().catch(() => {});
      } else if (!vid.paused) {
        vid.pause();
      }
    };

    const skipIntro = Boolean(hero.closest('.nova-skip-intro'));
    const startTimer = window.setTimeout(() => {
      flightStarted = true;
      syncPlay();
    }, skipIntro ? 350 : 4800);

    const heroObserver = new IntersectionObserver(
      (entries) => {
        heroInView = Boolean(entries[0]?.isIntersecting);
        syncPlay();
      },
      { rootMargin: '0px' },
    );
    heroObserver.observe(hero);

    const floaterObserver = new IntersectionObserver(
      (entries) => {
        floaterInView = Boolean(entries[0]?.isIntersecting);
        syncPlay();
      },
      { rootMargin: '160px' },
    );
    floaterObserver.observe(floater);

    const onVisChange = () => syncPlay();
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      window.clearTimeout(startTimer);
      heroObserver.disconnect();
      floaterObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisChange);
      vid.pause();
    };
  }, []);

  const handleScrollDown = () => {
    window.scrollBy({
      top: window.innerHeight,
      behavior: 'smooth',
    });
  };

  return (
    <section id="hero" ref={heroRef} className="nova-hero">
      <div className="nova-hero-spacer" aria-hidden="true" />

      <div className="nova-hero-floater" ref={floaterRef} aria-hidden="true">
        <AlphaVideo
          ref={videoRef}
          className="nova-hero-floater-video"
          webmSrc="/robot-loop-30.webm"
          alphaMp4Src="/robot-loop-30-alpha.mp4"
          poster="/zeno-float-poster.webp"
          width={320}
          height={306}
          loop
          preload="none"
        />
      </div>

      <div className="nova-hero-center">
        <h1 className="nova-hero-title" aria-label="Nova Blaze">
          <NovaBlazeTitle className="nova-hero-svg" />
        </h1>

        <p className="nova-hero-subtext">
          <span>One of the largest and most active gaming</span>
          <span>communities on Plato Chat.</span>
        </p>

        <p className="nova-hero-powered">
          powered by <strong>ZENO.</strong>
        </p>

        <a
          href="https://platoapp.com/link/25hurg2omgs2y"
          target="_blank"
          rel="noopener noreferrer"
          className="nova-hero-cta"
        >
          <span>Join Now</span>
          <svg
            className="nova-hero-cta-arrow"
            width="17"
            height="17"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M4.5 13.5L13.5 4.5M13.5 4.5H6M13.5 4.5V12"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>

      <div className="nova-hero-bottom">
        <button
          type="button"
          className="nova-scroll-badge"
          onClick={handleScrollDown}
          aria-label="Scroll down"
        >
          <svg
            className="nova-scroll-ring"
            viewBox="0 0 100 100"
            width="100"
            height="100"
            aria-hidden="true"
          >
            <defs>
              <path
                id="novaScrollCirclePath"
                d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
              />
            </defs>
            <text className="nova-scroll-ring-text">
              <textPath
                href="#novaScrollCirclePath"
                startOffset="0%"
                textLength="232"
                lengthAdjust="spacing"
              >
                SCROLL DOWN • SCROLL DOWN •{' '}
              </textPath>
            </text>
          </svg>

          <svg
            className="nova-scroll-arrow"
            width="22"
            height="26"
            viewBox="0 0 22 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M11 3V22M11 22L4.5 15.5M11 22L17.5 15.5"
              stroke="white"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
    </section>
  );
}
