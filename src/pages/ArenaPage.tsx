import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArenaTitle } from '../components/ArenaTitle';
import { ArenaToolIcon } from '../components/ArenaToolIcons';
import { DriftCanvas, type DriftVariant } from '../components/cards/DriftCanvas';
import { ARENA_EVENTS, ARENA_TOOLS, type ArenaEventItem, type ArenaToolItem } from '../data/arenaData';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import './arena.css';

interface ArenaPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const HERO_SUB_LINES = [
  'Your ultimate tournament hub. Explore events, prize pools,',
  'winners and powerful tools for organizing tournaments',
  'seamlessly.',
];

const TOOLS_SUB_LINES = [
  'Powerful tools to make tournament creation simple, fast',
  'and effortless. Organize, manage and run your events',
  'seamlessly, all in one place.',
];

const TOOL_DRIFT: Record<ArenaToolItem['id'], DriftVariant> = {
  bracket: 'crimson',
  wheel: 'cyan',
  contest: 'mocha',
  list: 'rose',
  form: 'plum',
};

function AnimatedHeadingChars({
  text,
  baseDelay = 0.25,
  step = 0.038,
}: {
  text: string;
  baseDelay?: number;
  step?: number;
}) {
  return (
    <>
      {text.split('').map((char, idx) =>
        char === ' ' ? (
          <span key={`sp-${idx}`} className="nova-arena-char-space" aria-hidden="true">
            &nbsp;
          </span>
        ) : (
          <span key={`${char}-${idx}`} className="nova-arena-char-mask" aria-hidden="true">
            <span
              className="nova-arena-char"
              style={{ transitionDelay: `${(baseDelay + idx * step).toFixed(3)}s` }}
            >
              {char}
            </span>
          </span>
        ),
      )}
    </>
  );
}

function AnimatedStatNumber({
  target,
  suffix = '',
  active,
  delayMs = 0,
  durationMs = 3400,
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
  const finalFormatted = `${target.toLocaleString('en-US')}${suffix}`;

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
        // Smooth deliberate easeOutCubic roll-up
        const eased = 1 - Math.pow(1 - progress, 3);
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
    <span className={`nova-arena-stat-num ${className}`.trim()} aria-label={finalFormatted}>
      {/* Invisible final-width ghost locks exact width from frame 0 so icons & images NEVER shake */}
      <span className="nova-arena-stat-num-ghost" aria-hidden="true">
        {finalFormatted}
      </span>
      <span className="nova-arena-stat-num-live" aria-hidden="true">
        {value.toLocaleString('en-US')}
        {suffix}
      </span>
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
      <circle cx="9.2" cy="11.2" r="4.2" fill="#FFFFFF" />
      <path
        d="M1.8 25.4C1.8 20.9 5.1 17.6 9.3 17.6C11.1 17.6 12.7 18.2 14 19.2C12.2 21.1 11.2 23.4 11 26.2H2.7C2.2 26.2 1.8 25.8 1.8 25.4Z"
        fill="#FFFFFF"
      />
      <circle cx="32.8" cy="11.2" r="4.2" fill="#FFFFFF" />
      <path
        d="M40.2 25.4C40.2 20.9 36.9 17.6 32.7 17.6C30.9 17.6 29.3 18.2 28 19.2C29.8 21.1 30.8 23.4 31 26.2H39.3C39.8 26.2 40.2 25.8 40.2 25.4Z"
        fill="#FFFFFF"
      />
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
      <rect x="9.5" y="2.2" width="3" height="6.2" rx="1.5" fill="#FFFFFF" />
      <rect x="20.5" y="2.2" width="3" height="6.2" rx="1.5" fill="#FFFFFF" />
      <path
        d="M17.5 29.5H7.2C4.6 29.5 2.6 27.5 2.6 24.9V10.1C2.6 7.5 4.6 5.5 7.2 5.5H25.8C28.4 5.5 30.4 7.5 30.4 10.1V15.4"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line x1="3.4" y1="12.6" x2="29.6" y2="12.6" stroke="#FFFFFF" strokeWidth="2.5" />
      <rect x="7.6" y="16.2" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
      <rect x="13.8" y="16.2" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
      <rect x="20" y="16.2" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
      <rect x="7.6" y="21.6" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
      <rect x="13.8" y="21.6" width="3.5" height="3.2" rx="1" fill="#FFFFFF" />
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

/** Each tool card reveals individually on scroll just like ExploreSection's cards, starting its icon animation only once visible */
function ArenaToolCard({
  tool,
  delayMs = 0,
  onSelect,
}: {
  tool: ArenaToolItem;
  delayMs?: number;
  onSelect: (tool: ArenaToolItem) => void;
}) {
  const { ref, isVisible } = useRevealOnScroll<HTMLButtonElement>({
    threshold: 0.24,
    rootMargin: '0px 0px -8% 0px',
    delayMs,
  });

  const isCompact = tool.size === 'compact';

  return (
    <button
      ref={ref}
      type="button"
      className={`nova-tool-card nova-tool-card--${tool.size} nova-tool-card--${tool.id}${
        isVisible ? ' nova-tool-card--visible' : ''
      }`}
      onClick={() => onSelect(tool)}
      aria-label={`${tool.number} ${tool.label} tool`}
    >
      <div className="nova-tool-inner">
        <DriftCanvas variant={TOOL_DRIFT[tool.id]} className="nova-tool-drift" />
        <span className={`nova-tool-num${isCompact ? ' nova-tool-num--compact' : ''}`}>
          {tool.number}
        </span>
        <ToolArrowIcon compact={isCompact} />
        <div
          className={`nova-tool-icon-stage${isCompact ? ' nova-tool-icon-stage--compact' : ''}`}
        >
          {isVisible && <ArenaToolIcon id={tool.id} />}
        </div>
        <div className={`nova-tool-tab${isCompact ? ' nova-tool-tab--compact' : ''}`}>
          <span
            className={`nova-tool-tab-label${isCompact ? ' nova-tool-tab-label--compact' : ''}`}
          >
            {tool.label}
          </span>
        </div>
      </div>
    </button>
  );
}

export default function ArenaPage({ onNavigate }: ArenaPageProps) {
  const [selectedEvent, setSelectedEvent] = useState<ArenaEventItem | null>(null);
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [eventFilter, setEventFilter] = useState<'all' | 'themed' | 'bday'>('all');
  const [selectedTool, setSelectedTool] = useState<ArenaToolItem | null>(null);

  const numbersReveal = useRevealOnScroll<HTMLElement>({
    threshold: 0.24,
    rootMargin: '0px 0px -6% 0px',
  });
  const eventsReveal = useRevealOnScroll<HTMLElement>({
    threshold: 0.24,
    rootMargin: '0px 0px -10% 0px',
  });
  const toolsHeadReveal = useRevealOnScroll<HTMLDivElement>({
    threshold: 0.28,
    rootMargin: '0px 0px -10% 0px',
  });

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
    <div className="nova-arena-page">
      {/* 1. HERO — CENTERED ARENA WORDMARK + LINE-BY-LINE SUBTEXT (HOME SEQUENCE) */}
      <section className="nova-arena-hero" aria-label="Arena Overview">
        <div className="nova-arena-container">
          <div className="nova-arena-title-wrap">
            <h1 className="nova-sr-only">ARENA</h1>
            <ArenaTitle className="nova-arena-title-svg" />
          </div>

          <p className="nova-arena-hero-sub">
            {HERO_SUB_LINES.map((line, idx) => (
              <span
                key={line}
                className="nova-arena-hero-subline"
                style={{ animationDelay: `${(0.76 + idx * 0.14).toFixed(2)}s` }}
              >
                {line}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* 2. NOVA BLAZE IN NUMBERS — LETTER-BY-LETTER HEADING + ZERO-SHAKE GLASS BENTO */}
      <section
        ref={numbersReveal.ref}
        className={`nova-arena-numbers${numbersReveal.isVisible ? ' is-shown' : ''}`}
        aria-label="Nova Blaze in Numbers"
      >
        <div className="nova-arena-container">
          <h2 className="nova-arena-numbers-heading" aria-label="NOVA BLAZE IN NUMBERS">
            <AnimatedHeadingChars text="NOVA BLAZE IN NUMBERS" baseDelay={0.05} step={0.028} />
          </h2>

          <div className="nova-arena-bento">
            {/* Row 1: Narrow Left (500+) + Wide Right (12,750 Pips) */}
            <div className="nova-arena-bento-row nova-arena-bento-row--top">
              <div
                className="nova-arena-stat-card nova-arena-stat-card--stack"
                style={{ transitionDelay: '0.28s' }}
              >
                <div className="nova-arena-stat-inline">
                  <ParticipantsIcon />
                  <AnimatedStatNumber
                    target={500}
                    suffix="+"
                    active={numbersReveal.isVisible}
                    delayMs={420}
                    durationMs={3200}
                  />
                </div>
                <span className="nova-arena-stat-label-dm">Total Participants</span>
              </div>

              <div
                className="nova-arena-stat-card nova-arena-stat-card--media"
                style={{ transitionDelay: '0.40s' }}
              >
                <img
                  src="/arena/pips-vault.png"
                  alt="Pips vault"
                  className="nova-arena-stat-art nova-arena-stat-art--pips"
                  width={76}
                  height={72}
                  decoding="async"
                />
                <div className="nova-arena-stat-copy">
                  <AnimatedStatNumber
                    target={12750}
                    active={numbersReveal.isVisible}
                    delayMs={520}
                    durationMs={3500}
                    className="nova-arena-stat-num--lg"
                  />
                  <span className="nova-arena-stat-label-caps">PIPS AWARDED</span>
                </div>
              </div>
            </div>

            {/* Row 2: Wide Left (5,855,000 Coins) + Narrow Right (52+ Events) */}
            <div className="nova-arena-bento-row nova-arena-bento-row--bottom">
              <div
                className="nova-arena-stat-card nova-arena-stat-card--media"
                style={{ transitionDelay: '0.52s' }}
              >
                <img
                  src="/arena/coins-chest.png"
                  alt="Coins treasure chest"
                  className="nova-arena-stat-art nova-arena-stat-art--coins"
                  width={76}
                  height={72}
                  decoding="async"
                />
                <div className="nova-arena-stat-copy">
                  <AnimatedStatNumber
                    target={5855000}
                    active={numbersReveal.isVisible}
                    delayMs={620}
                    durationMs={3800}
                    className="nova-arena-stat-num--coins"
                  />
                  <span className="nova-arena-stat-label-caps">COINS AWARDED</span>
                </div>
              </div>

              <div
                className="nova-arena-stat-card nova-arena-stat-card--stack"
                style={{ transitionDelay: '0.64s' }}
              >
                <div className="nova-arena-stat-inline">
                  <CalendarStarIcon />
                  <AnimatedStatNumber
                    target={52}
                    suffix="+"
                    active={numbersReveal.isVisible}
                    delayMs={720}
                    durationMs={3200}
                  />
                </div>
                <span className="nova-arena-stat-label-dm">Events Hosted</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. EVENTS SECTION — PUSHED LOWER, LINE + LETTER-BY-LETTER + STAGGERED POSTERS */}
      <section
        id="arena-events"
        ref={eventsReveal.ref}
        className={`nova-arena-events${eventsReveal.isVisible ? ' is-shown' : ''}`}
        aria-label="Arena Events"
      >
        <div className="nova-arena-container">
          <div className="nova-arena-events-head">
            <h2 className="nova-arena-sec-heading" aria-label="EVENTS">
              <AnimatedHeadingChars text="EVENTS" baseDelay={0.28} step={0.048} />
            </h2>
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
                style={{ transitionDelay: `${(0.45 + index * 0.14).toFixed(2)}s` }}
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

      {/* 4. TOOLS SECTION — FAQ-STYLE LINE + LETTER HEADING + LINE SUBTEXT + PER-CARD SCROLL REVEAL */}
      <section id="arena-tools" className="nova-arena-tools" aria-label="Tournament Tools">
        <div className="nova-arena-container">
          <div
            ref={toolsHeadReveal.ref}
            className={`nova-arena-tools-intro${toolsHeadReveal.isVisible ? ' is-shown' : ''}`}
          >
            <div className="nova-arena-tools-head">
              <span
                className="nova-arena-sec-line nova-arena-sec-line--tools"
                aria-hidden="true"
              />
              <h2 className="nova-arena-sec-heading" aria-label="TOOLS">
                <AnimatedHeadingChars text="TOOLS" baseDelay={0.38} step={0.052} />
              </h2>
            </div>

            <p className="nova-arena-tools-sub">
              {TOOLS_SUB_LINES.map((line, idx) => (
                <span
                  key={line}
                  className="nova-arena-tools-subline"
                  style={{ transitionDelay: `${(0.68 + idx * 0.1).toFixed(2)}s` }}
                >
                  {line}
                </span>
              ))}
            </p>
          </div>

          <div className="nova-tools-stack">
            {wideTools.map((tool) => (
              <ArenaToolCard key={tool.id} tool={tool} onSelect={setSelectedTool} />
            ))}

            <div className="nova-tools-compact-row">
              {compactTools.map((tool, index) => (
                <ArenaToolCard
                  key={tool.id}
                  tool={tool}
                  delayMs={index * 160}
                  onSelect={setSelectedTool}
                />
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
