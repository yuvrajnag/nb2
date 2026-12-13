import { useMemo, useState } from 'react';
import { PodiumLogo } from '../components/cards/PodiumLogo';
import { createZenoLeaderboard } from '../data/leaderboardData';
import './subpages.css';

const PAGE_SIZE = 20;

interface LeaderboardPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

export default function LeaderboardPage({ onNavigate }: LeaderboardPageProps) {
  const entries = useMemo(() => createZenoLeaderboard(), []);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const first = entries[0];
  const second = entries[1];
  const third = entries[2];
  const podium = [second, first, third].filter(Boolean);

  const filteredRows = useMemo(() => {
    const clean = query.trim().toLowerCase().replace(/^@/, '');
    if (!clean) return entries;
    return entries.filter(
      (row) =>
        row.playerName.toLowerCase().includes(clean) ||
        row.rankLabel.includes(clean) ||
        String(row.rank) === clean,
    );
  }, [entries, query]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * PAGE_SIZE;
  const visibleRows = filteredRows.slice(startIdx, startIdx + PAGE_SIZE);

  return (
    <div className="nova-subpage nova-page-enter">
      <div className="nova-subpage-inner">
        <div className="nova-sub-topbar">
          <a
            href="/"
            className="nova-sub-back"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10.5 3.5L6 8L10.5 12.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Back</span>
          </a>
        </div>

        <header className="nova-sub-hero">
          <div className="nova-sub-title-row">
            <span
              className="nova-compact-badge nova-compact-badge--ember nova-sub-title-badge"
              aria-hidden="true"
            >
              <PodiumLogo className="nova-compact-logo" />
            </span>
            <h1 className="nova-sub-title">LEADERBOARD</h1>
            <span className="nova-sub-rule-line" aria-hidden="true" />
          </div>
          <p className="nova-sub-meta">ZENO 2.0 · Monthly XP · {entries.length} players</p>
        </header>

        {/* Sculpted Frosted-Glass Championship Podium (2nd - 1st - 3rd) */}
        <section className="nova-podium-wrap" aria-label="Top 3 Podium">
          <div className="nova-podium-glow" aria-hidden="true" />
          <div className="nova-podium-stage">
            {podium.map((entry) => {
              const initial = entry.playerName.replace(/^@/, '').slice(0, 1).toUpperCase();
              return (
                <div
                  key={entry.playerName}
                  className={`nova-podium-col nova-podium-col--${entry.rank}`}
                >
                  <div className="nova-podium-player">
                    <div className={`nova-podium-medal nova-podium-medal--${entry.rank}`}>
                      {entry.rank === 1 && (
                        <svg
                          className="nova-podium-crown"
                          width="18"
                          height="13"
                          viewBox="0 0 20 15"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M2 13L1 4.5L6 8L10 2L14 8L19 4.5L18 13H2Z"
                            fill="#FDE047"
                            stroke="#FFF7C2"
                            strokeWidth="1"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                      <span className="nova-podium-initial">{initial}</span>
                    </div>
                    <span className="nova-podium-handle">{entry.playerName}</span>
                    <span className="nova-podium-xp">{entry.points.toLocaleString()} XP</span>
                  </div>

                  <div className={`nova-podium-pedestal nova-podium-pedestal--${entry.rank}`}>
                    <span className="nova-podium-cap" aria-hidden="true" />
                    <span className="nova-podium-place">{entry.rank}</span>
                    <span className="nova-podium-lvl">LVL {entry.level}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="nova-podium-floor" aria-hidden="true" />
        </section>

        {/* Minimal Search */}
        <div className="nova-lb-search-wrap">
          <svg
            className="nova-lb-search-icon"
            width="15"
            height="15"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M12.2 12.2L15.8 15.8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search @player or rank..."
            aria-label="Search leaderboard players"
            className="nova-lb-search"
          />
        </div>

        {/* Clean 20-per-page Rankings List */}
        <div className="nova-lb-table">
          <div className="nova-lb-table-head" aria-hidden="true">
            <span>#</span>
            <span>Player</span>
            <span className="nova-lb-col-lvl">Lvl</span>
            <span className="nova-lb-col-xp">XP</span>
          </div>

          {filteredRows.length === 0 ? (
            <div className="nova-lb-empty">No players match &ldquo;{query}&rdquo;.</div>
          ) : (
            <ol className="nova-lb-rows" aria-label="Monthly XP rankings" key={`${safePage}-${query}`}>
              {visibleRows.map((row, idx) => (
                <li
                  key={row.playerName}
                  className={`nova-lb-row${row.isFirst ? ' nova-lb-row--first' : ''}`}
                  style={{ animationDelay: `${Math.min(0.45, idx * 0.022).toFixed(3)}s` }}
                >
                  <span
                    className={`nova-lb-row-rank${row.isTopThree ? ' nova-lb-row-rank--top' : ''}`}
                  >
                    {row.rankLabel}
                  </span>
                  <span className="nova-lb-row-name">{row.playerName}</span>
                  <span className="nova-lb-row-lvl">{row.level}</span>
                  <span className="nova-lb-row-xp">{row.points.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {filteredRows.length > PAGE_SIZE && (
          <div className="nova-lb-pagination">
            <button
              type="button"
              className="nova-lb-page-btn"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Prev
            </button>

            <span className="nova-lb-page-num">
              {safePage} / {totalPages}
            </span>

            <button
              type="button"
              className="nova-lb-page-btn"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
