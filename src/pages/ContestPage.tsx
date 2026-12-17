import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  CopyIcon,
  GridViewIcon,
  HeartIcon,
  StarIcon,
  SwipeDeckIcon,
  TrophyIcon,
  UploadImageIcon,
} from '../components/ArenaIcons';
import './bracket.css';
import './contest.css';

interface ContestPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

interface ContestEntry {
  id: string;
  name: string;
  imageUrl: string;
  votes: number;
  isJudgePick: boolean;
  createdAt: number;
}

type SortMode = 'most_voted' | 'latest' | 'oldest';
type FeedViewMode = 'grid' | 'swipe';

const STORAGE_KEY = 'nb_mobile_contest_v2';
const VOTES_KEY = 'nb_mobile_contest_votes_v2';
const ENDED_KEY = 'nb_mobile_contest_ended_v2';

const SEED_ENTRIES: ContestEntry[] = [
  {
    id: 'seed-1',
    name: '@Hawtshot',
    imageUrl: '/staff/20-hawtshot.webp',
    votes: 41,
    isJudgePick: true,
    createdAt: Date.now() - 3600_000 * 6,
  },
  {
    id: 'seed-2',
    name: '@Dice',
    imageUrl: '/staff/02-dice.webp',
    votes: 46,
    isJudgePick: false,
    createdAt: Date.now() - 3600_000 * 5,
  },
  {
    id: 'seed-3',
    name: '@TheOGGoose',
    imageUrl: '/staff/04-theoggoose.webp',
    votes: 31,
    isJudgePick: false,
    createdAt: Date.now() - 3600_000 * 4,
  },
  {
    id: 'seed-4',
    name: '@zuriah',
    imageUrl: '/staff/05-zuriah.webp',
    votes: 27,
    isJudgePick: false,
    createdAt: Date.now() - 3600_000 * 3,
  },
];

function compressImage(file: File, maxDim = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read error'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Image error'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export default function ContestPage({ onNavigate }: ContestPageProps) {
  const [entries, setEntries] = useState<ContestEntry[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ContestEntry[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return SEED_ENTRIES;
  });

  const [votedIds, setVotedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(VOTES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [contestEnded, setContestEnded] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(ENDED_KEY) === '1';
    } catch {
      return false;
    }
  });

  // 3 sections: Submit | Submissions | Final Results
  const [section, setSection] = useState<'submit' | 'feed' | 'results'>('submit');

  // Section 1: ONLY Image + Name
  const [name, setName] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Section 2: Feed & Swipe
  const [sortMode, setSortMode] = useState<SortMode>('most_voted');
  const [feedView, setFeedView] = useState<FeedViewMode>('grid');
  const [swipeIdx, setSwipeIdx] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  const [inspectId, setInspectId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VOTES_KEY, JSON.stringify(votedIds));
    } catch {
      // ignore
    }
  }, [votedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ENDED_KEY, contestEnded ? '1' : '0');
    } catch {
      // ignore
    }
  }, [contestEnded]);

  useEffect(() => {
    setSwipeIdx(0);
    setDrag({ x: 0, y: 0 });
  }, [sortMode]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2000);
  };

  const ranked = useMemo(() => [...entries].sort((a, b) => b.votes - a.votes), [entries]);
  const mostVoted = ranked[0] ?? null;
  const judgePick = useMemo(() => entries.find((e) => e.isJudgePick) ?? null, [entries]);

  const sortedFeed = useMemo(() => {
    const list = [...entries];
    if (sortMode === 'most_voted') return list.sort((a, b) => b.votes - a.votes);
    if (sortMode === 'oldest') return list.sort((a, b) => a.createdAt - b.createdAt);
    return list.sort((a, b) => b.createdAt - a.createdAt);
  }, [entries, sortMode]);

  const inspectEntry = useMemo(
    () => entries.find((e) => e.id === inspectId) ?? null,
    [entries, inspectId],
  );

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Select a PNG, JPG, or WEBP image.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError('Image must be under 8 MB.');
      return;
    }
    try {
      const dataUrl = await compressImage(file);
      setPreviewUrl(dataUrl);
      setFormError(null);
    } catch {
      setFormError('Could not load that image.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setFormError('Upload an image first.');
      return;
    }
    const clean = name.trim();
    if (!clean) {
      setFormError('Enter your name first.');
      return;
    }
    const next: ContestEntry = {
      id: `entry-${Date.now()}`,
      name: clean.slice(0, 24),
      imageUrl: previewUrl,
      votes: 0,
      isJudgePick: false,
      createdAt: Date.now(),
    };
    setEntries((prev) => [next, ...prev]);
    setPreviewUrl('');
    setName('');
    setFormError(null);
    setSortMode('latest');
    setSection('feed');
    showToast('Submission uploaded!');
  };

  const toggleVote = (id: string) => {
    const already = votedIds.includes(id);
    if (already) {
      setVotedIds((prev) => prev.filter((x) => x !== id));
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, votes: Math.max(0, e.votes - 1) } : e)),
      );
    } else {
      setVotedIds((prev) => [...prev, id]);
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, votes: e.votes + 1 } : e)),
      );
    }
  };

  const toggleJudgePick = (id: string) => {
    setEntries((prev) =>
      prev.map((e) => ({
        ...e,
        isJudgePick: e.id === id ? !e.isJudgePick : false,
      })),
    );
    showToast('Updated Judge Pick');
  };

  // Swipe Deck handlers
  const activeCard = sortedFeed[swipeIdx] ?? null;

  const commitSwipe = (dir: 'left' | 'right') => {
    if (!activeCard) return;
    if (dir === 'right') {
      if (!votedIds.includes(activeCard.id)) {
        toggleVote(activeCard.id);
        showToast(`Voted for ${activeCard.name}`);
      } else {
        showToast(`Already voted for ${activeCard.name}`);
      }
    }
    setDrag({ x: 0, y: 0 });
    setDragging(false);
    setSwipeIdx((i) => i + 1);
  };

  const onSwipeDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    setDragging(true);
  };

  const onSwipeMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current) return;
    setDrag({
      x: e.clientX - dragStartRef.current.x,
      y: (e.clientY - dragStartRef.current.y) * 0.22,
    });
  };

  const onSwipeUp = () => {
    if (!dragging) return;
    dragStartRef.current = null;
    if (drag.x > 74) commitSwipe('right');
    else if (drag.x < -74) commitSwipe('left');
    else {
      setDrag({ x: 0, y: 0 });
      setDragging(false);
    }
  };

  const handleCopyResults = async () => {
    const lines = ['NOVA BLAZE CONTEST — FINAL RESULTS'];
    if (mostVoted) lines.push(`Most Voted: ${mostVoted.name} (${mostVoted.votes} votes)`);
    if (judgePick) lines.push(`Judge Pick: ${judgePick.name}`);
    const text = lines.join('\n');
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
    showToast('Copied final results!');
  };

  const maxVotes = Math.max(1, mostVoted?.votes ?? 1);
  const swipeStamp = drag.x > 34 ? 'vote' : drag.x < -34 ? 'skip' : null;

  return (
    <div className="nova-tool-page">
      <div className="nova-tool-container">
        <div className="nova-tool-topbar">
          <button type="button" className="nova-tool-back" onClick={() => onNavigate('/arena')}>
            <ArrowLeftIcon size={15} />
            <span>Arena</span>
          </button>
        </div>

        <header className="nova-tool-hero">
          <h1 className="nova-tool-title">CONTEST</h1>
          <p className="nova-tool-subtitle">
            Submit your image, vote through the feed or swipe deck, and view final winners at close.
          </p>
        </header>

        {/* Clean 3-Section Switcher */}
        <div className="nova-seg-tabs" role="tablist" aria-label="Contest sections">
          <button
            type="button"
            role="tab"
            aria-selected={section === 'submit'}
            className={`nova-seg-tab${section === 'submit' ? ' is-active' : ''}`}
            onClick={() => setSection('submit')}
          >
            1. Submit
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'feed'}
            className={`nova-seg-tab${section === 'feed' ? ' is-active' : ''}`}
            onClick={() => setSection('feed')}
          >
            2. Feed ({entries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={section === 'results'}
            className={`nova-seg-tab${section === 'results' ? ' is-active' : ''}`}
            onClick={() => setSection('results')}
          >
            3. Results
          </button>
        </div>

        {/* =====================================================
            SECTION 1: SUBMIT (IMAGE + NAME ONLY)
            ===================================================== */}
        {section === 'submit' && (
          <section className="nova-contest-sec" style={{ marginTop: 0 }} aria-label="Submit entry">
            <div className="nova-contest-sec-head">
              <span className="nova-contest-sec-num">01</span>
              <h2 className="nova-contest-sec-title">SUBMIT ENTRY</h2>
              <span className="nova-contest-sec-line" aria-hidden="true" />
            </div>

            <form className="nova-white-panel" onSubmit={handleSubmit} noValidate>
              <label
                htmlFor="nb-contest-upload"
                className={`nova-upload-zone${previewUrl ? ' has-img' : ''}`}
              >
                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt="Uploaded entry preview"
                      className="nova-upload-preview"
                    />
                    <span className="nova-upload-change-pill">Change Image</span>
                  </>
                ) : (
                  <>
                    <span className="nova-upload-icon-box">
                      <UploadImageIcon size={24} />
                    </span>
                    <span className="nova-upload-title">UPLOAD IMAGE</span>
                    <span className="nova-upload-hint">PNG, JPG, or WEBP</span>
                  </>
                )}
              </label>
              <input
                id="nb-contest-upload"
                type="file"
                accept="image/*"
                className="nova-sr-only"
                onChange={(e) => void handleFileChange(e)}
              />

              <div className="nova-field">
                <label htmlFor="nb-contest-name" className="nova-field-label nova-field-label--dark">
                  Name
                </label>
                <input
                  id="nb-contest-name"
                  type="text"
                  className="nova-input nova-input--light"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="@YourName"
                  maxLength={24}
                />
              </div>

              {formError && <p className="nova-form-error">{formError}</p>}

              <button type="submit" className="nova-primary-pill nova-primary-pill--navy">
                <span>Submit Entry</span>
                <ArrowRightIcon size={16} />
              </button>
            </form>
          </section>
        )}

        {/* =====================================================
            SECTION 2: SUBMISSION FEED (GRID + SWIPE VOTING)
            ===================================================== */}
        {section === 'feed' && (
          <section className="nova-contest-sec" style={{ marginTop: 0 }} aria-label="Submission feed">
            <div className="nova-contest-sec-head">
              <span className="nova-contest-sec-num">02</span>
              <h2 className="nova-contest-sec-title">SUBMISSIONS</h2>
              <span className="nova-contest-sec-line" aria-hidden="true" />
            </div>

            <div className="nova-feed-bar">
              <div className="nova-filter-pills" role="tablist" aria-label="Sort submissions">
                {(
                  [
                    { id: 'most_voted', label: 'Most Voted' },
                    { id: 'latest', label: 'Latest' },
                    { id: 'oldest', label: 'Oldest' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={sortMode === tab.id}
                    className={`nova-filter-pill${sortMode === tab.id ? ' is-active' : ''}`}
                    onClick={() => setSortMode(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="nova-view-switch" role="tablist" aria-label="Voting method">
                <button
                  type="button"
                  role="tab"
                  aria-selected={feedView === 'grid'}
                  className={feedView === 'grid' ? 'is-active' : ''}
                  onClick={() => setFeedView('grid')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  <GridViewIcon size={13} />
                  <span>Like</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={feedView === 'swipe'}
                  className={feedView === 'swipe' ? 'is-active' : ''}
                  onClick={() => setFeedView('swipe')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                >
                  <SwipeDeckIcon size={13} />
                  <span>Swipe</span>
                </button>
              </div>
            </div>

            {feedView === 'grid' ? (
              <div className="nova-contest-grid">
                {sortedFeed.map((entry) => {
                  const voted = votedIds.includes(entry.id);
                  return (
                    <article
                      key={entry.id}
                      className={`nova-entry-card${entry.isJudgePick ? ' is-judge' : ''}`}
                    >
                      <button
                        type="button"
                        className="nova-entry-img-btn"
                        onClick={() => setInspectId(entry.id)}
                        aria-label={`View entry by ${entry.name}`}
                      >
                        <img
                          src={entry.imageUrl}
                          alt={entry.name}
                          className="nova-entry-img"
                          loading="lazy"
                          decoding="async"
                        />
                        {entry.isJudgePick && (
                          <span className="nova-entry-judge-tag">
                            <StarIcon size={10} filled />
                            <span>JUDGE</span>
                          </span>
                        )}
                      </button>

                      <div className="nova-entry-body">
                        <h3 className="nova-entry-author">{entry.name}</h3>
                        <button
                          type="button"
                          className={`nova-like-btn${voted ? ' is-liked' : ''}`}
                          onClick={() => toggleVote(entry.id)}
                          aria-pressed={voted}
                          aria-label={`Vote for ${entry.name}`}
                        >
                          <HeartIcon size={14} filled={voted} />
                          <span>{entry.votes}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="nova-swipe-wrap">
                {activeCard ? (
                  <>
                    <div className="nova-swipe-stage">
                      {sortedFeed[swipeIdx + 1] && <div className="nova-swipe-ghost" aria-hidden="true" />}

                      <div
                        className="nova-swipe-card"
                        style={{
                          transform: `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${(
                            drag.x * 0.05
                          ).toFixed(2)}deg)`,
                          transition: dragging
                            ? 'none'
                            : 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                        onPointerDown={onSwipeDown}
                        onPointerMove={onSwipeMove}
                        onPointerUp={onSwipeUp}
                        onPointerCancel={onSwipeUp}
                      >
                        <div className="nova-swipe-img-wrap">
                          <img
                            src={activeCard.imageUrl}
                            alt={activeCard.name}
                            className="nova-swipe-img"
                          />
                          {swipeStamp === 'vote' && (
                            <span className="nova-swipe-stamp nova-swipe-stamp--vote">VOTE</span>
                          )}
                          {swipeStamp === 'skip' && (
                            <span className="nova-swipe-stamp nova-swipe-stamp--skip">SKIP</span>
                          )}
                        </div>

                        <div className="nova-swipe-meta">
                          <h3 className="nova-swipe-name">{activeCard.name}</h3>
                          <span className="nova-swipe-votes">{activeCard.votes} votes</span>
                        </div>
                      </div>
                    </div>

                    <div className="nova-swipe-actions">
                      <button
                        type="button"
                        className="nova-swipe-circle"
                        aria-label="Skip submission"
                        onClick={() => commitSwipe('left')}
                      >
                        <CloseIcon size={22} />
                      </button>
                      <button
                        type="button"
                        className="nova-swipe-circle nova-swipe-circle--vote"
                        aria-label="Vote for submission"
                        onClick={() => commitSwipe('right')}
                      >
                        <HeartIcon size={24} filled />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="nova-glass-panel nova-swipe-empty" style={{ width: '100%' }}>
                    <h3 className="nova-results-locked-title" style={{ marginTop: 0 }}>
                      All Entries Reviewed
                    </h3>
                    <p className="nova-results-locked-sub">
                      You have swiped through every submission in the contest.
                    </p>
                    <button
                      type="button"
                      className="nova-primary-pill"
                      onClick={() => setSwipeIdx(0)}
                    >
                      Review Again
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* =====================================================
            SECTION 3: FINAL RESULTS (SHOWN AT END OF CONTEST)
            ===================================================== */}
        {section === 'results' && (
          <section className="nova-contest-sec" style={{ marginTop: 0 }} aria-label="Final results">
            <div className="nova-contest-sec-head">
              <span className="nova-contest-sec-num">03</span>
              <h2 className="nova-contest-sec-title">FINAL RESULTS</h2>
              <span className="nova-contest-sec-line" aria-hidden="true" />
            </div>

            {!contestEnded ? (
              <div className="nova-glass-panel nova-results-locked">
                <TrophyIcon size={34} />
                <h3 className="nova-results-locked-title">Contest In Progress</h3>
                <p className="nova-results-locked-sub">
                  Final results — including Most Voted and Judge Pick — are revealed once the contest closes.
                </p>
                <button
                  type="button"
                  className="nova-primary-pill"
                  onClick={() => {
                    setContestEnded(true);
                    showToast('Final results published!');
                  }}
                >
                  End Contest &amp; Reveal Results
                </button>
              </div>
            ) : (
              <>
                <div className="nova-results-duo">
                  {mostVoted && (
                    <div className="nova-result-card nova-result-card--cyan">
                      <img src={mostVoted.imageUrl} alt={mostVoted.name} className="nova-result-thumb" />
                      <div className="nova-result-info">
                        <span className="nova-result-tag">
                          <TrophyIcon size={11} />
                          <span>MOST VOTED</span>
                        </span>
                        <h3 className="nova-result-name">{mostVoted.name}</h3>
                        <p className="nova-result-sub">{mostVoted.votes} community votes</p>
                      </div>
                    </div>
                  )}

                  {judgePick && (
                    <div className="nova-result-card">
                      <img src={judgePick.imageUrl} alt={judgePick.name} className="nova-result-thumb" />
                      <div className="nova-result-info">
                        <span className="nova-result-tag nova-result-tag--royal">
                          <StarIcon size={11} filled />
                          <span>JUDGE PICKED</span>
                        </span>
                        <h3 className="nova-result-name">{judgePick.name}</h3>
                        <p className="nova-result-sub">Staff Selection</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="nova-glass-panel">
                  <div className="nova-wheel-history-head" style={{ marginBottom: '12px' }}>
                    <span className="nova-field-label">Final Standings</span>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        className="nova-chip-btn nova-chip-btn--white"
                        onClick={() => void handleCopyResults()}
                      >
                        <CopyIcon size={13} />
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        className="nova-chip-btn"
                        onClick={() => setContestEnded(false)}
                      >
                        Reopen
                      </button>
                    </div>
                  </div>

                  <div className="nova-rank-list">
                    {ranked.map((entry, idx) => (
                      <div className="nova-rank-row" key={entry.id}>
                        <span className={`nova-rank-num${idx === 0 ? ' is-top' : ''}`}>
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <img
                          src={entry.imageUrl}
                          alt={entry.name}
                          className="nova-rank-thumb"
                          loading="lazy"
                        />
                        <div className="nova-rank-mid">
                          <span className="nova-rank-name">
                            <span>{entry.name}</span>
                            {entry.isJudgePick && <StarIcon size={12} filled />}
                          </span>
                          <div className="nova-rank-bar">
                            <div
                              className="nova-rank-bar-fill"
                              style={{
                                width: `${Math.max(8, Math.round((entry.votes / maxVotes) * 100))}%`,
                              }}
                            />
                          </div>
                        </div>
                        <span className="nova-rank-likes">{entry.votes}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </section>
        )}
      </div>

      {/* Fullscreen Preview & Host Judge Pick */}
      {inspectEntry &&
        createPortal(
          <div
            className="nova-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Submission by ${inspectEntry.name}`}
            onClick={() => setInspectId(null)}
          >
            <div className="nova-lightbox-card" onClick={(e) => e.stopPropagation()}>
              <img
                src={inspectEntry.imageUrl}
                alt={inspectEntry.name}
                className="nova-lightbox-img"
              />
              <div className="nova-lightbox-body">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 className="nova-result-name">{inspectEntry.name}</h3>
                  <span className="nova-rank-likes">{inspectEntry.votes} votes</span>
                </div>

                <div className="nova-lightbox-actions">
                  <button
                    type="button"
                    className="nova-primary-pill nova-primary-pill--navy"
                    style={{ minHeight: '42px', fontSize: '0.84rem' }}
                    onClick={() => toggleVote(inspectEntry.id)}
                  >
                    <HeartIcon size={15} filled={votedIds.includes(inspectEntry.id)} />
                    <span>{votedIds.includes(inspectEntry.id) ? 'Voted' : 'Vote'}</span>
                  </button>
                  <button
                    type="button"
                    className="nova-primary-pill"
                    style={{
                      minHeight: '42px',
                      fontSize: '0.84rem',
                      border: '1.5px solid #d5ddf5',
                      boxShadow: 'none',
                    }}
                    onClick={() => toggleJudgePick(inspectEntry.id)}
                  >
                    <StarIcon size={14} filled={inspectEntry.isJudgePick} />
                    <span>{inspectEntry.isJudgePick ? 'Judge Picked' : 'Judge Pick'}</span>
                  </button>
                </div>

                <button
                  type="button"
                  className="nova-primary-pill"
                  style={{
                    minHeight: '40px',
                    marginTop: '8px',
                    fontSize: '0.82rem',
                    background: '#eef2ff',
                    boxShadow: 'none',
                  }}
                  onClick={() => setInspectId(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {toast && <div className="nova-toast">{toast}</div>}
    </div>
  );
}
