import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArenaTitle } from '../components/ArenaTitle';
import { DriftCanvas, type DriftVariant } from '../components/cards/DriftCanvas';
import { ARENA_EVENTS, ARENA_TOOLS, type ArenaEventItem, type ArenaToolItem } from '../data/arenaData';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import './arena.css';

interface ArenaPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const TOOL_DRIFT: Record<ArenaToolItem['id'], DriftVariant> = {
  bracket: 'crimson',
  wheel: 'cyan',
  contest: 'mocha',
  list: 'rose',
  form: 'plum',
};

function AnimatedStatNumber({
  target,
  suffix = '',
  active,
  delayMs = 0,
  durationMs = 1350,
  className = '',
}: {
  target: number;
  suffix?: string;
  active: boolean;
  delayMs?: number;
  durationMs?: number;
  className?: string;
}) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const startTimer = window.setTimeout(() => {
      const startMs = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startMs;
        const progress = Math.min(1, elapsed / durationMs);
        // Smooth easeOutQuart deceleration
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = progress >= 1 ? target : Math.round(target * eased);
        setValue(current);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, target, delayMs, durationMs]);

  return (
    <span className={`nova-arena-stat-num ${className}`.trim()}>
      {value.toLocaleString('en-US')}
      {suffix}
    </span>
  );
}

function ParticipantsIcon() {
  return (
    <svg
      className="nova-arena-stat-svg nova-arena-stat-svg--people"
      viewBox="0 0 42 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Left silhouette */}
      <circle cx="9.2" cy="11.2" r="4.2" fill="#FFFFFF" />
      <path
        d="M1.8 25.4C1.8 20.9 5.1 17.6 9.3 17.6C11.1 17.6 12.7 18.2 14 19.2C12.2 21.1 11.2 23.4 11 26.2H2.7C2.2 26.2 1.8 25.8 1.8 25.4Z"
        fill="#FFFFFF"
      />
      {/* Right silhouette */}
      <circle cx="32.8" cy="11.2" r="4.2" fill="#FFFFFF" />
      <path
        d="M40.2 25.4C40.2 20.9 36.9 17.6 32.7 17.6C30.9 17.6 29.3 18.2 28 19.2C29.8 21.1 30.8 23.4 31 26.2H39.3C39.8 26.2 40.2 25.8 40.2 25.4Z"
        fill="#FFFFFF"
      />
      {/* Center main silhouette */}
      <circle cx="21" cy="8.8" r="5.3" fill="#FFFFFF" />
      <path
        d="M12.2 27C12.2 21.4 16.1 17.2 21 17.2C25.9 17.2 29.8 21.4 29.8 27C29.8 27.7 29.2 28.2 28.5 28.2H13.5C12.8 28.2 12.2 27.7 12.2 27Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function CalendarStarIcon() {
  return (
    <svg
      className="nova-arena-stat-svg nova-arena-stat-svg--calendar"
      viewBox="0 0 36 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Top binder rings */}
      <rect x="9.5" y="2.2" width="3" height="6.2" rx="1.5" fill="#FFFFFF" />
      <rect x="20.5" y="2.2" width="3" height="6.2" rx="1.5" fill="#FFFFFF" />
      {/* Calendar outline with open bottom-right corner for the star */}
      <path
        d="M17.5 29.5H7.2C4.6 29.5 2.6 27.5 2.6 24.9V10.1C2.6 7.5 4.6 5.5 7.2 5.5H25.8C28.4 5.5 30.4 7.5 30.4 10.1V15.4"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Header divider */}
      <line x1="3.4" y1="12.6" x2="29.6" y2="12.6" stroke="#FFFFFF" strokeWidth="2.5" />
      {/* Calendar day dots */}
      <rect x="7.6" y="16.2" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
      <rect x="13.8" y="16.2" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
      <rect x="20" y="16.2" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
      <rect x="7.6" y="21.6" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
      <rect x="13.8" y="21.6" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
      {/* 5-point star in bottom-right */}
      <path
        d="M26.6 17.6L28.4 21.3L32.5 21.9L29.5 24.8L30.2 28.9L26.6 27L23 28.9L23.7 24.8L20.7 21.9L24.8 21.3L26.6 17.6Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function ToolArrowIcon({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      className={`nova-tool-arrow${compact ? ' nova-tool-arrow--compact' : ''}`}
      viewBox="0 0 22 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M2 7H19.5M14 1.8L19.8 7L14 12.2"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ToolCenterIcon({ id }: { id: ArenaToolItem['id'] }) {
  switch (id) {
    case 'bracket':
      return (
        <svg
          className="nova-tool-icon nova-tool-icon--bracket"
          viewBox="0 0 218 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* 4 Left Bracket Slots */}
          <path
            d="M4 5H66L72 11V21L66 25H10L4 19V5Z"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />
          <path
            d="M4 31H66L72 37V47L66 51H10L4 45V31Z"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />
          <path
            d="M4 55H66L72 61V71L66 75H10L4 69V55Z"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />
          <path
            d="M4 79H66L72 85V93L66 96H10L4 90V79Z"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />

          {/* Round 1 -> Round 2 connectors */}
          <path
            d="M72 15H86L93 22V34L86 41H72"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />
          <path
            d="M72 65H86L93 72V82L86 88H72"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />

          {/* Semifinal -> Final connector */}
          <path
            d="M93 28H116L124 36V67L116 75H93"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />
          <line x1="124" y1="51.5" x2="138" y2="51.5" stroke="#FFFFFF" strokeWidth="4.2" />

          {/* Champion Slot */}
          <path
            d="M145 41H205L212 48V55L205 62H145L138 55V48L145 41Z"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinejoin="miter"
          />
        </svg>
      );

    case 'wheel': {
      const spokes = [0, 45, 90, 135, 180, 225, 270, 315];
      return (
        <svg
          className="nova-tool-icon nova-tool-icon--wheel"
          viewBox="0 0 116 112"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Outer & inner wheel rims */}
          <circle cx="58" cy="52" r="35" stroke="#FFFFFF" strokeWidth="2.8" />
          <circle cx="58" cy="52" r="24" stroke="#FFFFFF" strokeWidth="2" />

          {/* 8 Radial spokes */}
          {spokes.map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const x1 = 58 + 7.5 * Math.cos(rad);
            const y1 = 52 + 7.5 * Math.sin(rad);
            const x2 = 58 + 35 * Math.cos(rad);
            const y2 = 52 + 35 * Math.sin(rad);
            return (
              <line
                key={`spoke-${deg}`}
                x1={x1.toFixed(1)}
                y1={y1.toFixed(1)}
                x2={x2.toFixed(1)}
                y2={y2.toFixed(1)}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            );
          })}

          {/* Support A-frame */}
          <path
            d="M53.5 58L35 97M62.5 58L81 97"
            stroke="#FFFFFF"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <rect x="27" y="96" width="62" height="4.2" rx="2.1" fill="#FFFFFF" />
          <rect x="22" y="101.5" width="72" height="4.2" rx="2.1" fill="#FFFFFF" />

          {/* Center hub */}
          <circle cx="58" cy="52" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="3.6" />
          <circle cx="58" cy="52" r="2.8" fill="#FFFFFF" />

          {/* 8 Upright hanging gondolas */}
          {spokes.map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const cx = 58 + 37.5 * Math.cos(rad);
            const cy = 52 + 37.5 * Math.sin(rad);
            return (
              <g key={`cab-${deg}`} transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`}>
                <line x1="0" y1="-2.5" x2="0" y2="1" stroke="#FFFFFF" strokeWidth="1.8" />
                <path
                  d="M-6.5 1H6.5L5.2 8.2C5 9.2 4.1 9.8 3.1 9.8H-3.1C-4.1 9.8 -5 9.2 -5.2 8.2L-6.5 1Z"
                  fill="#FFFFFF"
                />
                <rect x="-4.5" y="2.4" width="9" height="2.4" rx="0.8" fill="#008ca3" />
              </g>
            );
          })}
        </svg>
      );
    }

    case 'contest':
      return (
        <svg
          className="nova-tool-icon nova-tool-icon--contest"
          viewBox="0 0 120 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Rear tilted photo card */}
          <path
            d="M27 72L19 67.5C15.5 65.5 13.8 61.5 14.7 57.5L22.5 22.8C23.5 18.2 28 15.2 32.7 16.2L84.5 27.2"
            stroke="#FFFFFF"
            strokeWidth="6.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Front rounded photo frame */}
          <rect
            x="28"
            y="26"
            width="78"
            height="58"
            rx="10"
            stroke="#FFFFFF"
            strokeWidth="6.4"
          />
          {/* Sun circle */}
          <circle cx="81" cy="45" r="7" fill="#FFFFFF" />
          {/* Twin mountain peaks */}
          <path
            d="M34 79L55 52C56.8 49.6 60.4 49.6 62.2 52L74.5 67.5L82.2 58.8C83.9 56.9 86.9 57 88.5 59L101 79H34Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'list':
      return (
        <svg
          className="nova-tool-icon nova-tool-icon--list"
          viewBox="0 0 58 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="8.5" cy="8.5" r="4.4" fill="#FFFFFF" />
          <rect x="19" y="5" width="33" height="7" rx="3.5" fill="#FFFFFF" />
          <circle cx="8.5" cy="22" r="4.4" fill="#FFFFFF" />
          <rect x="19" y="18.5" width="33" height="7" rx="3.5" fill="#FFFFFF" />
          <circle cx="8.5" cy="35.5" r="4.4" fill="#FFFFFF" />
          <rect x="19" y="32" width="33" height="7" rx="3.5" fill="#FFFFFF" />
        </svg>
      );

    case 'form':
      return (
        <svg
          className="nova-tool-icon nova-tool-icon--form"
          viewBox="0 0 1100 1100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <mask id="arenaNotesPaper" maskUnits="userSpaceOnUse" x="0" y="0" width="1100" height="1100">
              <rect width="1100" height="1100" fill="#fff" />
              <rect x="333" y="100" width="429" height="232" rx="78" fill="#000" />
              <g stroke="#000" strokeWidth="62" strokeLinecap="round">
                <path className="nt-l1" pathLength={1} d="M351 465H660" />
                <path className="nt-l2" pathLength={1} d="M349 616H492" />
              </g>
              <g className="nt-pen">
                <path
                  d="M548 968L577 861Q580 850 590 841L845 585C870 562 905 562 925 582L948 606C970 628 968 662 946 686L682 958Q672 968 658 971L580 987C555 990 545 980 548 968Z"
                  fill="#000"
                  stroke="#000"
                  strokeWidth="72"
                  strokeLinejoin="round"
                />
              </g>
            </mask>
          </defs>
          <path
            d="M287 205H803C864 205 913 254 913 315V857C913 918 864 967 803 967H287C226 967 177 918 177 857V315C177 254 226 205 287 205Z"
            fill="#fff"
            mask="url(#arenaNotesPaper)"
          />
          <rect className="nt-clip" x="365" y="113" width="366" height="177" rx="60" fill="#fff" />
          <g className="nt-pen" fill="#fff">
            <path d="M770 664L872 764L682 958Q672 968 658 971L580 987C555 990 545 980 548 968L577 861Q580 850 590 841Z" />
            <path d="M799 634L845 585C870 562 905 562 925 582L948 606C970 628 968 662 946 686L902 734Z" />
          </g>
        </svg>
      );
  }
}

export default function ArenaPage({ onNavigate }: ArenaPageProps) {
  const [selectedEvent, setSelectedEvent] = useState<ArenaEventItem | null>(null);
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [eventFilter, setEventFilter] = useState<'all' | 'themed' | 'bday'>('all');
  const [selectedTool, setSelectedTool] = useState<ArenaToolItem | null>(null);

  const numbersReveal = useRevealOnScroll<HTMLElement>({ threshold: 0.12 });
  const eventsReveal = useRevealOnScroll<HTMLElement>({ threshold: 0.12 });
  const toolsReveal = useRevealOnScroll<HTMLElement>({ threshold: 0.08 });

  const featuredEvents = ARENA_EVENTS.slice(0, 3);
  const wideTools = ARENA_TOOLS.filter((tool) => tool.size === 'wide');
  const compactTools = ARENA_TOOLS.filter((tool) => tool.size === 'compact');

  const filteredArchiveEvents =
    eventFilter === 'all'
      ? ARENA_EVENTS
      : ARENA_EVENTS.filter((event) => event.category === eventFilter);

  const anyModalOpen = Boolean(selectedEvent || showAllEvents || selectedTool);

  useEffect(() => {
    if (!anyModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedEvent) {
          setSelectedEvent(null);
        } else if (selectedTool) {
          setSelectedTool(null);
        } else {
          setShowAllEvents(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [anyModalOpen, selectedEvent, selectedTool]);

  return (
    <div className="nova-arena-page nova-page-enter">
      {/* 1. HERO + NOVA BLAZE IN NUMBERS */}
      <section className="nova-arena-hero" aria-label="Arena Overview">
        <div className="nova-arena-container">
          <div className="nova-arena-title-wrap">
            <h1 className="nova-sr-only">ARENA</h1>
            <ArenaTitle className="nova-arena-title-svg" />
          </div>

          <p className="nova-arena-hero-sub">
            Your ultimate tournament hub. Explore events, prize pools, winners and powerful tools
            for organizing tournaments seamlessly.
          </p>
        </div>
      </section>

      <section
        ref={numbersReveal.ref}
        className={`nova-arena-numbers${numbersReveal.isVisible ? ' is-shown' : ''}`}
        aria-label="Nova Blaze in Numbers"
      >
        <div className="nova-arena-container">
          <h2 className="nova-arena-numbers-heading">NOVA BLAZE IN NUMBERS</h2>

          <div className="nova-arena-bento">
            {/* Row 1: Narrow Left (500+) + Wide Right (12,750 Pips) */}
            <div className="nova-arena-bento-row nova-arena-bento-row--top">
              <div className="nova-arena-stat-card nova-arena-stat-card--stack" style={{ transitionDelay: '0.06s' }}>
                <div className="nova-arena-stat-inline">
                  <ParticipantsIcon />
                  <AnimatedStatNumber
                    target={500}
                    suffix="+"
                    active={numbersReveal.isVisible}
                    delayMs={120}
                    durationMs={1200}
                  />
                </div>
                <span className="nova-arena-stat-label-dm">Total Participants</span>
              </div>

              <div className="nova-arena-stat-card nova-arena-stat-card--media" style={{ transitionDelay: '0.14s' }}>
                <img
                  src="/arena/pips-vault.png"
                  alt="Pips vault"
                  className="nova-arena-stat-art nova-arena-stat-art--pips"
                  width={72}
                  height={68}
                  decoding="async"
                />
                <div className="nova-arena-stat-copy">
                  <AnimatedStatNumber
                    target={12750}
                    active={numbersReveal.isVisible}
                    delayMs={200}
                    durationMs={1350}
                    className="nova-arena-stat-num--lg"
                  />
                  <span className="nova-arena-stat-label-caps">PIPS AWARDED</span>
                </div>
              </div>
            </div>

            {/* Row 2: Wide Left (5,855,000 Coins) + Narrow Right (52+ Events) */}
            <div className="nova-arena-bento-row nova-arena-bento-row--bottom">
              <div className="nova-arena-stat-card nova-arena-stat-card--media" style={{ transitionDelay: '0.22s' }}>
                <img
                  src="/arena/coins-chest.png"
                  alt="Coins treasure chest"
                  className="nova-arena-stat-art nova-arena-stat-art--coins"
                  width={72}
                  height={68}
                  decoding="async"
                />
                <div className="nova-arena-stat-copy">
                  <AnimatedStatNumber
                    target={5855000}
                    active={numbersReveal.isVisible}
                    delayMs={280}
                    durationMs={1500}
                    className="nova-arena-stat-num--coins"
                  />
                  <span className="nova-arena-stat-label-caps">COINS AWARDED</span>
                </div>
              </div>

              <div className="nova-arena-stat-card nova-arena-stat-card--stack" style={{ transitionDelay: '0.30s' }}>
                <div className="nova-arena-stat-inline">
                  <CalendarStarIcon />
                  <AnimatedStatNumber
                    target={52}
                    suffix="+"
                    active={numbersReveal.isVisible}
                    delayMs={340}
                    durationMs={1150}
                  />
                </div>
                <span className="nova-arena-stat-label-dm">Events Hosted</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. EVENTS SECTION */}
      <section
        id="arena-events"
        ref={eventsReveal.ref}
        className={`nova-arena-events${eventsReveal.isVisible ? ' is-shown' : ''}`}
        aria-label="Arena Events"
      >
        <div className="nova-arena-container">
          <div className="nova-arena-events-head">
            <h2 className="nova-arena-sec-heading">EVENTS</h2>
            <span className="nova-arena-sec-line nova-arena-sec-line--events" aria-hidden="true" />
            <button
              type="button"
              className="nova-arena-viewall"
              onClick={() => {
                setEventFilter('all');
                setShowAllEvents(true);
              }}
            >
              <span>View all</span>
              <svg
                width="12"
                height="12"
                viewBox="0 0 14 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M4.8 2.6L9.4 7L4.8 11.4"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <div className="nova-arena-events-grid">
            {featuredEvents.map((ev, index) => (
              <article
                key={ev.id}
                className="nova-arena-event-frame"
                style={{ transitionDelay: `${(0.12 + index * 0.1).toFixed(2)}s` }}
              >
                <div
                  className="nova-arena-event-poster-wrap"
                  role="button"
                  tabIndex={0}
                  aria-label={`View details for ${ev.title}`}
                  onClick={() => setSelectedEvent(ev)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedEvent(ev);
                    }
                  }}
                >
                  <img
                    src={ev.portraitImage ?? ev.image}
                    alt={ev.title}
                    className="nova-arena-event-img"
                    width={432}
                    height={756}
                    decoding="async"
                  />

                  <span className="nova-arena-status-pill">{ev.status}</span>

                  <button
                    type="button"
                    className="nova-arena-info-btn"
                    aria-label={`Event info for ${ev.title}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedEvent(ev);
                    }}
                  >
                    <span aria-hidden="true">i</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TOOLS SECTION */}
      <section
        id="arena-tools"
        ref={toolsReveal.ref}
        className={`nova-arena-tools${toolsReveal.isVisible ? ' is-shown' : ''}`}
        aria-label="Tournament Tools"
      >
        <div className="nova-arena-container">
          <div className="nova-arena-tools-head">
            <span className="nova-arena-sec-line nova-arena-sec-line--tools" aria-hidden="true" />
            <h2 className="nova-arena-sec-heading">TOOLS</h2>
          </div>

          <p className="nova-arena-tools-sub">
            Powerful tools to make tournament creation simple, fast and effortless. Organize,
            manage and run your events seamlessly, all in one place.
          </p>

          <div className="nova-tools-stack">
            {wideTools.map((tool, index) => (
              <button
                key={tool.id}
                type="button"
                className={`nova-tool-card nova-tool-card--wide nova-tool-card--${tool.id}`}
                style={{ transitionDelay: `${(0.1 + index * 0.1).toFixed(2)}s` }}
                onClick={() => setSelectedTool(tool)}
                aria-label={`${tool.number} ${tool.label} tool`}
              >
                <div className="nova-tool-inner">
                  <DriftCanvas variant={TOOL_DRIFT[tool.id]} className="nova-tool-drift" />
                  <span className="nova-tool-num">{tool.number}</span>
                  <ToolArrowIcon />
                  <div className="nova-tool-icon-stage">
                    {toolsReveal.isVisible && <ToolCenterIcon id={tool.id} />}
                  </div>
                  <div className="nova-tool-tab">
                    <span className="nova-tool-tab-label">{tool.label}</span>
                  </div>
                </div>
              </button>
            ))}

            <div className="nova-tools-compact-row">
              {compactTools.map((tool, index) => (
                <button
                  key={tool.id}
                  type="button"
                  className={`nova-tool-card nova-tool-card--compact nova-tool-card--${tool.id}`}
                  style={{ transitionDelay: `${(0.4 + index * 0.1).toFixed(2)}s` }}
                  onClick={() => setSelectedTool(tool)}
                  aria-label={`${tool.number} ${tool.label} tool`}
                >
                  <div className="nova-tool-inner">
                    <DriftCanvas variant={TOOL_DRIFT[tool.id]} className="nova-tool-drift" />
                    <span className="nova-tool-num nova-tool-num--compact">{tool.number}</span>
                    <ToolArrowIcon compact />
                    <div className="nova-tool-icon-stage nova-tool-icon-stage--compact">
                      {toolsReveal.isVisible && <ToolCenterIcon id={tool.id} />}
                    </div>
                    <div className="nova-tool-tab nova-tool-tab--compact">
                      <span className="nova-tool-tab-label nova-tool-tab-label--compact">
                        {tool.label}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VIEW ALL EVENTS MODAL */}
      {showAllEvents &&
        createPortal(
          <div
            className="nova-arena-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="All Nova Blaze Events"
            onClick={() => setShowAllEvents(false)}
          >
            <div
              className="nova-arena-modal nova-arena-modal--archive"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="nova-arena-modal-top">
                <div>
                  <h3 className="nova-arena-modal-title">ALL EVENTS</h3>
                  <p className="nova-arena-modal-sub">
                    {ARENA_EVENTS.length} Nova Blaze tournaments &amp; celebrations
                  </p>
                </div>
                <button
                  type="button"
                  className="nova-arena-modal-close"
                  aria-label="Close all events"
                  onClick={() => setShowAllEvents(false)}
                >
                  ×
                </button>
              </div>

              <div className="nova-arena-filter-row" role="tablist" aria-label="Filter events">
                {(
                  [
                    { id: 'all', label: `All (${ARENA_EVENTS.length})` },
                    {
                      id: 'themed',
                      label: `Themed (${ARENA_EVENTS.filter((e) => e.category === 'themed').length})`,
                    },
                    {
                      id: 'bday',
                      label: `Birthday (${ARENA_EVENTS.filter((e) => e.category === 'bday').length})`,
                    },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={eventFilter === tab.id}
                    className={`nova-arena-filter-pill${eventFilter === tab.id ? ' is-active' : ''}`}
                    onClick={() => setEventFilter(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="nova-arena-archive-grid">
                {filteredArchiveEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    className="nova-arena-archive-card"
                    onClick={() => setSelectedEvent(ev)}
                  >
                    <div className="nova-arena-archive-media">
                      <img
                        src={ev.image}
                        alt={ev.title}
                        className="nova-arena-archive-img"
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="nova-arena-status-pill nova-arena-status-pill--sm">
                        {ev.status}
                      </span>
                    </div>
                    <div className="nova-arena-archive-body">
                      <span className="nova-arena-archive-title">{ev.title}</span>
                      <span className="nova-arena-archive-meta">
                        {ev.schedule} · {ev.prizePool}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* EVENT DETAILS MODAL */}
      {selectedEvent &&
        createPortal(
          <div
            className="nova-arena-modal-backdrop nova-arena-modal-backdrop--front"
            role="dialog"
            aria-modal="true"
            aria-label={selectedEvent.title}
            onClick={() => setSelectedEvent(null)}
          >
            <div className="nova-arena-modal" onClick={(e) => e.stopPropagation()}>
              <div className="nova-arena-modal-top">
                <div className="nova-arena-detail-head">
                  <span className="nova-arena-status-pill nova-arena-status-pill--inline">
                    {selectedEvent.status}
                  </span>
                  <h3 className="nova-arena-modal-title">{selectedEvent.title}</h3>
                </div>
                <button
                  type="button"
                  className="nova-arena-modal-close"
                  aria-label="Close event details"
                  onClick={() => setSelectedEvent(null)}
                >
                  ×
                </button>
              </div>

              <div className="nova-arena-detail-banner">
                <img
                  src={selectedEvent.image}
                  alt={selectedEvent.title}
                  className="nova-arena-detail-img"
                  decoding="async"
                />
              </div>

              <div className="nova-arena-detail-meta">
                <div className="nova-arena-detail-chip">
                  <span className="nova-arena-detail-chip-label">PRIZE POOL</span>
                  <span className="nova-arena-detail-chip-val">{selectedEvent.prizePool}</span>
                </div>
                <div className="nova-arena-detail-chip">
                  <span className="nova-arena-detail-chip-label">DATE</span>
                  <span className="nova-arena-detail-chip-val">{selectedEvent.date}</span>
                </div>
              </div>

              <p className="nova-arena-detail-about">{selectedEvent.about}</p>

              <div className="nova-arena-detail-list-wrap">
                <h4 className="nova-arena-detail-subhead">HIGHLIGHTS &amp; PRIZES</h4>
                <ul className="nova-arena-detail-list">
                  {selectedEvent.prizeBreakdown.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                  {selectedEvent.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <p className="nova-arena-detail-req">
                <strong>Timings:</strong> {selectedEvent.timings} · <strong>Requirement:</strong>{' '}
                {selectedEvent.requirements}
              </p>
            </div>
          </div>,
          document.body,
        )}

      {/* TOOL INFO MODAL */}
      {selectedTool &&
        createPortal(
          <div
            className="nova-arena-modal-backdrop nova-arena-modal-backdrop--front"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedTool.label} Tool`}
            onClick={() => setSelectedTool(null)}
          >
            <div className="nova-arena-modal" onClick={(e) => e.stopPropagation()}>
              <div className="nova-arena-modal-top">
                <div className="nova-arena-detail-head">
                  <span className="nova-arena-tool-modal-num">{selectedTool.number}</span>
                  <h3 className="nova-arena-modal-title">{selectedTool.label}</h3>
                </div>
                <button
                  type="button"
                  className="nova-arena-modal-close"
                  aria-label="Close tool info"
                  onClick={() => setSelectedTool(null)}
                >
                  ×
                </button>
              </div>

              <p className="nova-arena-detail-about">{selectedTool.summary}</p>

              <ul className="nova-arena-detail-list">
                {selectedTool.features.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>

              <div className="nova-arena-modal-actions">
                {selectedTool.internalRoute ? (
                  <button
                    type="button"
                    className="nova-arena-modal-cta"
                    onClick={() => {
                      const target = selectedTool.internalRoute!;
                      setSelectedTool(null);
                      onNavigate(target);
                    }}
                  >
                    {selectedTool.actionLabel} ↗
                  </button>
                ) : (
                  <a
                    href={selectedTool.actionHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nova-arena-modal-cta"
                  >
                    {selectedTool.actionLabel} ↗
                  </a>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
