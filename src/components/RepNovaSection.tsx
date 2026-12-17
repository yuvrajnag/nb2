import { useEffect, useRef, useState } from 'react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { AlphaVideo } from './AlphaVideo';
import { DriftCanvas } from './cards/DriftCanvas';

const OFFICIAL_BIO_TAG = '» NOVΛ ✧ BLAZΞ «';
const HEADING_TEXT = 'REP NOVA BLAZE';

const SUBTEXT_LINES = [
  'Get your self into nova blaze theme.',
  'Stand out across Plato — copy our',
  'official community bio tag and',
  'customize your matching Nova Blaze',
  'avatar frame.',
];

function BioTagArtwork({ pulseKey }: { pulseKey: number }) {
  return (
    <svg
      key={pulseKey}
      className="nova-rep-bio-svg"
      viewBox="0 0 571 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={OFFICIAL_BIO_TAG}
    >
      <defs>
        <linearGradient id="novaBioShineGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFF7D6" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <mask id="novaBioTextMask">
          <path d="M16 20H25L34 32L25 44H16L25 32L16 20Z" fill="#FFFFFF" />
          <path d="M30 20H39L48 32L39 44H30L39 32L30 20Z" fill="#FFFFFF" />
          <path d="M66 54V10H73.5L96.5 41.5V10H103.5V54H96L73 22.5V54H66Z" fill="#FFFFFF" />
          <ellipse cx="137" cy="32" rx="18" ry="19.2" stroke="#FFFFFF" strokeWidth="6.4" />
          <path d="M166 10H173.4L185 43.2L196.6 10H204L188.6 54H181.4L166 10Z" fill="#FFFFFF" />
          <path d="M209 54L224.4 10H231.6L247 54H239.6L228 20.8L216.4 54H209Z" fill="#FFFFFF" />
          <path
            d="M276 9C279 22 284 28 294 32C284 36 279 42 276 55C273 42 268 36 258 32C268 28 273 22 276 9Z"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M308 10H328.5C336.5 10 341.5 14.8 341.5 21.3C341.5 26 338.8 29.4 334.6 30.9C339.8 32.4 343 36.4 343 41.8C343 49.2 337.4 54 329 54H308V10ZM314.6 16.2V28.4H327.6C332.2 28.4 334.8 26 334.8 22.3C334.8 18.6 332.2 16.2 327.6 16.2H314.6ZM314.6 34.4V47.8H328.4C333.5 47.8 336.3 45.3 336.3 41.1C336.3 36.9 333.5 34.4 328.4 34.4H314.6Z"
            fill="#FFFFFF"
          />
          <path d="M353 10H359.6V47.6H382V54H353V10Z" fill="#FFFFFF" />
          <path d="M384 54L399.4 10H406.6L422 54H414.6L403 20.8L391.4 54H384Z" fill="#FFFFFF" />
          <path d="M429 10H462V15.8L437.6 47.6H462.5V54H428.5V48.2L452.9 16.4H429V10Z" fill="#FFFFFF" />
          <rect x="472" y="10" width="33" height="6.4" fill="#FFFFFF" />
          <rect x="472" y="28.8" width="33" height="6.4" fill="#FFFFFF" />
          <rect x="472" y="47.6" width="33" height="6.4" fill="#FFFFFF" />
          <path d="M541 20H532L523 32L532 44H541L532 32L541 20Z" fill="#FFFFFF" />
          <path d="M555 20H546L537 32L546 44H555L546 32L555 20Z" fill="#FFFFFF" />
        </mask>
      </defs>

      {/* » Left chevrons clamp in from left */}
      <g className="nova-bio-glyph nova-bio-chev-l" style={{ animationDelay: '2.28s' }}>
        <path d="M16 20H25L34 32L25 44H16L25 32L16 20Z" fill="#FFFFFF" />
        <path d="M30 20H39L48 32L39 44H30L39 32L30 20Z" fill="#FFFFFF" />
      </g>

      {/* NOVΛ radiates outward left from center star */}
      <g
        className="nova-bio-glyph nova-bio-rad-l"
        style={{ transformOrigin: '85px 32px', animationDelay: '2.16s' }}
      >
        <path d="M66 54V10H73.5L96.5 41.5V10H103.5V54H96L73 22.5V54H66Z" fill="#FFFFFF" />
      </g>
      <g
        className="nova-bio-glyph nova-bio-rad-l"
        style={{ transformOrigin: '137px 32px', animationDelay: '2.1s' }}
      >
        <ellipse cx="137" cy="32" rx="18" ry="19.2" stroke="#FFFFFF" strokeWidth="6.4" />
      </g>
      <g
        className="nova-bio-glyph nova-bio-rad-l"
        style={{ transformOrigin: '185px 32px', animationDelay: '2.04s' }}
      >
        <path d="M166 10H173.4L185 43.2L196.6 10H204L188.6 54H181.4L166 10Z" fill="#FFFFFF" />
      </g>
      <g
        className="nova-bio-glyph nova-bio-rad-l"
        style={{ transformOrigin: '228px 32px', animationDelay: '1.98s' }}
      >
        <path d="M209 54L224.4 10H231.6L247 54H239.6L228 20.8L216.4 54H209Z" fill="#FFFFFF" />
      </g>

      {/* ✧ Center star spins and blooms first */}
      <g
        className="nova-bio-glyph nova-bio-star"
        style={{ transformOrigin: '276px 32px', animationDelay: '1.86s' }}
      >
        <path
          d="M276 9C279 22 284 28 294 32C284 36 279 42 276 55C273 42 268 36 258 32C268 28 273 22 276 9Z"
          stroke="#FFFFFF"
          strokeWidth="4.2"
          strokeLinejoin="miter"
        />
      </g>

      {/* BLΛZΞ radiates outward right from center star */}
      <g
        className="nova-bio-glyph nova-bio-rad-r"
        style={{ transformOrigin: '325px 32px', animationDelay: '1.98s' }}
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M308 10H328.5C336.5 10 341.5 14.8 341.5 21.3C341.5 26 338.8 29.4 334.6 30.9C339.8 32.4 343 36.4 343 41.8C343 49.2 337.4 54 329 54H308V10ZM314.6 16.2V28.4H327.6C332.2 28.4 334.8 26 334.8 22.3C334.8 18.6 332.2 16.2 327.6 16.2H314.6ZM314.6 34.4V47.8H328.4C333.5 47.8 336.3 45.3 336.3 41.1C336.3 36.9 333.5 34.4 328.4 34.4H314.6Z"
          fill="#FFFFFF"
        />
      </g>
      <g
        className="nova-bio-glyph nova-bio-rad-r"
        style={{ transformOrigin: '367px 32px', animationDelay: '2.04s' }}
      >
        <path d="M353 10H359.6V47.6H382V54H353V10Z" fill="#FFFFFF" />
      </g>
      <g
        className="nova-bio-glyph nova-bio-rad-r"
        style={{ transformOrigin: '403px 32px', animationDelay: '2.1s' }}
      >
        <path d="M384 54L399.4 10H406.6L422 54H414.6L403 20.8L391.4 54H384Z" fill="#FFFFFF" />
      </g>
      <g
        className="nova-bio-glyph nova-bio-rad-r"
        style={{ transformOrigin: '445px 32px', animationDelay: '2.16s' }}
      >
        <path d="M429 10H462V15.8L437.6 47.6H462.5V54H428.5V48.2L452.9 16.4H429V10Z" fill="#FFFFFF" />
      </g>
      <g
        className="nova-bio-glyph nova-bio-rad-r"
        style={{ transformOrigin: '488px 32px', animationDelay: '2.22s' }}
      >
        <rect x="472" y="10" width="33" height="6.4" fill="#FFFFFF" />
        <rect x="472" y="28.8" width="33" height="6.4" fill="#FFFFFF" />
        <rect x="472" y="47.6" width="33" height="6.4" fill="#FFFFFF" />
      </g>

      {/* « Right chevrons clamp in from right */}
      <g className="nova-bio-glyph nova-bio-chev-r" style={{ animationDelay: '2.28s' }}>
        <path d="M541 20H532L523 32L532 44H541L532 32L541 20Z" fill="#FFFFFF" />
        <path d="M555 20H546L537 32L546 44H555L546 32L555 20Z" fill="#FFFFFF" />
      </g>

      {/* Glossy light shimmer sweep across locked letters */}
      <g mask="url(#novaBioTextMask)">
        <rect
          className="nova-bio-shine"
          x="-120"
          y="0"
          width="110"
          height="64"
          fill="url(#novaBioShineGrad)"
        />
      </g>
    </svg>
  );
}

export function RepNovaSection() {
  const { ref, isVisible, inView } = useRevealOnScroll<HTMLElement>({
    threshold: 0.25,
    rootMargin: '0px 0px -8% 0px',
  });

  const [copied, setCopied] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  const resetTimerRef = useRef<number | undefined>(undefined);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (inView) {
      void vid.play().catch(() => {});
    } else if (!vid.paused) {
      vid.pause();
    }
  }, [inView]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== undefined) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(OFFICIAL_BIO_TAG);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = OFFICIAL_BIO_TAG;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        // Ignore clipboard errors on restricted contexts
      }
    }

    setCopied(true);
    setPulseKey((prev) => prev + 1);
    if (resetTimerRef.current !== undefined) {
      window.clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section
      id="rep-nova-blaze"
      ref={ref}
      className={`nova-rep${isVisible ? ' nova-rep--visible' : ''}`}
      aria-label="Rep Nova Blaze"
    >
      <div className="nova-rep-inner">
        <div className="nova-rep-header">
          <h2 className="nova-rep-heading" aria-label={HEADING_TEXT}>
            {HEADING_TEXT.split('').map((char, idx) =>
              char === ' ' ? (
                <span key={`space-${idx}`} className="nova-rep-space" aria-hidden="true">
                  &nbsp;
                </span>
              ) : (
                <span key={`${char}-${idx}`} className="nova-rep-char-mask" aria-hidden="true">
                  <span
                    className="nova-rep-char"
                    style={{ transitionDelay: `${(0.38 + idx * 0.04).toFixed(2)}s` }}
                  >
                    {char}
                  </span>
                </span>
              ),
            )}
          </h2>
          <span className="nova-rep-line" aria-hidden="true" />
        </div>

        <p className="nova-rep-subtext">
          {SUBTEXT_LINES.map((line, idx) => (
            <span
              key={line}
              className="nova-rep-subline"
              style={{ transitionDelay: `${(0.92 + idx * 0.09).toFixed(2)}s` }}
            >
              {line}
            </span>
          ))}
        </p>

        <div className="nova-rep-stage">
          <AlphaVideo
            ref={videoRef}
            className="nova-rep-robot"
            webmSrc="/robot3-loop-web.webm"
            alphaMp4Src="/robot3-loop-web-alpha.mp4"
            poster="/zeno-rose.webp"
            width={480}
            height={342}
            loop
            preload="none"
            aria-label="ZENO lounging with a rose"
          />

          <div className="nova-rep-glass-card">
            <div className="nova-rep-rust-bar">
              <DriftCanvas variant="rust" />
              <div className={`nova-rep-bio-wrap${pulseKey > 0 ? ' is-replaying' : ''}`}>
                <BioTagArtwork pulseKey={pulseKey} />
              </div>
            </div>
          </div>
        </div>

        <div className="nova-rep-actions">
          <button
            type="button"
            className={`nova-rep-btn nova-rep-btn--copy${copied ? ' is-copied' : ''}`}
            onClick={() => void handleCopy()}
          >
            {copied ? (
              <svg
                className="nova-rep-btn-icon"
                width="16"
                height="16"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M3.75 9.5L7.25 13L14.25 5.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                className="nova-rep-btn-icon"
                width="16"
                height="16"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect
                  x="6.25"
                  y="6.25"
                  width="8.5"
                  height="8.5"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.9"
                />
                <path
                  d="M11.75 6.25V4.75C11.75 3.92 11.08 3.25 10.25 3.25H4.75C3.92 3.25 3.25 3.92 3.25 4.75V10.25C3.25 11.08 3.92 11.75 4.75 11.75H6.25"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                />
              </svg>
            )}
            <span>{copied ? 'Copied' : 'Copy Bio'}</span>
          </button>

          <a href="#frame" className="nova-rep-btn nova-rep-btn--frame">
            <span>Get Frame</span>
            <svg
              className="nova-rep-btn-icon"
              width="16"
              height="16"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M4.5 13.5L13.5 4.5M13.5 4.5H6M13.5 4.5V12"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
