import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeftIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  CrownIcon,
  PlusIcon,
  ShuffleIcon,
  TrashIcon,
  VolumeIcon,
} from '../components/ArenaIcons';
import { NovaLogo } from '../components/NovaLogo';
import { parsePlayerList, shuffleArray } from '../utils/bracketEngine';
import { soundEngine } from '../utils/soundEngine';
import './bracket.css';
import './wheel.css';

interface WheelPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

interface SpinRecord {
  id: string;
  name: string;
  prize: string;
  at: number;
}

const STORAGE_KEY = 'nb_mobile_wheel_v2';
const PREFILL_KEY = 'nb_prefill_wheel_names';

const DEFAULT_ENTRIES = [
  '@TUHIN',
  '@Dice',
  '@Kimche3e',
  '@zuriah',
  '@BabyBee',
  '@Zeuss',
  '@Hawtshot',
  '@eos',
];

/** High-contrast alternating Nova Blaze luxury slice palette (White, Navy, Ice Lavender, Royal Blue) */
const SLICE_PALETTE = [
  { id: 'w0', fill: '#FFFFFF', text: '#070B28' },
  { id: 'w1', fill: '#0B144A', text: '#FFFFFF' },
  { id: 'w2', fill: '#DCE3FF', text: '#070B28' },
  { id: 'w3', fill: '#223BC7', text: '#FFFFFF' },
];

function buildSlicePath(startDeg: number, endDeg: number, r = 216): string {
  const startRad = ((startDeg - 90) * Math.PI) / 180;
  const endRad = ((endDeg - 90) * Math.PI) / 180;
  const x1 = (r * Math.cos(startRad)).toFixed(2);
  const y1 = (r * Math.sin(startRad)).toFixed(2);
  const x2 = (r * Math.cos(endRad)).toFixed(2);
  const y2 = (r * Math.sin(endRad)).toFixed(2);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M0 0 L${x1} ${y1} A${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
}

/** Realistic suspense spin easing: snappy launch + prolonged silky slow-down near the end */
function suspenseEase(t: number): number {
  return 1 - Math.pow(1 - t, 4.2);
}

/** Strict Nova Blaze cosmic burst canvas (white, cyan, ice lavender, royal blue ONLY) */
function NovaWinBurst() {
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

    const particles = Array.from({ length: 84 }, (_, idx) => {
      const angle = (Math.PI * 2 * idx) / 84 + (Math.random() - 0.5) * 0.35;
      const speed = 3.4 + Math.random() * 9.2;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        size: 3.4 + Math.random() * 5.2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        color: colors[idx % colors.length],
        star: idx % 2 === 0,
        alpha: 1,
      };
    });

    let rafId = 0;
    const start = performance.now();

    const drawStar = (x: number, y: number, r: number, rot: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.48);
      ctx.quadraticCurveTo(0, 0, r * 1.48, 0);
      ctx.quadraticCurveTo(0, 0, 0, r * 1.48);
      ctx.quadraticCurveTo(0, 0, -r * 1.48, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r * 1.48);
      ctx.fill();
      ctx.restore();
    };

    const frame = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      let alive = 0;
      for (const p of particles) {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.13;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        if (elapsed > 1800) p.alpha = Math.max(0, p.alpha - 0.02);
        if (p.alpha <= 0.01) continue;
        alive += 1;

        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        if (p.star) {
          drawStar(p.x, p.y, p.size, p.rot);
        } else {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.size, -p.size * 0.38, p.size * 2, p.size * 0.76);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      if (alive > 0 && elapsed < 4400) {
        rafId = window.requestAnimationFrame(frame);
      }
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

export default function WheelPage({ onNavigate }: WheelPageProps) {
  const wheelUid = useId().replace(/:/g, '');
  const [entries, setEntries] = useState<string[]>(() => {
    try {
      const prefill = window.sessionStorage.getItem(PREFILL_KEY);
      if (prefill) {
        window.sessionStorage.removeItem(PREFILL_KEY);
        const parsed = parsePlayerList(prefill, 100);
        if (parsed.length > 0) return parsed;
      }
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { entries?: string[] };
        if (Array.isArray(parsed.entries) && parsed.entries.length > 0) return parsed.entries;
      }
    } catch {
      // ignore
    }
    return DEFAULT_ENTRIES;
  });

  const [history, setHistory] = useState<SpinRecord[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { history?: SpinRecord[] };
        if (Array.isArray(parsed.history)) return parsed.history;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [prizeLabel, setPrizeLabel] = useState('Nova Blaze Giveaway');
  const [autoRemove, setAutoRemove] = useState(false);
  const [muted, setMuted] = useState(() => soundEngine.isMuted());

  const [singleName, setSingleName] = useState('');
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState('');

  const [isSpinning, setIsSpinning] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [pointerKick, setPointerKick] = useState(false);
  const [livePointerName, setLivePointerName] = useState<string>('');
  const [winner, setWinner] = useState<string | null>(null);
  const [showWinModal, setShowWinModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const rotRef = useRef(0);
  const rafRef = useRef(0);
  const kickTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ entries, history }));
    } catch {
      // ignore
    }
  }, [entries, history]);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      if (kickTimerRef.current !== undefined) window.clearTimeout(kickTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2000);
  };

  const handleAddSingle = (e: FormEvent) => {
    e.preventDefault();
    const clean = singleName.trim();
    if (!clean || isSpinning) return;
    setEntries((prev) => [...prev, clean.slice(0, 24)]);
    setSingleName('');
  };

  const handlePasteAdd = () => {
    const parsed = parsePlayerList(pasteText, 100);
    if (parsed.length === 0) return;
    setEntries((prev) => [...prev, ...parsed]);
    setPasteText('');
    setPasteOpen(false);
    showToast(`Added ${parsed.length} entries`);
  };

  const handleSpin = () => {
    if (isSpinning || entries.length < 2) return;
    setWinner(null);
    setShowWinModal(false);
    setIsSpinning(true);

    const snapshot = [...entries];
    const count = snapshot.length;
    const stepDeg = 360 / count;
    const winnerIndex = Math.floor(Math.random() * count);
    const chosen = snapshot[winnerIndex];

    const jitter = (Math.random() - 0.5) * stepDeg * 0.56;
    const desiredMod = (((-winnerIndex * stepDeg + jitter) % 360) + 360) % 360;
    const startRot = rotRef.current;
    const currentMod = ((startRot % 360) + 360) % 360;
    const deltaMod = (desiredMod - currentMod + 360) % 360;
    const extraSpins = (7 + Math.floor(Math.random() * 3)) * 360;
    const targetRot = startRot + extraSpins + deltaMod;

    const getNameUnderPointer = (deg: number) => {
      const norm = (((-deg % 360) + 360) % 360);
      const idx = Math.floor(((norm + stepDeg / 2) % 360) / stepDeg) % count;
      return snapshot[idx] ?? '';
    };

    const finishSpin = () => {
      setIsSpinning(false);
      setLivePointerName(chosen);
      setWinner(chosen);
      setShowWinModal(true);
      soundEngine.playWin();
      setHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: chosen,
          prize: prizeLabel.trim() || 'Nova Blaze Giveaway',
          at: Date.now(),
        },
        ...prev.slice(0, 30),
      ]);
      if (autoRemove) {
        setEntries((prev) => {
          const idx = prev.indexOf(chosen);
          if (idx === -1) return prev;
          return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
        });
      }
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      rotRef.current = targetRot;
      setRotationDeg(targetRot);
      finishSpin();
      return;
    }

    const durationMs = 5600;
    const startMs = performance.now();
    let lastPeg = Math.floor((((startRot + stepDeg / 2) % 360) + 360) / stepDeg);

    const animate = (now: number) => {
      const t = Math.min(1, (now - startMs) / durationMs);
      const nextRot = startRot + (targetRot - startRot) * suspenseEase(t);
      rotRef.current = nextRot;
      setRotationDeg(nextRot);

      const peg = Math.floor((nextRot + stepDeg / 2) / stepDeg);
      if (peg !== lastPeg) {
        lastPeg = peg;
        setLivePointerName(getNameUnderPointer(nextRot));
        soundEngine.playWheelTick(Math.max(0.06, 1 - t));
        setPointerKick(true);
        if (kickTimerRef.current !== undefined) window.clearTimeout(kickTimerRef.current);
        kickTimerRef.current = window.setTimeout(() => setPointerKick(false), 62);
      }

      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(animate);
      } else {
        rafRef.current = 0;
        finishSpin();
      }
    };

    rafRef.current = window.requestAnimationFrame(animate);
  };

  const handleCopy = async (text: string, label: string) => {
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
    showToast(label);
  };

  const handleRemoveWinnerAndClose = () => {
    if (winner) {
      setEntries((prev) => {
        const idx = prev.indexOf(winner);
        if (idx === -1) return prev;
        return [...prev.slice(0, idx), ...prev.slice(idx + 1)];
      });
    }
    setShowWinModal(false);
  };

  const sliceAngle = entries.length > 0 ? 360 / entries.length : 360;
  const labelFontSize =
    entries.length > 28 ? 9.5 : entries.length > 16 ? 11.5 : entries.length > 8 ? 13.5 : 15.5;

  return (
    <div className="nova-tool-page">
      <div className="nova-tool-container">
        <div className="nova-tool-topbar">
          <button type="button" className="nova-tool-back" onClick={() => onNavigate('/arena')}>
            <ArrowLeftIcon size={15} />
            <span>Arena</span>
          </button>

          <button
            type="button"
            className="nova-tool-action-pill"
            onClick={() => setMuted(soundEngine.toggleMute())}
          >
            <VolumeIcon size={15} muted={muted} />
            <span>{muted ? 'Muted' : 'Sound'}</span>
          </button>
        </div>

        <header className="nova-tool-hero">
          <h1 className="nova-tool-title">SPIN WHEEL</h1>
          <p className="nova-tool-subtitle">
            Fair Nova Blaze lucky draw for giveaways, tiebreakers, and live community drops.
          </p>
        </header>

        {/* Wheel Stage */}
        <section className="nova-wheel-stage" aria-label="Spin wheel">
          <div className={`nova-wheel-live-readout${isSpinning ? ' is-spinning' : ''}`}>
            <span>{livePointerName || (entries.length >= 2 ? 'READY TO SPIN' : 'ADD 2+ NAMES')}</span>
          </div>

          <div className="nova-wheel-aura" aria-hidden="true" />

          <div className="nova-wheel-svg-wrap">
            <svg
              viewBox="0 0 500 500"
              className="nova-wheel-svg"
              role="img"
              aria-label={`Lucky wheel with ${entries.length} entries`}
            >
              <defs>
                <linearGradient id={`${wheelUid}-bezel`} x1="0" y1="0" x2="500" y2="500" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="45%" stopColor="#6DFBFD" />
                  <stop offset="100%" stopColor="#CAD2F9" />
                </linearGradient>
              </defs>

              {/* Outer precision halo */}
              <circle
                cx="250"
                cy="250"
                r="232"
                fill="none"
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="1.5"
                strokeDasharray="4 8"
              />
              {/* Metallic Bezel Ring */}
              <circle
                cx="250"
                cy="250"
                r="221"
                fill="#070C32"
                stroke={`url(#${wheelUid}-bezel)`}
                strokeWidth="6"
              />

              {/* Rotating Wheel */}
              <g transform="translate(250, 250)">
                <g
                  style={{
                    transform: `rotate(${rotationDeg}deg)`,
                    transformOrigin: '0px 0px',
                  }}
                >
                  {entries.length === 0 ? (
                    <circle cx="0" cy="0" r="215" fill="#0B144A" />
                  ) : entries.length === 1 ? (
                    <g>
                      <circle cx="0" cy="0" r="215" fill="#FFFFFF" />
                      <text
                        x="0"
                        y="-108"
                        textAnchor="middle"
                        fill="#070B28"
                        fontFamily="DM Sans, sans-serif"
                        fontWeight="800"
                        fontSize="22"
                      >
                        {entries[0]}
                      </text>
                    </g>
                  ) : (
                    entries.map((name, idx) => {
                      const start = idx * sliceAngle - sliceAngle / 2;
                      const end = start + sliceAngle;
                      const mid = idx * sliceAngle;
                      // Avoid identical colors touching between last and first slice
                      const palIdx =
                        idx === entries.length - 1 && entries.length % SLICE_PALETTE.length === 1
                          ? 1
                          : idx % SLICE_PALETTE.length;
                      const pal = SLICE_PALETTE[palIdx];
                      const shortName = name.length > 13 ? `${name.slice(0, 12)}…` : name;
                      const pegRad = ((start - 90) * Math.PI) / 180;
                      const px = (209 * Math.cos(pegRad)).toFixed(1);
                      const py = (209 * Math.sin(pegRad)).toFixed(1);
                      return (
                        <g key={`${idx}-${name}`}>
                          <path
                            d={buildSlicePath(start, end, 215)}
                            fill={pal.fill}
                            stroke="rgba(7, 11, 40, 0.22)"
                            strokeWidth="1.2"
                          />
                          <g transform={`rotate(${mid})`}>
                            <text
                              x="0"
                              y="-136"
                              textAnchor="middle"
                              dominantBaseline="middle"
                              fill={pal.text}
                              fontFamily="DM Sans, sans-serif"
                              fontWeight="800"
                              fontSize={labelFontSize}
                              transform="rotate(-90 0 -136)"
                            >
                              {shortName}
                            </text>
                          </g>
                          <circle
                            cx={px}
                            cy={py}
                            r="3.6"
                            fill="#6DFBFD"
                            stroke="#070B28"
                            strokeWidth="1.2"
                          />
                        </g>
                      );
                    })
                  )}
                </g>
              </g>

              {/* Top Pointer */}
              <g className={`nova-wheel-pointer${pointerKick ? ' is-kicked' : ''}`}>
                <path
                  d="M250 58L233 16Q250 8 267 16Z"
                  fill="#FFFFFF"
                  stroke="#070B28"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <circle cx="250" cy="23" r="4.8" fill="#6DFBFD" stroke="#070B28" strokeWidth="1.8" />
              </g>
            </svg>

            <button
              type="button"
              className="nova-wheel-center-btn"
              disabled={isSpinning || entries.length < 2}
              onClick={handleSpin}
              aria-label="Spin the wheel"
            >
              <NovaLogo className="nova-wheel-hub-logo" />
            </button>
          </div>

          <button
            type="button"
            className="nova-primary-pill nova-wheel-spin-cta"
            disabled={isSpinning || entries.length < 2}
            onClick={handleSpin}
          >
            {isSpinning
              ? 'Spinning'
              : entries.length < 2
                ? 'Add at least 2 names'
                : 'Spin the Wheel'}
          </button>
        </section>

        {/* Entries Panel */}
        <section className="nova-glass-panel" aria-label="Wheel participants">
          <div className="nova-field">
            <label htmlFor="nb-wheel-prize" className="nova-field-label">
              Draw / Prize Label
            </label>
            <input
              id="nb-wheel-prize"
              type="text"
              className="nova-input"
              value={prizeLabel}
              onChange={(e) => setPrizeLabel(e.target.value)}
              placeholder="e.g. 100 Pips Giveaway"
              maxLength={44}
            />
          </div>

          <form className="nova-wheel-add-row" onSubmit={handleAddSingle}>
            <input
              type="text"
              className="nova-input"
              value={singleName}
              onChange={(e) => setSingleName(e.target.value)}
              placeholder="Add player name"
              maxLength={24}
            />
            <button type="submit" className="nova-wheel-add-btn" disabled={isSpinning}>
              <PlusIcon size={15} />
              <span>Add</span>
            </button>
          </form>

          <div className="nova-quick-row">
            <button
              type="button"
              className={`nova-chip-btn${pasteOpen ? ' nova-chip-btn--white' : ''}`}
              onClick={() => setPasteOpen((v) => !v)}
            >
              {pasteOpen ? 'Close Paste' : 'Paste List'}
            </button>
            <button
              type="button"
              className="nova-chip-btn"
              disabled={isSpinning || entries.length < 2}
              onClick={() => setEntries((prev) => shuffleArray(prev))}
            >
              <ShuffleIcon size={13} />
              <span>Shuffle</span>
            </button>
            <button
              type="button"
              className="nova-chip-btn"
              disabled={isSpinning}
              onClick={() => setEntries(DEFAULT_ENTRIES)}
            >
              Demo 8
            </button>
            <button
              type="button"
              className="nova-chip-btn nova-chip-btn--subtle"
              disabled={isSpinning || entries.length === 0}
              onClick={() => setEntries([])}
            >
              Clear
            </button>
          </div>

          {pasteOpen && (
            <div className="nova-field">
              <textarea
                className="nova-textarea"
                style={{ minHeight: '96px' }}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Paste names from Plato chat (lines, commas, or @mentions)"
              />
              <button
                type="button"
                className="nova-primary-pill"
                style={{ minHeight: '42px', fontSize: '0.86rem' }}
                onClick={handlePasteAdd}
              >
                Add Pasted Names
              </button>
            </div>
          )}

          <div style={{ marginBottom: '14px' }}>
            <button
              type="button"
              className={`nova-toggle-pill${autoRemove ? ' is-on' : ''}`}
              style={{ width: '100%' }}
              onClick={() => setAutoRemove((v) => !v)}
            >
              <span>Auto-remove winner after spin</span>
              <span className="nova-toggle-dot">{autoRemove && <CheckIcon size={12} />}</span>
            </button>
          </div>

          <div className="nova-field-head" style={{ marginBottom: '8px' }}>
            <span className="nova-field-label">Entries</span>
            <span className="nova-parsed-count">{entries.length}</span>
          </div>

          <div className="nova-wheel-chips">
            {entries.map((entry, idx) => (
              <span className="nova-wheel-chip" key={`${idx}-${entry}`}>
                <span>{entry}</span>
                <button
                  type="button"
                  className="nova-wheel-chip-x"
                  aria-label={`Remove ${entry}`}
                  disabled={isSpinning}
                  onClick={() => setEntries((prev) => prev.filter((_, i) => i !== idx))}
                >
                  <CloseIcon size={11} />
                </button>
              </span>
            ))}
          </div>
        </section>

        {/* Crisp White Winners List */}
        {history.length > 0 && (
          <section className="nova-glass-panel nova-wheel-history" aria-label="Winner history">
            <div className="nova-wheel-history-head">
              <span className="nova-field-label">Winners ({history.length})</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="nova-chip-btn nova-chip-btn--white"
                  onClick={() => {
                    const summary = history
                      .map((h, i) => `${i + 1}) ${h.name} — ${h.prize}`)
                      .join('\n');
                    void handleCopy(`NOVA BLAZE WHEEL WINNERS\n${summary}`, 'Copied winners!');
                  }}
                >
                  <CopyIcon size={13} />
                  <span>Copy All</span>
                </button>
                <button
                  type="button"
                  className="nova-chip-btn nova-chip-btn--subtle"
                  onClick={() => setHistory([])}
                  aria-label="Clear winner history"
                >
                  <TrashIcon size={13} />
                </button>
              </div>
            </div>

            <div className="nova-wheel-history-list">
              {history.map((item, idx) => (
                <div className="nova-wheel-history-item" key={item.id}>
                  <span className="nova-wheel-history-rank">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="nova-wheel-history-meta">
                    <span className="nova-wheel-history-name">{item.name}</span>
                    <span className="nova-wheel-history-prize">{item.prize}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Cosmic Nova Blaze Winner Celebration */}
      {showWinModal &&
        winner &&
        createPortal(
          <div
            className="nova-win-overlay"
            role="dialog"
            aria-modal="true"
            aria-label={`Winner ${winner}`}
            onClick={() => setShowWinModal(false)}
          >
            <NovaWinBurst />
            <div className="nova-win-rays" aria-hidden="true" />
            <div className="nova-win-ring" aria-hidden="true" />
            <div className="nova-win-ring nova-win-ring--2" aria-hidden="true" />

            <div className="nova-win-card-frame" onClick={(e) => e.stopPropagation()}>
              <div className="nova-win-card">
                <div className="nova-win-crest-wrap" aria-hidden="true">
                  <NovaLogo className="nova-win-crest-logo" />
                </div>

                <span className="nova-win-badge">
                  <CrownIcon size={13} />
                  <span>LUCKY WINNER</span>
                </span>
                <h2 className="nova-win-name">{winner}</h2>
                <p className="nova-win-prize">{prizeLabel.trim() || 'Nova Blaze Giveaway'}</p>

                <div className="nova-win-actions">
                  <button
                    type="button"
                    className="nova-primary-pill"
                    onClick={() =>
                      void handleCopy(
                        `LUCKY WINNER: ${winner} (${prizeLabel.trim() || 'Nova Blaze Giveaway'})`,
                        'Copied winner!',
                      )
                    }
                  >
                    <CopyIcon size={15} />
                    <span>Copy Winner</span>
                  </button>

                  <div className="nova-win-actions-row">
                    {!autoRemove && (
                      <button
                        type="button"
                        className="nova-secondary-pill"
                        onClick={handleRemoveWinnerAndClose}
                      >
                        Remove &amp; Spin
                      </button>
                    )}
                    <button
                      type="button"
                      className="nova-secondary-pill"
                      style={autoRemove ? { gridColumn: '1 / -1' } : undefined}
                      onClick={() => setShowWinModal(false)}
                    >
                      Close
                    </button>
                  </div>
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
