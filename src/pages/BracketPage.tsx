import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  SAMPLE_BRACKET_NAMES,
  adjustMatchScore,
  createTournament,
  formatResultsForChat,
  formatRoundForChat,
  getRoundLabel,
  parsePlayerList,
  resetMatchResult,
  setMatchWinner,
  type BracketMatch,
  type BracketTournament,
} from '../utils/bracketEngine';
import { soundEngine } from '../utils/soundEngine';
import './bracket.css';

interface BracketPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const STORAGE_KEY = 'nb_mobile_bracket_v1';

function loadSavedTournament(): BracketTournament | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BracketTournament;
    if (parsed && Array.isArray(parsed.players) && Array.isArray(parsed.matches)) {
      return parsed;
    }
  } catch {
    // ignore corrupted storage
  }
  return null;
}

export default function BracketPage({ onNavigate }: BracketPageProps) {
  const [tournament, setTournament] = useState<BracketTournament | null>(() =>
    loadSavedTournament(),
  );
  const [history, setHistory] = useState<BracketTournament[]>([]);
  const [mode, setMode] = useState<'create' | 'live'>(() =>
    loadSavedTournament() ? 'live' : 'create',
  );
  const [liveView, setLiveView] = useState<'rounds' | 'tree'>('rounds');
  const [selectedRound, setSelectedRound] = useState(0);
  const [treeZoom, setTreeZoom] = useState(1);
  const [sheetMatchId, setSheetMatchId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Create form state
  const [title, setTitle] = useState('Nova Blaze Showdown');
  const [rawInput, setRawInput] = useState(SAMPLE_BRACKET_NAMES.slice(0, 8).join('\n'));
  const [shuffleDraw, setShuffleDraw] = useState(true);
  const [includeThirdPlace, setIncludeThirdPlace] = useState(true);

  const parsedNames = useMemo(() => parsePlayerList(rawInput, 64), [rawInput]);

  useEffect(() => {
    if (!tournament) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tournament));
    } catch {
      // ignore quota errors
    }
  }, [tournament]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2000);
  };

  const commitTournament = (next: BracketTournament) => {
    if (tournament) {
      setHistory((prev) => [...prev.slice(-19), tournament]);
    }
    setTournament(next);
  };

  const handleGenerate = () => {
    if (parsedNames.length < 2) return;
    const next = createTournament(parsedNames, {
      title,
      shuffle: shuffleDraw,
      includeThirdPlace,
    });
    setHistory([]);
    setTournament(next);
    setSelectedRound(0);
    setMode('live');
    setLiveView('rounds');
    soundEngine.playAdvance();
    showToast(`Bracket ready · ${next.players.length} players`);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setTournament(previous);
    soundEngine.playTap();
    showToast('Undid last change');
  };

  const playersById = useMemo(
    () => new Map((tournament?.players ?? []).map((p) => [p.id, p])),
    [tournament],
  );

  const finalMatch = useMemo(() => {
    if (!tournament) return null;
    return (
      tournament.matches.find(
        (m) => !m.isThirdPlace && m.round === tournament.totalRounds - 1,
      ) ?? null
    );
  }, [tournament]);

  const thirdMatch = useMemo(
    () => tournament?.matches.find((m) => m.isThirdPlace) ?? null,
    [tournament],
  );

  const champion = finalMatch?.winnerId ? playersById.get(finalMatch.winnerId) ?? null : null;
  const runnerUp = useMemo(() => {
    if (!finalMatch?.winnerId) return null;
    const loserId = finalMatch.winnerId === finalMatch.p1Id ? finalMatch.p2Id : finalMatch.p1Id;
    return loserId ? playersById.get(loserId) ?? null : null;
  }, [finalMatch, playersById]);
  const thirdPlacePlayer = thirdMatch?.winnerId
    ? playersById.get(thirdMatch.winnerId) ?? null
    : null;

  const roundMatches = useMemo(() => {
    if (!tournament) return [];
    return tournament.matches.filter((m) => m.round === selectedRound);
  }, [tournament, selectedRound]);

  const sheetMatch = useMemo(
    () => tournament?.matches.find((m) => m.id === sheetMatchId) ?? null,
    [tournament, sheetMatchId],
  );

  const handlePickWinner = (match: BracketMatch, winnerId: string) => {
    if (!tournament || !match.p1Id || !match.p2Id) return;
    const next = setMatchWinner(tournament, match.id, winnerId);
    commitTournament(next);
    const isFinal = !match.isThirdPlace && match.round === tournament.totalRounds - 1;
    if (isFinal) {
      soundEngine.playWin();
      showToast(`Champion: ${playersById.get(winnerId)?.name ?? ''}`);
    } else {
      soundEngine.playAdvance();
    }
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    soundEngine.playTap();
    showToast(label);
  };

  // Compute clean visual tree geometry for horizontal scrollable Tree View
  const treeLayout = useMemo(() => {
    if (!tournament) return null;
    const CARD_W = 204;
    const CARD_H = 74;
    const COL_GAP = 42;
    const BASE_GAP = 16;
    const HEADER_H = 28;
    const mainMatches = tournament.matches.filter((m) => !m.isThirdPlace);
    const r0Count = mainMatches.filter((m) => m.round === 0).length;
    const unitH = CARD_H + BASE_GAP;
    const totalH = Math.max(220, HEADER_H + r0Count * unitH + 24);
    const totalW = tournament.totalRounds * (CARD_W + COL_GAP) - COL_GAP + 16;

    const coords = new Map<string, { x: number; y: number }>();
    for (let r = 0; r < tournament.totalRounds; r += 1) {
      const colMatches = mainMatches.filter((m) => m.round === r);
      const step = unitH * Math.pow(2, r);
      const offsetY = HEADER_H + (step - CARD_H) / 2;
      colMatches.forEach((m, idx) => {
        coords.set(m.id, {
          x: r * (CARD_W + COL_GAP),
          y: offsetY + idx * step,
        });
      });
    }

    const lines: Array<{ d: string; active: boolean; key: string }> = [];
    for (const m of mainMatches) {
      if (!m.nextMatchId) continue;
      const from = coords.get(m.id);
      const to = coords.get(m.nextMatchId);
      if (!from || !to) continue;
      const x1 = from.x + CARD_W;
      const y1 = from.y + CARD_H / 2;
      const x2 = to.x;
      const y2 = to.y + CARD_H / 2;
      const midX = x1 + COL_GAP / 2;
      lines.push({
        key: `${m.id}->${m.nextMatchId}`,
        d: `M ${x1} ${y1} H ${midX} V ${y2} H ${x2}`,
        active: Boolean(m.winnerId),
      });
    }

    return { CARD_W, CARD_H, COL_GAP, totalW, totalH, mainMatches, coords, lines };
  }, [tournament]);

  const bracketPreviewSize = useMemo(() => {
    const n = parsedNames.length;
    if (n < 2) return { rounds: 0, byes: 0 };
    let size = 2;
    while (size < n) size *= 2;
    return { rounds: Math.round(Math.log2(size)), byes: size - n };
  }, [parsedNames.length]);

  const renderMatchCard = (match: BracketMatch, compactSheet = false) => {
    const p1 = match.p1Id ? playersById.get(match.p1Id) ?? null : null;
    const p2 = match.p2Id ? playersById.get(match.p2Id) ?? null : null;
    const canPlay = Boolean(p1 && p2 && !match.isBye);
    const isDone = Boolean(match.winnerId);

    return (
      <article
        key={match.id}
        className={`nova-match-card${canPlay && !isDone ? ' is-ready' : ''}${
          isDone ? ' is-done' : ''
        }`}
      >
        <div className="nova-match-card-head">
          <span className="nova-match-num">
            {match.isThirdPlace ? '3RD PLACE MATCH' : `MATCH ${match.matchNumber}`}
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {match.isBye ? (
              <span className="nova-match-status">BYE · AUTO</span>
            ) : isDone ? (
              <>
                <span className="nova-match-status nova-match-status--done">DONE</span>
                <button
                  type="button"
                  className="nova-match-reset"
                  onClick={() => {
                    if (!tournament) return;
                    commitTournament(resetMatchResult(tournament, match.id));
                    soundEngine.playTap();
                  }}
                >
                  Reset
                </button>
              </>
            ) : canPlay ? (
              <span className="nova-match-status nova-match-status--ready">TAP WINNER</span>
            ) : (
              <span className="nova-match-status">WAITING</span>
            )}
          </div>
        </div>

        <div className="nova-match-slots">
          {[
            { slot: 1 as const, player: p1, score: match.score1 },
            { slot: 2 as const, player: p2, score: match.score2 },
          ].map(({ slot, player, score }) => {
            const isWinner = Boolean(player && match.winnerId === player.id);
            const isLoser = Boolean(player && match.winnerId && match.winnerId !== player.id);
            return (
              <div className="nova-slot-row" key={slot}>
                <button
                  type="button"
                  className={`nova-slot-btn${isWinner ? ' is-winner' : ''}${
                    isLoser ? ' is-loser' : ''
                  }`}
                  disabled={!canPlay || !player}
                  onClick={() => {
                    if (player && canPlay) {
                      handlePickWinner(match, player.id);
                      if (compactSheet) setSheetMatchId(null);
                    }
                  }}
                >
                  <span className="nova-slot-left">
                    <span className="nova-slot-seed">{player ? player.seed : '—'}</span>
                    <span className={`nova-slot-name${!player ? ' is-tbd' : ''}`}>
                      {player ? player.name : match.isBye ? 'BYE' : 'Waiting for winner…'}
                    </span>
                  </span>
                  {isWinner && <span className="nova-slot-win-tag">WIN ✓</span>}
                </button>

                {canPlay && (
                  <div className="nova-score-step" aria-label={`Score for ${player?.name ?? ''}`}>
                    <button
                      type="button"
                      aria-label="Decrease score"
                      onClick={() => {
                        if (!tournament) return;
                        setTournament(adjustMatchScore(tournament, match.id, slot, -1));
                      }}
                    >
                      −
                    </button>
                    <span className="nova-score-val">{score}</span>
                    <button
                      type="button"
                      aria-label="Increase score"
                      onClick={() => {
                        if (!tournament) return;
                        setTournament(adjustMatchScore(tournament, match.id, slot, 1));
                      }}
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </article>
    );
  };

  return (
    <div className="nova-tool-page">
      <div
        className={`nova-tool-container${
          mode === 'live' && liveView === 'tree' ? ' nova-tool-container--wide' : ''
        }`}
      >
        <div className="nova-tool-topbar">
          <button
            type="button"
            className="nova-tool-back"
            onClick={() => onNavigate('/arena')}
          >
            ← Arena
          </button>

          {tournament && mode === 'live' && history.length > 0 && (
            <button type="button" className="nova-tool-mute" onClick={handleUndo}>
              ↩ Undo
            </button>
          )}
        </div>

        <header className="nova-tool-hero">
          <h1 className="nova-tool-title">BRACKET</h1>
          <p className="nova-tool-subtitle">
            Paste players from Plato chat, tap winners to advance, and copy matchups in one tap.
          </p>
        </header>

        {/* Top Switcher */}
        <div className="nova-seg-tabs" role="tablist" aria-label="Bracket mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'live'}
            className={`nova-seg-tab${mode === 'live' ? ' is-active' : ''}`}
            disabled={!tournament}
            onClick={() => tournament && setMode('live')}
          >
            Live Bracket
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'create'}
            className={`nova-seg-tab${mode === 'create' ? ' is-active' : ''}`}
            onClick={() => setMode('create')}
          >
            {tournament ? '+ New Bracket' : 'Create Bracket'}
          </button>
        </div>

        {mode === 'create' || !tournament ? (
          <section className="nova-glass-panel" aria-label="Create Tournament Bracket">
            <div className="nova-field">
              <label htmlFor="nb-bracket-title" className="nova-field-label">
                Tournament Name
              </label>
              <input
                id="nb-bracket-title"
                type="text"
                className="nova-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Friday 1v1 Ocho Cup"
                maxLength={48}
              />
            </div>

            <div className="nova-field">
              <div className="nova-field-head">
                <label htmlFor="nb-bracket-players" className="nova-field-label">
                  Players / Teams
                </label>
                <span className="nova-field-hint">1 per line, commas, or @mentions</span>
              </div>
              <textarea
                id="nb-bracket-players"
                className="nova-textarea"
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                placeholder={'@TUHIN\n@Dice\n@zuriah\n@Hawtshot'}
              />
            </div>

            <div className="nova-quick-row">
              <button
                type="button"
                className="nova-chip-btn"
                onClick={() => setRawInput(SAMPLE_BRACKET_NAMES.slice(0, 4).join('\n'))}
              >
                Demo 4P
              </button>
              <button
                type="button"
                className="nova-chip-btn"
                onClick={() => setRawInput(SAMPLE_BRACKET_NAMES.slice(0, 8).join('\n'))}
              >
                Demo 8P
              </button>
              <button
                type="button"
                className="nova-chip-btn"
                onClick={() => setRawInput(SAMPLE_BRACKET_NAMES.slice(0, 16).join('\n'))}
              >
                Demo 16P
              </button>
              <button
                type="button"
                className="nova-chip-btn nova-chip-btn--danger"
                onClick={() => setRawInput('')}
              >
                Clear
              </button>
            </div>

            <div className="nova-parsed-summary">
              <span>
                <span className="nova-parsed-count">{parsedNames.length}</span> players ready
              </span>
              <span>
                {parsedNames.length >= 2
                  ? `${bracketPreviewSize.rounds} rounds${
                      bracketPreviewSize.byes > 0 ? ` · ${bracketPreviewSize.byes} byes` : ''
                    }`
                  : 'Add at least 2 names'}
              </span>
            </div>

            <div className="nova-toggle-row">
              <button
                type="button"
                className={`nova-toggle-pill${shuffleDraw ? ' is-on' : ''}`}
                onClick={() => setShuffleDraw((v) => !v)}
              >
                <span>Shuffle Draw</span>
                <span className="nova-toggle-dot">{shuffleDraw ? '✓' : ''}</span>
              </button>

              <button
                type="button"
                className={`nova-toggle-pill${includeThirdPlace ? ' is-on' : ''}`}
                onClick={() => setIncludeThirdPlace((v) => !v)}
              >
                <span>3rd Place Match</span>
                <span className="nova-toggle-dot">{includeThirdPlace ? '✓' : ''}</span>
              </button>
            </div>

            <button
              type="button"
              className="nova-primary-pill"
              disabled={parsedNames.length < 2}
              onClick={handleGenerate}
            >
              <span>Generate Bracket</span>
              <span aria-hidden="true">→</span>
            </button>
          </section>
        ) : (
          <section aria-label="Live Bracket">
            {/* Champion Spotlight */}
            {champion && (
              <div className="nova-champ-card" role="status">
                <div className="nova-champ-inner">
                  <span className="nova-champ-pill">★ TOURNAMENT CHAMPION</span>
                  <h2 className="nova-champ-name">{champion.name}</h2>
                  <p className="nova-champ-podium-sub">
                    {runnerUp ? `2nd: ${runnerUp.name}` : ''}
                    {thirdPlacePlayer ? ` · 3rd: ${thirdPlacePlayer.name}` : ''}
                  </p>
                  <button
                    type="button"
                    className="nova-primary-pill"
                    onClick={() =>
                      void handleCopyText(formatResultsForChat(tournament), 'Copied results!')
                    }
                  >
                    Copy Final Results
                  </button>
                </div>
              </div>
            )}

            {/* Header & View Switch */}
            <div className="nova-glass-panel nova-bracket-head-card">
              <div className="nova-bracket-meta-top">
                <div>
                  <h2 className="nova-bracket-tour-name">{tournament.title}</h2>
                  <p className="nova-bracket-tour-sub">
                    {tournament.players.length} Players · {tournament.totalRounds} Rounds
                  </p>
                </div>
              </div>

              <div className="nova-bracket-toolbar">
                <div className="nova-view-switch" role="tablist" aria-label="Bracket view style">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={liveView === 'rounds'}
                    className={liveView === 'rounds' ? 'is-active' : ''}
                    onClick={() => setLiveView('rounds')}
                  >
                    Rounds
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={liveView === 'tree'}
                    className={liveView === 'tree' ? 'is-active' : ''}
                    onClick={() => setLiveView('tree')}
                  >
                    Tree View
                  </button>
                </div>

                <div className="nova-bracket-tools-right">
                  <button
                    type="button"
                    className="nova-chip-btn"
                    onClick={() =>
                      void handleCopyText(
                        formatRoundForChat(tournament, selectedRound),
                        `Copied ${getRoundLabel(selectedRound, tournament.totalRounds)}!`,
                      )
                    }
                  >
                    Copy Round
                  </button>
                </div>
              </div>
            </div>

            {liveView === 'rounds' ? (
              <>
                <div className="nova-round-pills" role="tablist" aria-label="Tournament rounds">
                  {Array.from({ length: tournament.totalRounds }, (_, r) => {
                    const list = tournament.matches.filter((m) => m.round === r && !m.isBye);
                    const done = list.filter((m) => Boolean(m.winnerId)).length;
                    return (
                      <button
                        key={r}
                        type="button"
                        role="tab"
                        aria-selected={selectedRound === r}
                        className={`nova-round-pill${selectedRound === r ? ' is-active' : ''}`}
                        onClick={() => setSelectedRound(r)}
                      >
                        <span>{getRoundLabel(r, tournament.totalRounds)}</span>
                        <span className="nova-round-pill-badge">
                          {done === list.length && list.length > 0 ? '✓' : `${done}/${list.length}`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="nova-match-list">
                  {roundMatches.map((match) => renderMatchCard(match))}
                </div>
              </>
            ) : (
              treeLayout && (
                <div className="nova-tree-wrap">
                  <div className="nova-tree-bar">
                    <span className="nova-tree-hint">Swipe sideways · Tap any match to score</span>
                    <div className="nova-tree-zoom">
                      <button
                        type="button"
                        onClick={() => setTreeZoom((z) => Math.max(0.75, +(z - 0.1).toFixed(2)))}
                      >
                        −
                      </button>
                      <button type="button" onClick={() => setTreeZoom(1)}>
                        {Math.round(treeZoom * 100)}%
                      </button>
                      <button
                        type="button"
                        onClick={() => setTreeZoom((z) => Math.min(1.25, +(z + 0.1).toFixed(2)))}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="nova-tree-scroll">
                    <div
                      className="nova-tree-board"
                      style={{
                        width: `${treeLayout.totalW}px`,
                        height: `${treeLayout.totalH}px`,
                        transform: `scale(${treeZoom})`,
                      }}
                    >
                      {/* Round headers */}
                      {Array.from({ length: tournament.totalRounds }, (_, r) => (
                        <span
                          key={r}
                          className="nova-tree-round-label"
                          style={{
                            left: `${r * (treeLayout.CARD_W + treeLayout.COL_GAP)}px`,
                            width: `${treeLayout.CARD_W}px`,
                          }}
                        >
                          {getRoundLabel(r, tournament.totalRounds)}
                        </span>
                      ))}

                      {/* Connector SVG */}
                      <svg
                        width={treeLayout.totalW}
                        height={treeLayout.totalH}
                        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
                        aria-hidden="true"
                      >
                        {treeLayout.lines.map((ln) => (
                          <path
                            key={ln.key}
                            d={ln.d}
                            fill="none"
                            stroke={ln.active ? '#6DFBFD' : 'rgba(255,255,255,0.22)'}
                            strokeWidth={ln.active ? 2.2 : 1.5}
                            strokeLinecap="round"
                          />
                        ))}
                      </svg>

                      {/* Match cards */}
                      {treeLayout.mainMatches.map((m) => {
                        const pos = treeLayout.coords.get(m.id);
                        if (!pos) return null;
                        const p1 = m.p1Id ? playersById.get(m.p1Id) ?? null : null;
                        const p2 = m.p2Id ? playersById.get(m.p2Id) ?? null : null;
                        const isReady = Boolean(p1 && p2 && !m.winnerId && !m.isBye);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            className={`nova-tree-node${isReady ? ' is-ready' : ''}${
                              m.winnerId ? ' is-done' : ''
                            }`}
                            style={{
                              left: `${pos.x}px`,
                              top: `${pos.y}px`,
                              width: `${treeLayout.CARD_W}px`,
                              height: `${treeLayout.CARD_H}px`,
                            }}
                            onClick={() => {
                              if (!m.isBye) setSheetMatchId(m.id);
                            }}
                          >
                            <div
                              className={`nova-tree-row${
                                p1 && m.winnerId === p1.id ? ' is-winner' : ''
                              }`}
                            >
                              <span className="nova-tree-row-name">
                                {p1 ? `${p1.seed}. ${p1.name}` : m.isBye ? 'BYE' : 'TBD'}
                              </span>
                              <span className="nova-tree-row-score">
                                {m.winnerId || m.score1 > 0 ? m.score1 : ''}
                              </span>
                            </div>
                            <div
                              className={`nova-tree-row${
                                p2 && m.winnerId === p2.id ? ' is-winner' : ''
                              }`}
                            >
                              <span className="nova-tree-row-name">
                                {p2 ? `${p2.seed}. ${p2.name}` : m.isBye ? 'BYE' : 'TBD'}
                              </span>
                              <span className="nova-tree-row-score">
                                {m.winnerId || m.score2 > 0 ? m.score2 : ''}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )
            )}
          </section>
        )}
      </div>

      {/* Bottom Sheet for scoring from Tree View */}
      {sheetMatch &&
        createPortal(
          <div
            className="nova-sheet-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Score match"
            onClick={() => setSheetMatchId(null)}
          >
            <div className="nova-sheet" onClick={(e) => e.stopPropagation()}>
              {renderMatchCard(sheetMatch, true)}
              <button
                type="button"
                className="nova-secondary-pill"
                style={{ width: '100%', marginTop: '12px' }}
                onClick={() => setSheetMatchId(null)}
              >
                Close
              </button>
            </div>
          </div>,
          document.body,
        )}

      {toast && <div className="nova-toast">{toast}</div>}
    </div>
  );
}
