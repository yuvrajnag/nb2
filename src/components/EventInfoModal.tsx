import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { ArenaEventItem } from '../data/arenaData';

/** Exact glossy smoked-glass circular (i) button matching user's Figma spec */
export function EventGlassInfoButton({
  title,
  onClick,
}: {
  title: string;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      className="nova-arena-info-btn"
      aria-label={`Event info for ${title}`}
      onClick={onClick}
    >
      <svg
        className="nova-arena-info-svg"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="10" cy="5.2" r="1.75" fill="#FFFFFF" />
        <rect x="8.55" y="8.35" width="2.9" height="7.45" rx="0.35" fill="#FFFFFF" />
      </svg>
    </button>
  );
}

/** Shared Event Info modal showing prize pool, date, timings, description, highlights & requirements */
export function EventInfoModal({
  event,
  onClose,
}: {
  event: ArenaEventItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!event) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [event, onClose]);

  if (!event) return null;

  return createPortal(
    <div
      className="nova-arena-modal-backdrop nova-arena-modal-backdrop--front"
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
      onClick={onClose}
    >
      <div className="nova-arena-modal" onClick={(e) => e.stopPropagation()}>
        <div className="nova-arena-modal-top">
          <div className="nova-arena-detail-head">
            <span className="nova-arena-status-pill nova-arena-status-pill--inline">
              {event.status}
            </span>
            <h3 className="nova-arena-modal-title">{event.title}</h3>
          </div>
          <button
            type="button"
            className="nova-arena-modal-close"
            aria-label="Close event details"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="nova-arena-detail-banner">
          <img
            src={event.image}
            alt={event.title}
            className="nova-arena-detail-img"
            decoding="async"
          />
        </div>

        <div className="nova-arena-detail-meta">
          <div className="nova-arena-detail-chip">
            <span className="nova-arena-detail-chip-label">PRIZE POOL</span>
            <span className="nova-arena-detail-chip-val">{event.prizePool}</span>
          </div>
          <div className="nova-arena-detail-chip">
            <span className="nova-arena-detail-chip-label">DATE</span>
            <span className="nova-arena-detail-chip-val">{event.date}</span>
          </div>
        </div>

        <p className="nova-arena-detail-about">{event.about}</p>

        <div className="nova-arena-detail-list-wrap">
          <h4 className="nova-arena-detail-subhead">EVENT DETAILS &amp; PRIZES</h4>
          <ul className="nova-arena-detail-list">
            {event.prizeBreakdown.map((item) => (
              <li key={item}>{item}</li>
            ))}
            {event.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <p className="nova-arena-detail-req">
          <strong>Theme:</strong> {event.theme}
          <br />
          <strong>Timings:</strong> {event.timings}
          <br />
          <strong>Requirement:</strong> {event.requirements}
        </p>
      </div>
    </div>,
    document.body,
  );
}
