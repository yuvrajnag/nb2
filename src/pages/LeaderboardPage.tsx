import { useMemo, useState } from 'react';
import { PodiumLogo } from '../components/cards/PodiumLogo';
import {
  createZenoLeaderboard,
  XP_RANK_TIERS,
  type RankTierName,
} from '../data/leaderboardData';
import './subpages.css';

type TierFilter = 'ALL' | RankTierName;

const TIER_FILTERS: TierFilter[] = [
  'ALL',
  'APEX',
  'COMMANDER',
  'SENTINEL',
  'VANGUARD',
  'OPERATIVE',
  'INITIATE',
  'RECRUIT',
];

const PAGE_SIZE = 50;

interface LeaderboardPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

export default function LeaderboardPage({ onNavigate }: LeaderboardPageProps) {
  const entries = useMemo(() => createZenoLeaderboard(), []);
  const [activeTier, setActiveTier] = useState<TierFilter>('ALL');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);

  const topThree = entries.slice(0, 3);
  const topPlayer = entries[0];

  const tierCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: entries.length };
    for (const row of entries) {
      counts[row.rankTitle] = (counts[row.rankTitle] ?? 0) + 1;
    }
    return counts;
  }, [entries]);

  const filteredRows = useMemo(() => {
    const clean = query.trim().toLowerCase().replace(/^@/, '');
    return entries.filter((row) => {
      if (activeTier !== 'ALL' && row.rankTitle !== activeTier) return false;
      if (!clean) return true;
      return (
        row.playerName.toLowerCase().includes(clean) ||
        row.rankTitle.toLowerCase().includes(clean) ||
        row.rankLabel.includes(clean) ||
        String(row.rank) === clean
      );
    });
  }, [entries, activeTier, query]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIdx = showAll ? 0 : (safePage - 1) * PAGE_SIZE;
  const visibleRows = showAll
    ? filteredRows
    : filteredRows.slice(startIdx, startIdx + PAGE_SIZE);
  const showingFrom = filteredRows.length === 0 ? 0 : startIdx + 1;
  const showingTo = Math.min(filteredRows.length, startIdx + visibleRows.length);

  const handleSelectTier = (tier: TierFilter) => {
    setActiveTier(tier);
    setPage(1);
    setShowAll(false);
  };

  const handleSearchChange = (value: string) => {
    setQuery(value);
    setPage(1);
    setShowAll(false);
  };

  return (
    <div className="nova-subpage">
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
            <span>Home</span>
          </a>

          <a
            href="/rules"
            className="nova-sub-switch"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/rules');
            }}
          >
            <span>Rules</span>
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path
                d="M3.5 10.5L10.5 3.5M10.5 3.5H4.8M10.5 3.5V9.2"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>

        <header className="nova-sub-hero">
          <div className="nova-sub-eyebrow-row">
            <span className="nova-compact-badge nova-compact-badge--ember nova-sub-icon-badge">
              <PodiumLogo className="nova-compact-logo" />
            </span>
            <span className="nova-sub-eyebrow">ZENO 2.0 · Monthly XP</span>
          </div>

          <div className="nova-sub-title-row">
            <h1 className="nova-sub-title">LEADERBOARD</h1>
            <span className="nova-sub-rule-line" aria-hidden="true" />
          </div>

          <p className="nova-sub-subtitle">
            Live Plato group rankings tracked by ZENO 2.0. Resets every month.
          </p>

          <dl className="nova-sub-stats" aria-label="Leaderboard summary">
            <div className="nova-sub-stat">
              <dt className="nova-sub-stat-label">Ranked</dt>
              <dd className="nova-sub-stat-value">{entries.length.toLocaleString()}</dd>
            </div>
            <div className="nova-sub-stat">
              <dt className="nova-sub-stat-label">Top XP</dt>
              <dd className="nova-sub-stat-value nova-sub-stat-value--accent">
                {topPlayer ? topPlayer.points.toLocaleString() : '0'}
              </dd>
            </div>
            <div className="nova-sub-stat">
              <dt className="nova-sub-stat-label">XP / Level</dt>
              <dd className="nova-sub-stat-value">250</dd>
            </div>
            <div className="nova-sub-stat">
              <dt className="nova-sub-stat-label">Reset</dt>
              <dd className="nova-sub-stat-value">Monthly</dd>
            </div>
          </dl>
        </header>

        {/* Top 3 Podium */}
        <section className="nova-lb-section" aria-label="Top 3 Leaders">
          <div className="nova-lb-podium">
            {topThree.map((entry) => (
              <article
                key={entry.playerName}
                className={`nova-lb-podium-card nova-lb-podium-card--${entry.rank}`}
              >
                <div className="nova-lb-podium-head">
                  <span className="nova-lb-podium-rank">{entry.rankLabel}</span>
                  <span className={`nova-lb-tier nova-lb-tier--${entry.rankTitle.toLowerCase()}`}>
                    {entry.rankTitle}
                  </span>
                </div>

                <div className="nova-lb-podium-name">{entry.playerName}</div>

                <div className="nova-lb-podium-metrics">
                  <div className="nova-lb-metric">
                    <span className="nova-lb-metric-label">LVL</span>
                    <span className="nova-lb-metric-val">{entry.level}</span>
                  </div>
                  <div className="nova-lb-metric nova-lb-metric--right">
                    <span className="nova-lb-metric-label">XP</span>
                    <span className="nova-lb-metric-val nova-lb-metric-val--xp">
                      {entry.points.toLocaleString()}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Search + Tier Filters */}
        <section className="nova-lb-section" aria-label="Full Rankings">
          <div className="nova-lb-controls">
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
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search @player, tier, or rank..."
                aria-label="Search leaderboard players"
                className="nova-lb-search"
              />
            </div>

            <div className="nova-lb-filters" role="tablist" aria-label="Filter by rank tier">
              {TIER_FILTERS.map((tier) => {
                const isActive = activeTier === tier;
                const count = tierCounts[tier] ?? 0;
                return (
                  <button
                    key={tier}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`nova-lb-filter-pill${isActive ? ' is-active' : ''}`}
                    onClick={() => handleSelectTier(tier)}
                  >
                    <span>{tier === 'ALL' ? 'All' : tier}</span>
                    <span className="nova-lb-filter-count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="nova-lb-table">
            <div className="nova-lb-table-head" aria-hidden="true">
              <span>#</span>
              <span>Player</span>
              <span className="nova-lb-col-tier">Tier</span>
              <span className="nova-lb-col-lvl">Lvl</span>
              <span className="nova-lb-col-xp">XP</span>
            </div>

            {filteredRows.length === 0 ? (
              <div className="nova-lb-empty">
                No players match &ldquo;{query}&rdquo;. Try another handle or select All.
              </div>
            ) : (
              <>
                <ol className="nova-lb-rows" aria-label="Ranked players">
                  {visibleRows.map((row) => (
                    <li
                      key={row.playerName}
                      className={`nova-lb-row${row.isFirst ? ' nova-lb-row--first' : ''}`}
                    >
                      <span
                        className={`nova-lb-row-rank${row.isTopThree ? ' nova-lb-row-rank--top' : ''}`}
                      >
                        {row.rankLabel}
                      </span>
                      <span className="nova-lb-row-name">{row.playerName}</span>
                      <span className="nova-lb-col-tier">
                        <span
                          className={`nova-lb-tier nova-lb-tier--${row.rankTitle.toLowerCase()}`}
                        >
                          {row.rankTitle}
                        </span>
                      </span>
                      <span className="nova-lb-row-lvl">{row.level}</span>
                      <span className="nova-lb-row-xp">{row.points.toLocaleString()}</span>
                    </li>
                  ))}
                </ol>

                {filteredRows.length > PAGE_SIZE && (
                  <div className="nova-lb-pagination">
                    <span className="nova-lb-page-meta">
                      {showingFrom}–{showingTo} of {filteredRows.length.toLocaleString()}
                    </span>

                    <div className="nova-lb-page-actions">
                      {!showAll && (
                        <>
                          <button
                            type="button"
                            className="nova-lb-page-btn"
                            disabled={safePage <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                          >
                            Prev
                          </button>
                          <span className="nova-lb-page-num">
                            {safePage}/{totalPages}
                          </span>
                          <button
                            type="button"
                            className="nova-lb-page-btn"
                            disabled={safePage >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          >
                            Next
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        className={`nova-lb-page-btn${showAll ? ' is-active' : ''}`}
                        onClick={() => {
                          setShowAll((prev) => !prev);
                          setPage(1);
                        }}
                      >
                        {showAll ? 'Paginate' : 'Show All'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Minimal Rank Tiers Legend */}
        <section className="nova-lb-tiers-section" aria-label="XP Rank Tiers">
          <div className="nova-rules-group-head">
            <h2 className="nova-rules-group-title">RANK TIERS</h2>
            <span className="nova-rules-group-line" aria-hidden="true" />
          </div>

          <p className="nova-lb-tiers-note">
            250 XP per level · 45s chat cooldown · Married couples earn +10% XP
          </p>

          <div className="nova-lb-tiers-grid">
            {XP_RANK_TIERS.map((tier) => (
              <div
                key={tier.title}
                className={`nova-lb-tier-item${tier.title === 'APEX' ? ' nova-lb-tier-item--apex' : ''}`}
              >
                <span className="nova-lb-tier-lvl">
                  {String(tier.minLevel).padStart(2, '0')}
                  {tier.title === 'APEX' ? '+' : ''}
                </span>
                <span className="nova-lb-tier-name">{tier.title}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
