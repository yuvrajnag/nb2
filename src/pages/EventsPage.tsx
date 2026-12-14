import { useState } from 'react';
import { EventGlassInfoButton, EventInfoModal } from '../components/EventInfoModal';
import { ARENA_EVENTS, type ArenaEventItem } from '../data/arenaData';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import './arena.css';

interface EventsPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

type EventFilter = 'all' | 'themed' | 'bday';

/** Subtle staggered aspect ratios for non-portrait posters so the board reads like a true Pinterest masonry grid */
const MASONRY_RATIOS = ['16 / 10', '4 / 5', '1 / 1', '16 / 11', '5 / 6', '4 / 3'] as const;

function PinterestEventPin({
  event,
  index,
  onSelect,
}: {
  event: ArenaEventItem;
  index: number;
  onSelect: (ev: ArenaEventItem) => void;
}) {
  const { ref, isVisible } = useRevealOnScroll<HTMLElement>({
    threshold: 0.14,
    rootMargin: '0px 0px -4% 0px',
  });

  const isPortrait = Boolean(event.portraitImage);
  const aspectRatio = isPortrait ? '9 / 15.2' : MASONRY_RATIOS[index % MASONRY_RATIOS.length];

  return (
    <article
      ref={ref}
      className={`nova-pin-card${isVisible ? ' nova-pin-card--visible' : ''}`}
    >
      <div
        className="nova-pin-media"
        style={{ aspectRatio }}
        role="button"
        tabIndex={0}
        aria-label={`View info for ${event.title}`}
        onClick={() => onSelect(event)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(event);
          }
        }}
      >
        <img
          src={event.portraitImage ?? event.image}
          alt={event.title}
          className="nova-pin-img"
          loading={index < 4 ? 'eager' : 'lazy'}
          decoding="async"
        />

        <span className="nova-arena-status-pill">{event.status}</span>

        <EventGlassInfoButton
          title={event.title}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(event);
          }}
        />
      </div>

      <h2 className="nova-pin-title">{event.title}</h2>
    </article>
  );
}

export default function EventsPage({ onNavigate }: EventsPageProps) {
  const [filter, setFilter] = useState<EventFilter>('all');
  const [selectedEvent, setSelectedEvent] = useState<ArenaEventItem | null>(null);

  const visibleEvents =
    filter === 'all' ? ARENA_EVENTS : ARENA_EVENTS.filter((ev) => ev.category === filter);

  return (
    <div className="nova-events-page nova-page-enter">
      <div className="nova-events-container">
        <div className="nova-events-topbar">
          <a
            href="/arena"
            className="nova-events-back"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/arena');
            }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M9 2.75L4.75 7L9 11.25"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Arena</span>
          </a>
        </div>

        <header className="nova-events-hero">
          <div className="nova-events-head-row">
            <h1 className="nova-events-title" aria-label="EVENTS">
              {'EVENTS'.split('').map((char, idx) => (
                <span key={`${char}-${idx}`} className="nova-events-char-mask" aria-hidden="true">
                  <span
                    className="nova-events-char"
                    style={{ animationDelay: `${(0.12 + idx * 0.045).toFixed(3)}s` }}
                  >
                    {char}
                  </span>
                </span>
              ))}
            </h1>
            <span className="nova-events-line" aria-hidden="true" />
          </div>

          <div className="nova-events-filters" role="tablist" aria-label="Filter events">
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
                aria-selected={filter === tab.id}
                className={`nova-arena-filter-pill${filter === tab.id ? ' is-active' : ''}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </header>

        <section className="nova-pin-masonry" aria-label="All Nova Blaze Events">
          {visibleEvents.map((ev, index) => (
            <PinterestEventPin
              key={ev.id}
              event={ev}
              index={index}
              onSelect={setSelectedEvent}
            />
          ))}
        </section>
      </div>

      <EventInfoModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}
