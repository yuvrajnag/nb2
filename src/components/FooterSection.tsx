import { useEffect, useMemo, useRef } from 'react';
import footerWireTrack from '../data/footerWireTrack.json';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { NovaLogo } from './NovaLogo';

const PLATO_JOIN_URL = 'https://platoapp.com/link/25hurg2omgs2y';

/* Single centralized timing & media config for the footer ZENO video */
const FOOTER_VIDEO_CONFIG = {
  startDelay: 300, // ms after canplaythrough
  replayDelay: 0, // ms; 0 = native loop, >0 = hold last frame then replay from 0
  playbackRate: 1.0,
  webmSrc: '/zeno-footer-loop.webm',
  hevcSrc: undefined as string | undefined, // optional HEVC-with-alpha .mov for Safari
  stillSrc: '/zeno-footer-still.png', // transparent PNG still fallback
  nativeWidth: 692,
  nativeHeight: 632,
} as const;

function isSafariBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  return /safari/i.test(ua) && !/chrome|chromium|crios|fxios|edg|opr|android/i.test(ua);
}

const SOCIAL_LINKS = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/novablaze01',
    icon: (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          x="2.5"
          y="2.5"
          width="19"
          height="19"
          rx="5.5"
          stroke="currentColor"
          strokeWidth="2.1"
        />
        <circle cx="12" cy="12" r="4.3" stroke="currentColor" strokeWidth="2.1" />
        <circle cx="17.6" cy="6.4" r="1.25" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: 'Discord',
    href: 'https://discord.gg/Bw8byxRn4R',
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.02.06.03.09.02 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02ZM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12Zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12Z" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com/@blazovas',
    icon: (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46a2.75 2.75 0 0 0-1.94 1.95C2 8.91 2 12 2 12s0 3.09.42 4.81a2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95C22 15.09 22 12 22 12s0-3.09-.42-4.81ZM10 15.15V8.85L15.45 12 10 15.15Z" />
      </svg>
    ),
  },
];

function FooterWordmark() {
  return (
    <svg
      className="nova-footer-wordmark-svg"
      viewBox="0 0 876 66"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g fill="#FFFFFF" fillRule="evenodd">
        <g transform="translate(-67, -36) scale(1.045, 1.15)">
          <path d="M70 36H95L142 83V36H165V113H141L94 66V113H70Z" />
          <path d="M223.5 33C253 33 275 51 275 74.5S253 116 223.5 116S172 98 172 74.5S194 33 223.5 33ZM223 53C238 53 249 62 249 74.5S238 96 223 96S197 87 197 74.5S208 53 223 53Z" />
          <path d="M270 36H296L321 89L346 36H372L334 110Q332.5 113 329 113H312Q308.5 113 307 110Z" />
          <path d="M350 113L389 39Q390.5 36 394 36H412Q415.5 36 417 39L456 113H431L424 99H382L375 113ZM390 82H415L402.500 55Z" />
        </g>
        <g transform="translate(444.6, -119) scale(0.855, 0.995)">
          <path d="M18 125H91C108 125 118 134 118 148.5C118 157 113 163 105 167C116 171 122 179 122 188C122 204 108 214 89 214H18ZM47 144H82C87 144 90 147 90 151.5S87 159 82 159H47ZM47 177H84C90 177 93 180.5 93 185S90 193 84 193H47Z" />
          <path d="M129 125H159V190H206L202 214H129Z" />
          <path d="M206 214L250 128Q251.5 125 255 125H281Q284.500 125 286 128L323 214H295L288 197H244L236 214ZM253 176H279L266 147Z" />
          <path d="M326 125H412V146L364 190H412V214H325V193L374 146H326Z" />
          <path d="M420 125H504L502 145H449V159H496V178H449V190H505V214H420Z" />
        </g>
      </g>
    </svg>
  );
}

interface FooterSectionProps {
  onNavigate?: (path: string, hash?: string) => void;
}

export function FooterSection({ onNavigate }: FooterSectionProps) {
  const { ref, isVisible } = useRevealOnScroll<HTMLElement>({
    threshold: 0.16,
    rootMargin: '0px 0px -4% 0px',
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const wireTrackRef = useRef<HTMLSpanElement>(null);

  // Safari WebM alpha is unreliable; fall back to transparent PNG still unless HEVC .mov is set
  const useStaticStill = useMemo(
    () => isSafariBrowser() && !FOOTER_VIDEO_CONFIG.hevcSrc,
    [],
  );

  useEffect(() => {
    if (useStaticStill) return;

    const vid = videoRef.current;
    const stage = stageRef.current;
    const wireTrack = wireTrackRef.current;
    if (!vid || !stage || !wireTrack) return;

    const samples = footerWireTrack.samples;
    const trackDur = footerWireTrack.duration;
    const centerNormX = footerWireTrack.avg;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    vid.playbackRate = FOOTER_VIDEO_CONFIG.playbackRate;

    let active = true;
    let inView = false;
    let tabVisible = document.visibilityState === 'visible';
    let canPlayThrough = vid.readyState >= 4;
    let hasStartedOnce = false;
    let awaitingInteraction = false;
    let startTimer: number | undefined;
    let replayTimer: number | undefined;
    let vfcId = 0;
    let rafId = 0;
    let cachedRenderW = 0;

    type VideoWithVFC = HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: (_now: number, meta: { mediaTime: number }) => void) => number;
      cancelVideoFrameCallback?: (handle: number) => void;
    };
    const vfcVid = vid as VideoWithVFC;

    const syncRenderWidth = () => {
      const boxW = vid.clientWidth;
      const boxH = vid.clientHeight;
      if (boxW && boxH) {
        const vw = vid.videoWidth || footerWireTrack.width;
        const vh = vid.videoHeight || footerWireTrack.height;
        const boxAspect = boxW / boxH;
        const vidAspect = vw / vh;
        cachedRenderW = vidAspect > boxAspect ? boxW : boxH * vidAspect;
      }
    };

    const updateWireFromTime = (mediaTime: number) => {
      if (!cachedRenderW) syncRenderWidth();
      if (!cachedRenderW || samples.length === 0) return;
      const dur = vid.duration && Number.isFinite(vid.duration) ? vid.duration : trackDur;
      const frac = (((mediaTime % dur) + dur) % dur) / dur;
      const pos = frac * samples.length;
      const i0 = Math.floor(pos) % samples.length;
      const i1 = (i0 + 1) % samples.length;
      const t = pos - Math.floor(pos);
      const wireNormX = samples[i0] + (samples[i1] - samples[i0]) * t;
      const dx = (wireNormX - centerNormX) * cachedRenderW;
      wireTrack.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
    };

    const stopWireLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (vfcId && typeof vfcVid.cancelVideoFrameCallback === 'function') {
        vfcVid.cancelVideoFrameCallback(vfcId);
        vfcId = 0;
      }
    };

    const scheduleWireTick = () => {
      if (!active || !inView || !tabVisible || vid.paused) return;
      if (typeof vfcVid.requestVideoFrameCallback === 'function') {
        vfcId = vfcVid.requestVideoFrameCallback((_now, meta) => {
          vfcId = 0;
          updateWireFromTime(meta.mediaTime);
          scheduleWireTick();
        });
      } else {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0;
          updateWireFromTime(vid.currentTime);
          scheduleWireTick();
        });
      }
    };

    const clearTimers = () => {
      if (startTimer !== undefined) {
        window.clearTimeout(startTimer);
        startTimer = undefined;
      }
      if (replayTimer !== undefined) {
        window.clearTimeout(replayTimer);
        replayTimer = undefined;
      }
    };

    const detachInteractionUnlock = () => {
      if (!awaitingInteraction) return;
      awaitingInteraction = false;
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };

    const attemptPlay = () => {
      if (!active || reducedMotion || !inView || !tabVisible) return;
      vid.playbackRate = FOOTER_VIDEO_CONFIG.playbackRate;
      syncRenderWidth();
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!active) return;
            hasStartedOnce = true;
            detachInteractionUnlock();
            updateWireFromTime(vid.currentTime);
            scheduleWireTick();
          })
          .catch(() => {
            if (!active) return;
            // Autoplay blocked: hold cleanly on first frame and start on first interaction
            if (!awaitingInteraction) {
              awaitingInteraction = true;
              window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
              window.addEventListener('keydown', handleFirstInteraction, { passive: true });
              window.addEventListener('touchstart', handleFirstInteraction, { passive: true });
            }
          });
      } else {
        hasStartedOnce = true;
        updateWireFromTime(vid.currentTime);
        scheduleWireTick();
      }
    };

    function handleFirstInteraction() {
      detachInteractionUnlock();
      attemptPlay();
    }

    const syncPlaybackState = () => {
      if (!active) return;
      if (reducedMotion) {
        if (!vid.paused) vid.pause();
        updateWireFromTime(0);
        return;
      }

      const shouldPlay = inView && tabVisible;
      if (!shouldPlay) {
        clearTimers();
        if (!vid.paused) vid.pause();
        stopWireLoop();
        return;
      }

      if (!canPlayThrough) return;

      if (!hasStartedOnce && FOOTER_VIDEO_CONFIG.startDelay > 0) {
        if (startTimer === undefined) {
          startTimer = window.setTimeout(() => {
            startTimer = undefined;
            attemptPlay();
          }, FOOTER_VIDEO_CONFIG.startDelay);
        }
      } else if (replayTimer === undefined) {
        attemptPlay();
      }
    };

    const handleCanPlayThrough = () => {
      canPlayThrough = true;
      syncRenderWidth();
      updateWireFromTime(vid.currentTime);
      syncPlaybackState();
    };

    const handleLoadedData = () => {
      syncRenderWidth();
      updateWireFromTime(vid.currentTime);
    };

    const handleEnded = () => {
      if (FOOTER_VIDEO_CONFIG.replayDelay <= 0) return;
      stopWireLoop();
      if (!active || !inView || !tabVisible || reducedMotion) return;
      clearTimers();
      replayTimer = window.setTimeout(() => {
        replayTimer = undefined;
        if (!active || !inView || !tabVisible) return;
        vid.currentTime = 0;
        attemptPlay();
      }, FOOTER_VIDEO_CONFIG.replayDelay);
    };

    const handleVisibilityChange = () => {
      tabVisible = document.visibilityState === 'visible';
      syncPlaybackState();
    };

    vid.addEventListener('canplaythrough', handleCanPlayThrough);
    vid.addEventListener('loadeddata', handleLoadedData);
    vid.addEventListener('ended', handleEnded);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const ro = new ResizeObserver(() => {
      syncRenderWidth();
      updateWireFromTime(vid.currentTime);
    });
    ro.observe(vid);

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
        syncPlaybackState();
      },
      { rootMargin: '0px' },
    );
    io.observe(stage);

    if (canPlayThrough) {
      syncRenderWidth();
      updateWireFromTime(vid.currentTime);
    }

    return () => {
      active = false;
      clearTimers();
      detachInteractionUnlock();
      stopWireLoop();
      vid.removeEventListener('canplaythrough', handleCanPlayThrough);
      vid.removeEventListener('loadeddata', handleLoadedData);
      vid.removeEventListener('ended', handleEnded);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      ro.disconnect();
      io.disconnect();
    };
  }, [useStaticStill]);

  return (
    <footer
      id="join"
      ref={ref}
      className={`nova-footer${isVisible ? ' nova-footer--visible' : ''}`}
      aria-label="Nova Blaze Footer"
    >
      <div className="nova-footer-top">
        <h2 className="nova-footer-heading">
          <span>YOU&apos;VE REACHED</span>
          <span>THE END.</span>
        </h2>

        <p className="nova-footer-subtext">NOW GO BOTHER SOMEONE IN THE CHAT.</p>

        <a
          href={PLATO_JOIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="nova-footer-cta"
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

      <div className="nova-footer-stage" ref={stageRef}>
        <div className="nova-footer-zeno-box">
          {useStaticStill ? (
            <img
              src={FOOTER_VIDEO_CONFIG.stillSrc}
              alt="ZENO sitting and fishing"
              className="nova-footer-zeno"
              width={FOOTER_VIDEO_CONFIG.nativeWidth}
              height={FOOTER_VIDEO_CONFIG.nativeHeight}
              decoding="async"
            />
          ) : (
            <video
              ref={videoRef}
              className="nova-footer-zeno"
              muted
              playsInline
              loop={FOOTER_VIDEO_CONFIG.replayDelay === 0}
              preload="auto"
              poster={FOOTER_VIDEO_CONFIG.stillSrc}
              width={FOOTER_VIDEO_CONFIG.nativeWidth}
              height={FOOTER_VIDEO_CONFIG.nativeHeight}
              disablePictureInPicture
              aria-label="ZENO sitting and fishing"
            >
              {FOOTER_VIDEO_CONFIG.hevcSrc && (
                <source src={FOOTER_VIDEO_CONFIG.hevcSrc} type='video/mp4; codecs="hvc1"' />
              )}
              <source src={FOOTER_VIDEO_CONFIG.webmSrc} type="video/webm" />
            </video>
          )}
        </div>

        {/* Continuous #6DFBFD fishing wire tracked smoothly on GPU right between NOVA & BLAZE */}
        <span className="nova-footer-wire-track" ref={wireTrackRef} aria-hidden="true">
          <span className="nova-footer-wire" />
        </span>

        <div className="nova-footer-shelf">
          <div className="nova-footer-shelf-bar">
            <div className="nova-footer-socials" aria-label="Nova Blaze social links">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nova-footer-social-link"
                  aria-label={social.label}
                >
                  {social.icon}
                </a>
              ))}
            </div>

            <a
              href="/"
              onClick={(e) => {
                if (!onNavigate) return;
                e.preventDefault();
                onNavigate('/');
              }}
              className="nova-footer-emblem-link"
              aria-label="Back to top"
            >
              <NovaLogo className="nova-footer-emblem" />
            </a>
          </div>

          <div className="nova-footer-wordmark">
            <FooterWordmark />
          </div>
        </div>
      </div>
    </footer>
  );
}
