import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  ExpandIcon,
  MinusIcon,
  PlusIcon,
  RotateScreenIcon,
  TrophyIcon,
  UndoIcon,
} from '../components/ArenaIcons';
import { NovaLogo } from '../components/NovaLogo';
import {
  MAX_BRACKET_PLAYERS,
  adjustMatchScore,
  computeStandings,
  createTournament,
  formatMatchesForChat,
  formatResultsForChat,
  generateDemoNames,
  getElimRoundLabel,
  getTournamentChampion,
  parsePlayerList,
  resetMatchResult,
  setMatchWinner,
  startGroupKnockout,
  type BracketFormat,
  type BracketMatch,
  type BracketTournament,
} from '../utils/bracketEngine';
import './bracket.css';

interface BracketPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const STORAGE_KEY = 'nb_mobile_bracket_v2';
const PREFILL_KEY = 'nb_prefill_bracket_names';

const FORMAT_OPTIONS: Array<{ id: BracketFormat; name: string; desc: string }> = [
  { id: 'single_elim', name: 'Single Elim', desc: 'Classic knockout up to 100P' },
  { id: 'double_elim', name: 'Double Elim', desc: 'Winners + Losers + Grand Final' },
  { id: 'round_robin', name: 'Round Robin', desc: 'Everyone plays everyone' },
  { id: 'groups', name: 'Groups + Finals', desc: 'Group stage then top 2 knockout' },
];

/** Strict Nova Blaze cosmic celebration canvas (white, cyan, ice-lavender ONLY — zero gold/rainbow) */
function BracketChampBurst() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const resize = () => {
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const colors = ['#FFFFFF', '#6DFBFD', '#CAD2F9', '#60A5FA', '#A5B4FC'];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.44;
    const particles = Array.from({ length: 72 }, (_, idx) => {
      const a = (Math.PI * 2 * idx) / 72 + (Math.random() - 0.5) * 0.35;
      const sp = 3 + Math.random() * 8.2;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2.4,
        r: 3 + Math.random() * 4.8,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.18,
        color: colors[idx % colors.length],
        alpha: 1,
      };
    });

    let rafId = 0;
    const start = performance.now();
    const frame = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;
      for (const p of particles) {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.12;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        if (elapsed > 1700) p.alpha = Math.max(0, p.alpha - 0.022);
        if (p.alpha <= 0.01) continue;
        alive += 1;
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 1.45);
        ctx.quadraticCurveTo(0, 0, p.r * 1.45, 0);
        ctx.quadraticCurveTo(0, 0, 0, p.r * 1.45);
        ctx.quadraticCurveTo(0, 0, -p.r * 1.45, 0);
        ctx.quadraticCurveTo(0, 0, 0, -p.r * 1.45);
        ctx.fill();
        ctx.restore();
      }
      if (alive > 0 && elapsed < 4200) rafId = window.requestAnimationFrame(frame);
    };
    rafId = window.requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="nova-win-confetti" aria-hidden="true" />;
}

function loadSaved(): BracketTournament | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as BracketTournament;
    if (parsed && Array.isArray(parsed.players) && Array.isArray(parsed.matches)) return parsed;
  } catch {
    // ignore
  }
  return null;
}

export default function BracketPage({ onNavigate }: BracketPageProps) {
  const [tournament, setTournament] = useState<BracketTournament | null>(() => loadSaved());
  const [history, setHistory] = useState<BracketTournament[]>([]);
  const [mode, setMode] = useState<'create' | 'live'>(() => {
    try {
      if (window.sessionStorage.getItem(PREFILL_KEY)) return 'create';
    } catch {
      // ignore
    }
    return loadSaved() ? 'live' : 'create';
  });

  // Create form state
  const [title, setTitle] = useState('Nova Blaze Showdown');
  const [format, setFormat] = useState<BracketFormat>('single_elim');
  const [rawInput, setRawInput] = useState(() => {
    try {
      const prefill = window.sessionStorage.getItem(PREFILL_KEY);
      if (prefill) {
        window.sessionStorage.removeItem(PREFILL_KEY);
        return prefill;
      }
    } catch {
      // ignore
    }
    return generateDemoNames(8).join('\n');
  });
  const [shuffleDraw, setShuffleDraw] = useState(true);
  const [includeThirdPlace, setIncludeThirdPlace] = useState(true);
  const [groupCount, setGroupCount] = useState(2);

  // Live view state
  const [liveView, setLiveView] = useState<'rounds' | 'tree' | 'standings'>('rounds');
  const [laneTab, setLaneTab] = useState<'winners' | 'losers' | 'grand_final'>('winners');
  const [groupTab, setGroupTab] = useState<string>('A');
  const [selectedRound, setSelectedRound] = useState(0);
  const [treeZoom, setTreeZoom] = useState(1);
  const [fullViewOpen, setFullViewOpen] = useState(false);
  const [rotatedLandscape, setRotatedLandscape] = useState(false);
  const [sheetMatchId, setSheetMatchId] = useState<string | null>(null);
  const [showChampModal, setShowChampModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const parsedNames = useMemo(() => parsePlayerList(rawInput, MAX_BRACKET_PLAYERS), [rawInput]);

  useEffect(() => {
    if (!tournament) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tournament));
    } catch {
      // ignore
    }
  }, [tournament]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2000);
  };

  const commit = (next: BracketTournament) => {
    if (tournament) setHistory((prev) => [...prev.slice(-19), tournament]);
    setTournament(next);
  };

  const handleGenerate = () => {
    if (parsedNames.length < 2) return;
    const next = createTournament(parsedNames, {
      title,
      format,
      shuffle: shuffleDraw,
      includeThirdPlace,
      groupCount,
    });
    setHistory([]);
    setTournament(next);
    setSelectedRound(0);
    setLaneTab('winners');
    setGroupTab('A');
    setLiveView('rounds');
    setMode('live');
    setShowChampModal(false);
    showToast(`Bracket ready · ${next.players.length} players`);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    setTournament(history[history.length - 1]);
    setHistory((prev) => prev.slice(0, -1));
    showToast('Undid last change');
  };

  const playersById = useMemo(
    () => new Map((tournament?.players ?? []).map((p) => [p.id, p])),
    [tournament],
  );

  const standings = useMemo(
    () => (tournament ? computeStandings(tournament) : []),
    [tournament],
  );

  const { champion, runnerUp, thirdPlace } = useMemo(
    () =>
      tournament
        ? getTournamentChampion(tournament)
        : { champion: null, runnerUp: null, thirdPlace: null },
    [tournament],
  );

  // Overall progress count
  const progressStats = useMemo(() => {
    if (!tournament) return { done: 0, total: 0, pct: 0 };
    const playable = tournament.matches.filter((m) => !m.isBye);
    const done = playable.filter((m) => Boolean(m.winnerId)).length;
    const total = playable.length;
    return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [tournament]);

  const hasTreeView =
    tournament &&
    (tournament.format === 'single_elim' ||
      tournament.format === 'double_elim' ||
      (tournament.format === 'groups' && tournament.knockoutStarted));

  const hasStandings =
    tournament && (tournament.format === 'round_robin' || tournament.format === 'groups');

  const groupLetters = useMemo(() => {
    if (!tournament || tournament.format !== 'groups') return [];
    return Array.from(new Set(tournament.players.map((p) => p.group).filter(Boolean))) as string[];
  }, [tournament]);

  // Determine matches shown in Rounds view
  const activeRoundList = useMemo(() => {
    if (!tournament) return { roundsCount: 0, matches: [] as BracketMatch[], label: '' };

    if (tournament.format === 'round_robin') {
      const roundsCount = tournament.winnersRounds;
      const safeR = Math.min(selectedRound, Math.max(0, roundsCount - 1));
      return {
        roundsCount,
        matches: tournament.matches.filter((m) => m.lane === 'round_robin' && m.round === safeR),
        label: `Round ${safeR + 1}`,
      };
    }

    if (tournament.format === 'groups' && !tournament.knockoutStarted) {
      const gMatches = tournament.matches.filter((m) => m.lane === 'group' && m.group === groupTab);
      const maxR = gMatches.reduce((mx, m) => Math.max(mx, m.round), 0) + 1;
      const safeR = Math.min(selectedRound, Math.max(0, maxR - 1));
      return {
        roundsCount: maxR,
        matches: gMatches.filter((m) => m.round === safeR),
        label: `Group ${groupTab} · Round ${safeR + 1}`,
      };
    }

    if (tournament.format === 'double_elim') {
      if (laneTab === 'grand_final') {
        return {
          roundsCount: 1,
          matches: tournament.matches.filter((m) => m.lane === 'grand_final'),
          label: 'Grand Final',
        };
      }
      if (laneTab === 'losers') {
        const safeR = Math.min(selectedRound, Math.max(0, tournament.losersRounds - 1));
        return {
          roundsCount: tournament.losersRounds,
          matches: tournament.matches.filter((m) => m.lane === 'losers' && m.round === safeR),
          label: getElimRoundLabel(safeR, tournament.losersRounds, 'losers'),
        };
      }
    }

    const roundsCount = tournament.winnersRounds;
    const safeR = Math.min(selectedRound, Math.max(0, roundsCount - 1));
    const list = tournament.matches.filter(
      (m) =>
        (m.lane === 'winners' && m.round === safeR) ||
        (m.lane === 'third_place' && safeR === roundsCount - 1),
    );
    return {
      roundsCount,
      matches: list,
      label: getElimRoundLabel(safeR, roundsCount, 'winners'),
    };
  }, [tournament, selectedRound, laneTab, groupTab]);

  // Tree geometry for Winners (or Losers) elimination lane
  const treeLayout = useMemo(() => {
    if (!tournament || !hasTreeView) return null;
    const activeLane: 'winners' | 'losers' =
      tournament.format === 'double_elim' && laneTab === 'losers' ? 'losers' : 'winners';
    const laneMatches = tournament.matches.filter((m) => m.lane === activeLane);
    const totalRounds =
      activeLane === 'losers' ? tournament.losersRounds : tournament.winnersRounds;
    if (laneMatches.length === 0 || totalRounds === 0) return null;

    const CARD_W = 204;
    const CARD_H = 72;
    const COL_GAP = 46;
    const BASE_GAP = 14;
    const HEADER_H = 30;
    const r0Count = Math.max(1, laneMatches.filter((m) => m.round === 0).length);
    const unitH = CARD_H + BASE_GAP;
    const totalH = Math.max(230, HEADER_H + r0Count * unitH + 24);
    const includeGF = tournament.format === 'double_elim' && activeLane === 'winners';
    const colCount = totalRounds + (includeGF ? 1 : 0);
    const totalW = colCount * (CARD_W + COL_GAP) - COL_GAP + 20;

    const coords = new Map<string, { x: number; y: number }>();
    for (let r = 0; r < totalRounds; r += 1) {
      const col = laneMatches.filter((m) => m.round === r);
      const step = (r0Count * unitH) / Math.max(1, col.length);
      col.forEach((m, idx) => {
        coords.set(m.id, {
          x: r * (CARD_W + COL_GAP),
          y: HEADER_H + idx * step + (step - CARD_H) / 2,
        });
      });
    }

    const displayMatches = [...laneMatches];
    if (includeGF) {
      const gf = tournament.matches.find((m) => m.lane === 'grand_final');
      if (gf) {
        displayMatches.push(gf);
        coords.set(gf.id, {
          x: totalRounds * (CARD_W + COL_GAP),
          y: HEADER_H + (r0Count * unitH - CARD_H) / 2,
        });
      }
    }

    const lines: Array<{ d: string; active: boolean; key: string }> = [];
    for (const m of displayMatches) {
      if (!m.nextWinMatchId) continue;
      const from = coords.get(m.id);
      const to = coords.get(m.nextWinMatchId);
      if (!from || !to) continue;
      const x1 = from.x + CARD_W;
      const y1 = from.y + CARD_H / 2;
      const x2 = to.x;
      const y2 = to.y + CARD_H / 2;
      const midX = x1 + COL_GAP / 2;
      lines.push({
        key: `${m.id}->${m.nextWinMatchId}`,
        d: `M ${x1} ${y1} H ${midX} V ${y2} H ${x2}`,
        active: Boolean(m.winnerId),
      });
    }

    return {
      CARD_W,
      CARD_H,
      COL_GAP,
      totalW,
      totalH,
      totalRounds,
      includeGF,
      activeLane,
      displayMatches,
      coords,
      lines,
    };
  }, [tournament, hasTreeView, laneTab]);

  const handlePickWinner = (match: BracketMatch, winnerId: string) => {
    if (!tournament || !match.p1Id || !match.p2Id) return;
    const prevChampId = champion?.id ?? null;
    const next = setMatchWinner(tournament, match.id, winnerId);
    commit(next);
    const nextChamp = getTournamentChampion(next).champion;
    if (nextChamp && nextChamp.id !== prevChampId) {
      setShowChampModal(true);
    }
  };

  const handleCopy = async (text: string, msg: string) => {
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
    showToast(msg);
  };

  const openFullView = async () => {
    setFullViewOpen(true);
    const isPortraitMobile =
      typeof window !== 'undefined' && window.innerWidth < window.innerHeight && window.innerWidth < 860;
    if (isPortraitMobile) {
      setRotatedLandscape(true);
      try {
        const orient = screen.orientation as unknown as {
          lock?: (o: string) => Promise<void>;
        };
        if (orient?.lock) await orient.lock('landscape');
      } catch {
        // CSS 90deg rotation handles portrait phones automatically
      }
    }
  };

  const toggleRotateLandscape = async () => {
    const next = !rotatedLandscape;
    setRotatedLandscape(next);
    try {
      const orient = screen.orientation as unknown as {
        lock?: (o: string) => Promise<void>;
        unlock?: () => void;
      };
      if (next && orient?.lock) {
        await orient.lock('landscape');
      } else if (!next && orient?.unlock) {
        orient.unlock();
      }
    } catch {
      // CSS 90deg landscape rotation fallback handles iOS & desktop automatically
    }
  };

  const closeFullView = () => {
    setFullViewOpen(false);
    setRotatedLandscape(false);
    try {
      (screen.orientation as unknown as { unlock?: () => void })?.unlock?.();
    } catch {
      // ignore
    }
  };

  const sheetMatch = useMemo(
    () => tournament?.matches.find((m) => m.id === sheetMatchId) ?? null,
    [tournament, sheetMatchId],
  );

  const renderMatchCard = (match: BracketMatch, inSheet = false) => {
    const p1 = match.p1Id ? playersById.get(match.p1Id) ?? null : null;
    const p2 = match.p2Id ? playersById.get(match.p2Id) ?? null : null;
    const canPlay = Boolean(p1 && p2 && !match.isBye);
    const isDone = Boolean(match.winnerId);

    return (
      <article
        key={match.id}
        className={`nova-match-card${canPlay && !isDone ? ' is-ready' : ''}`}
      >
        <div className="nova-match-card-head">
          <span className="nova-match-num">
            {match.lane === 'third_place'
              ? '3RD PLACE'
              : match.lane === 'grand_final'
                ? 'GRAND FINAL'
                : `MATCH ${match.matchNumber}`}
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
                  onClick={() => tournament && commit(resetMatchResult(tournament, match.id))}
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
            const isWin = Boolean(player && match.winnerId === player.id);
            const isLose = Boolean(player && match.winnerId && match.winnerId !== player.id);
            return (
              <div className="nova-slot-row" key={slot}>
                <button
                  type="button"
                  className={`nova-slot-btn${isWin ? ' is-winner' : ''}${isLose ? ' is-loser' : ''}`}
                  disabled={!canPlay || !player}
                  onClick={() => {
                    if (player && canPlay) {
                      handlePickWinner(match, player.id);
                      if (inSheet) setSheetMatchId(null);
                    }
                  }}
                >
                  <span className="nova-slot-left">
                    <span className="nova-slot-seed">{player ? player.seed : '--'}</span>
                    <span className={`nova-slot-name${!player ? ' is-tbd' : ''}`}>
                      {player ? player.name : match.isBye ? 'BYE' : 'Waiting for winner'}
                    </span>
                  </span>
                  {isWin && (
                    <span className="nova-slot-win-badge">
                      <CheckIcon size={12} />
                      <span>WIN</span>
                    </span>
                  )}
                </button>

                {canPlay && (
                  <div className="nova-score-step" aria-label={`Score for ${player?.name ?? ''}`}>
                    <button
                      type="button"
                      aria-label="Decrease score"
                      onClick={() =>
                        tournament && setTournament(adjustMatchScore(tournament, match.id, slot, -1))
                      }
                    >
                      <MinusIcon size={12} />
                    </button>
                    <span className="nova-score-val">{score}</span>
                    <button
                      type="button"
                      aria-label="Increase score"
                      onClick={() =>
                        tournament && setTournament(adjustMatchScore(tournament, match.id, slot, 1))
                      }
                    >
                      <PlusIcon size={12} />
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

  const renderTreeBoard = (zoom: number) => {
    if (!treeLayout) return null;
    return (
      <div
        className="nova-tree-board"
        style={{
          width: `${treeLayout.totalW}px`,
          height: `${treeLayout.totalH}px`,
          transform: `scale(${zoom})`,
        }}
      >
        {Array.from({ length: treeLayout.totalRounds }, (_, r) => (
          <span
            key={r}
            className="nova-tree-round-label"
            style={{
              left: `${r * (treeLayout.CARD_W + treeLayout.COL_GAP)}px`,
              width: `${treeLayout.CARD_W}px`,
            }}
          >
            {getElimRoundLabel(r, treeLayout.totalRounds, treeLayout.activeLane)}
          </span>
        ))}
        {treeLayout.includeGF && (
          <span
            className="nova-tree-round-label"
            style={{
              left: `${treeLayout.totalRounds * (treeLayout.CARD_W + treeLayout.COL_GAP)}px`,
              width: `${treeLayout.CARD_W}px`,
            }}
          >
            Grand Final
          </span>
        )}

        <svg
          width={treeLayout.totalW}
          height={treeLayout.totalH}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          aria-hidden="true"
        >
          {treeLayout.lines.map((ln) => (
            <g key={ln.key}>
              <path
                d={ln.d}
                fill="none"
                stroke="rgba(202, 210, 249, 0.24)"
                strokeWidth={1.6}
                strokeLinecap="round"
              />
              {ln.active && (
                <>
                  <path
                    d={ln.d}
                    fill="none"
                    stroke="#6DFBFD"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    className="nova-tree-path-active"
                  />
                  <path
                    d={ln.d}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth={2.6}
                    strokeLinecap="round"
                    className="nova-tree-pulse"
                  />
                </>
              )}
            </g>
          ))}
        </svg>

        {treeLayout.displayMatches.map((m) => {
          const pos = treeLayout.coords.get(m.id);
          if (!pos) return null;
          const p1 = m.p1Id ? playersById.get(m.p1Id) ?? null : null;
          const p2 = m.p2Id ? playersById.get(m.p2Id) ?? null : null;
          const isReady = Boolean(p1 && p2 && !m.winnerId && !m.isBye);
          return (
            <button
              key={m.id}
              type="button"
              className={`nova-tree-node${isReady ? ' is-ready' : ''}`}
              style={{
                left: `${pos.x}px`,
                top: `${pos.y}px`,
                width: `${treeLayout.CARD_W}px`,
                height: `${treeLayout.CARD_H}px`,
              }}
              onClick={() => !m.isBye && setSheetMatchId(m.id)}
            >
              <div
                className={`nova-tree-row${
                  p1 && m.winnerId === p1.id
                    ? ' is-winner'
                    : p1 && m.winnerId
                      ? ' is-loser'
                      : ''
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
                  p2 && m.winnerId === p2.id
                    ? ' is-winner'
                    : p2 && m.winnerId
                      ? ' is-loser'
                      : ''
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
          <button type="button" className="nova-tool-back" onClick={() => onNavigate('/arena')}>
            <ArrowLeftIcon size={15} />
            <span>Arena</span>
          </button>

          {tournament && mode === 'live' && history.length > 0 && (
            <button type="button" className="nova-tool-action-pill" onClick={handleUndo}>
              <UndoIcon size={14} />
              <span>Undo</span>
            </button>
          )}
        </div>

        <header className="nova-tool-hero">
          <h1 className="nova-tool-title">BRACKET</h1>
          <p className="nova-tool-subtitle">
            Up to 100 players across Single Elim, Double Elim, Round Robin, and Group Stage.
          </p>
        </header>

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
            {tournament ? 'New Bracket' : 'Create Bracket'}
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
                placeholder="e.g. Friday 1v1 Showdown"
                maxLength={48}
              />
            </div>

            <div className="nova-field">
              <span className="nova-field-label">Format</span>
              <div className="nova-format-grid">
                {FORMAT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`nova-format-card${format === opt.id ? ' is-active' : ''}`}
                    onClick={() => setFormat(opt.id)}
                  >
                    <span className="nova-format-name">{opt.name}</span>
                    <span className="nova-format-desc">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {format === 'groups' && (
              <div className="nova-field">
                <span className="nova-field-label">Number of Groups</span>
                <div className="nova-quick-row" style={{ marginBottom: 0 }}>
                  {[2, 4, 8].map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`nova-chip-btn${groupCount === g ? ' nova-chip-btn--white' : ''}`}
                      onClick={() => setGroupCount(g)}
                    >
                      {g} Groups
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="nova-field">
              <div className="nova-field-head">
                <label htmlFor="nb-bracket-players" className="nova-field-label">
                  Players / Teams (Max 100)
                </label>
                <span className="nova-field-hint">Lines, commas, or @mentions</span>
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
              {[4, 8, 16, 32, 64, 100].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="nova-chip-btn"
                  onClick={() => setRawInput(generateDemoNames(n).join('\n'))}
                >
                  {n}P
                </button>
              ))}
              <button
                type="button"
                className="nova-chip-btn nova-chip-btn--subtle"
                onClick={() => setRawInput('')}
              >
                Clear
              </button>
            </div>

            <div className="nova-parsed-summary">
              <span>
                <span className="nova-parsed-count">{parsedNames.length}</span> / {MAX_BRACKET_PLAYERS} players
              </span>
              <span>
                {parsedNames.length >= 2
                  ? FORMAT_OPTIONS.find((f) => f.id === format)?.name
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
                <span className="nova-toggle-dot">{shuffleDraw && <CheckIcon size={12} />}</span>
              </button>

              {format === 'single_elim' || format === 'groups' ? (
                <button
                  type="button"
                  className={`nova-toggle-pill${includeThirdPlace ? ' is-on' : ''}`}
                  onClick={() => setIncludeThirdPlace((v) => !v)}
                >
                  <span>3rd Place Match</span>
                  <span className="nova-toggle-dot">
                    {includeThirdPlace && <CheckIcon size={12} />}
                  </span>
                </button>
              ) : (
                <div className="nova-toggle-pill" style={{ cursor: 'default', opacity: 0.72 }}>
                  <span>Auto Seeded</span>
                  <span className="nova-toggle-dot">
                    <CheckIcon size={12} />
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              className="nova-primary-pill"
              disabled={parsedNames.length < 2}
              onClick={handleGenerate}
            >
              <span>Generate Bracket</span>
              <ArrowRightIcon size={16} />
            </button>
          </section>
        ) : (
          <section aria-label="Live Bracket">
            {champion && (
              <div className="nova-champ-card" role="status">
                <div className="nova-champ-inner">
                  <span className="nova-champ-pill">
                    <TrophyIcon size={13} />
                    <span>TOURNAMENT CHAMPION</span>
                  </span>
                  <h2 className="nova-champ-name">{champion.name}</h2>
                  <p className="nova-champ-podium-sub">
                    {runnerUp ? `2nd: ${runnerUp.name}` : ''}
                    {thirdPlace ? ` · 3rd: ${thirdPlace.name}` : ''}
                  </p>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="nova-chip-btn nova-chip-btn--white"
                      onClick={() =>
                        void handleCopy(formatResultsForChat(tournament), 'Copied results!')
                      }
                    >
                      <CopyIcon size={14} />
                      <span>Copy Results</span>
                    </button>
                    <button
                      type="button"
                      className="nova-chip-btn"
                      onClick={() => setShowChampModal(true)}
                    >
                      <TrophyIcon size={14} />
                      <span>View Celebration</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="nova-glass-panel nova-bracket-head-card">
              <div>
                <h2 className="nova-bracket-tour-name">{tournament.title}</h2>
                <p className="nova-bracket-tour-sub">
                  {tournament.players.length} Players ·{' '}
                  {FORMAT_OPTIONS.find((f) => f.id === tournament.format)?.name}
                </p>
              </div>

              <div className="nova-bracket-progress">
                <div className="nova-bracket-progress-meta">
                  <span>Tournament Progress</span>
                  <span className="nova-parsed-count">
                    {progressStats.done}/{progressStats.total} ({progressStats.pct}%)
                  </span>
                </div>
                <div className="nova-bracket-progress-track">
                  <div
                    className="nova-bracket-progress-fill"
                    style={{ width: `${progressStats.pct}%` }}
                  />
                </div>
              </div>

              <div className="nova-bracket-toolbar">
                <div className="nova-view-switch" role="tablist" aria-label="Bracket views">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={liveView === 'rounds'}
                    className={liveView === 'rounds' ? 'is-active' : ''}
                    onClick={() => setLiveView('rounds')}
                  >
                    Matches
                  </button>
                  {hasTreeView && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={liveView === 'tree'}
                      className={liveView === 'tree' ? 'is-active' : ''}
                      onClick={() => setLiveView('tree')}
                    >
                      Tree
                    </button>
                  )}
                  {hasStandings && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={liveView === 'standings'}
                      className={liveView === 'standings' ? 'is-active' : ''}
                      onClick={() => setLiveView('standings')}
                    >
                      Standings
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  {hasTreeView && (
                    <button
                      type="button"
                      className="nova-chip-btn nova-chip-btn--white"
                      onClick={() => void openFullView()}
                    >
                      <ExpandIcon size={13} />
                      <span>Full View</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="nova-chip-btn"
                    onClick={() =>
                      void handleCopy(
                        formatMatchesForChat(
                          tournament.title,
                          activeRoundList.label,
                          activeRoundList.matches,
                          tournament.players,
                        ),
                        `Copied ${activeRoundList.label}!`,
                      )
                    }
                  >
                    <CopyIcon size={13} />
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              {/* Group Stage Advance CTA */}
              {tournament.format === 'groups' && !tournament.knockoutStarted && (
                <button
                  type="button"
                  className="nova-primary-pill"
                  style={{ minHeight: '42px', fontSize: '0.86rem' }}
                  onClick={() => {
                    const next = startGroupKnockout(tournament);
                    commit(next);
                    setSelectedRound(0);
                    setLiveView('rounds');
                    showToast('Knockout Finals generated from Top 2!');
                  }}
                >
                  <span>Advance Top 2 Per Group to Knockout</span>
                  <ArrowRightIcon size={15} />
                </button>
              )}
            </div>

            {/* Double Elim Lane Switcher */}
            {tournament.format === 'double_elim' && liveView !== 'standings' && (
              <div className="nova-round-pills" role="tablist" aria-label="Double elimination lane">
                {(
                  [
                    { id: 'winners', label: 'Winners Bracket' },
                    { id: 'losers', label: 'Losers Bracket' },
                    { id: 'grand_final', label: 'Grand Final' },
                  ] as const
                ).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`nova-round-pill${laneTab === l.id ? ' is-active' : ''}`}
                    onClick={() => {
                      setLaneTab(l.id);
                      setSelectedRound(0);
                    }}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}

            {/* Group Stage Group Tabs */}
            {tournament.format === 'groups' && !tournament.knockoutStarted && liveView === 'rounds' && (
              <div className="nova-round-pills" role="tablist" aria-label="Groups">
                {groupLetters.map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`nova-round-pill${groupTab === g ? ' is-active' : ''}`}
                    onClick={() => {
                      setGroupTab(g);
                      setSelectedRound(0);
                    }}
                  >
                    Group {g}
                  </button>
                ))}
              </div>
            )}

            {liveView === 'standings' && hasStandings ? (
              <div>
                {(tournament.format === 'groups' ? groupLetters : ['ALL']).map((gKey) => {
                  const rows =
                    gKey === 'ALL' ? standings : standings.filter((s) => s.group === gKey);
                  return (
                    <div className="nova-standings-card" key={gKey}>
                      <div className="nova-standings-head">
                        <span className="nova-standings-title">
                          {gKey === 'ALL' ? 'ROUND ROBIN STANDINGS' : `GROUP ${gKey} STANDINGS`}
                        </span>
                        <span style={{ fontSize: '0.72rem', color: '#cad2f9' }}>
                          {gKey === 'ALL' ? `${rows.length} Players` : 'Top 2 Advance'}
                        </span>
                      </div>
                      <table className="nova-standings-table">
                        <thead>
                          <tr>
                            <th className="is-num">#</th>
                            <th>Player</th>
                            <th className="is-num">W</th>
                            <th className="is-num">L</th>
                            <th className="is-num">DIFF</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((row, idx) => (
                            <tr
                              key={row.playerId}
                              className={
                                tournament.format === 'groups' && idx < 2
                                  ? 'nova-standings-qual'
                                  : undefined
                              }
                            >
                              <td className="is-num">{idx + 1}</td>
                              <td>{row.name}</td>
                              <td className="is-num">{row.wins}</td>
                              <td className="is-num">{row.losses}</td>
                              <td className="is-num">
                                {row.diff > 0 ? `+${row.diff}` : row.diff}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })}
              </div>
            ) : liveView === 'tree' && treeLayout ? (
              <div className="nova-tree-wrap">
                <div className="nova-tree-bar">
                  <div className="nova-tree-zoom">
                    <button
                      type="button"
                      aria-label="Zoom out"
                      onClick={() => setTreeZoom((z) => Math.max(0.65, +(z - 0.1).toFixed(2)))}
                    >
                      <MinusIcon size={12} />
                    </button>
                    <button type="button" onClick={() => setTreeZoom(1)}>
                      {Math.round(treeZoom * 100)}%
                    </button>
                    <button
                      type="button"
                      aria-label="Zoom in"
                      onClick={() => setTreeZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(2)))}
                    >
                      <PlusIcon size={12} />
                    </button>
                  </div>

                  <button
                    type="button"
                    className="nova-chip-btn nova-chip-btn--white"
                    onClick={() => void openFullView()}
                  >
                    <ExpandIcon size={13} />
                    <span>Full View &amp; Rotate</span>
                  </button>
                </div>

                <div className="nova-tree-scroll">{renderTreeBoard(treeZoom)}</div>
              </div>
            ) : (
              <>
                {activeRoundList.roundsCount > 1 && (
                  <div className="nova-round-pills" role="tablist" aria-label="Tournament rounds">
                    {Array.from({ length: activeRoundList.roundsCount }, (_, r) => {
                      const label =
                        tournament.format === 'round_robin' ||
                        (tournament.format === 'groups' && !tournament.knockoutStarted)
                          ? `Round ${r + 1}`
                          : getElimRoundLabel(
                              r,
                              activeRoundList.roundsCount,
                              tournament.format === 'double_elim' && laneTab === 'losers'
                                ? 'losers'
                                : 'winners',
                            );
                      return (
                        <button
                          key={r}
                          type="button"
                          role="tab"
                          aria-selected={selectedRound === r}
                          className={`nova-round-pill${selectedRound === r ? ' is-active' : ''}`}
                          onClick={() => setSelectedRound(r)}
                        >
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="nova-match-list">
                  {activeRoundList.matches.map((match) => renderMatchCard(match))}
                </div>
              </>
            )}
          </section>
        )}
      </div>

      {/* Fullscreen Rotatable Bracket View */}
      {fullViewOpen &&
        treeLayout &&
        createPortal(
          <div
            className={`nova-fullview-overlay${rotatedLandscape ? ' is-rotated' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label="Fullscreen bracket view"
          >
            <div className="nova-fullview-header">
              <span className="nova-fullview-title">{tournament?.title}</span>
              <div className="nova-tree-zoom">
                <button
                  type="button"
                  onClick={() => setTreeZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(2)))}
                >
                  <MinusIcon size={12} />
                </button>
                <button type="button" onClick={() => setTreeZoom(1)}>
                  {Math.round(treeZoom * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() => setTreeZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(2)))}
                >
                  <PlusIcon size={12} />
                </button>
                <button
                  type="button"
                  className="is-white"
                  onClick={() => void toggleRotateLandscape()}
                >
                  <RotateScreenIcon size={14} />
                  <span>{rotatedLandscape ? 'Portrait' : 'Rotate'}</span>
                </button>
                <button type="button" onClick={closeFullView} aria-label="Exit fullscreen">
                  <CloseIcon size={14} />
                </button>
              </div>
            </div>
            <div className="nova-fullview-body">{renderTreeBoard(treeZoom)}</div>
          </div>,
          document.body,
        )}

      {/* Score Sheet from Tree Tap */}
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

      {/* Champion Celebration Overlay (Strict Nova Blaze Palette) */}
      {showChampModal &&
        champion &&
        tournament &&
        createPortal(
          <div
            className="nova-win-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={`Champion ${champion.name}`}
            onClick={() => setShowChampModal(false)}
          >
            <BracketChampBurst />
            <div className="nova-win-rays" aria-hidden="true" />
            <div className="nova-win-ring" aria-hidden="true" />

            <div className="nova-win-card-frame" onClick={(e) => e.stopPropagation()}>
              <div className="nova-win-card">
                <div className="nova-win-crest-wrap" aria-hidden="true">
                  <NovaLogo className="nova-win-crest-logo" />
                </div>
                <span className="nova-win-badge">
                  <TrophyIcon size={12} />
                  <span>CHAMPION CROWNED</span>
                </span>
                <h2 className="nova-win-name">{champion.name}</h2>
                <p className="nova-win-prize">
                  {tournament.title}
                  {runnerUp ? ` · 2nd: ${runnerUp.name}` : ''}
                  {thirdPlace ? ` · 3rd: ${thirdPlace.name}` : ''}
                </p>
                <div className="nova-win-actions">
                  <button
                    type="button"
                    className="nova-primary-pill"
                    onClick={() =>
                      void handleCopy(formatResultsForChat(tournament), 'Copied results!')
                    }
                  >
                    <CopyIcon size={15} />
                    <span>Copy Final Results</span>
                  </button>
                  <button
                    type="button"
                    className="nova-secondary-pill"
                    onClick={() => setShowChampModal(false)}
                  >
                    Back to Bracket
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {toast && <div className="nova-toast">{toast}</div>}
    </div>
  );
}
