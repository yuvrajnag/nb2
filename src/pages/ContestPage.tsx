import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { soundEngine } from '../utils/soundEngine';
import './bracket.css';
import './contest.css';

interface ContestPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

interface ContestEntry {
  id: string;
  author: string;
  caption: string;
  imageUrl: string;
  likes: number;
  isJudgePick: boolean;
  createdAt: number;
}

type FeedFilter = 'all' | 'top' | 'judge';

const STORAGE_KEY = 'nb_mobile_contest_v1';
const LIKES_KEY = 'nb_mobile_contest_likes_v1';

const SEED_ENTRIES: ContestEntry[] = [
  {
    id: 'seed-1',
    author: '@Hawtshot',
    caption: 'Zero Requiem · Midnight Space Profile',
    imageUrl: '/staff/20-hawtshot.webp',
    likes: 41,
    isJudgePick: true,
    createdAt: Date.now() - 3600_000 * 6,
  },
  {
    id: 'seed-2',
    author: '@Dice',
    caption: 'Velvet Noir · Nova Blaze Royale',
    imageUrl: '/staff/02-dice.webp',
    likes: 46,
    isJudgePick: false,
    createdAt: Date.now() - 3600_000 * 5,
  },
  {
    id: 'seed-3',
    author: '@TheOGGoose',
    caption: 'Celestial Wings · Sky Edition',
    imageUrl: '/staff/04-theoggoose.webp',
    likes: 31,
    isJudgePick: false,
    createdAt: Date.now() - 3600_000 * 4,
  },
  {
    id: 'seed-4',
    author: '@zuriah',
    caption: 'Starlight Flash · Classic PFP',
    imageUrl: '/staff/05-zuriah.webp',
    likes: 27,
    isJudgePick: false,
    createdAt: Date.now() - 3600_000 * 3,
  },
];

function compressImageToDataUrl(file: File, maxDim = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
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
        resolve(canvas.toDataURL('image/jpeg', 0.84));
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

  const [likedIds, setLikedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(LIKES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Submit form state
  const [author, setAuthor] = useState('');
  const [caption, setCaption] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Feed & lightbox state
  const [activeStep, setActiveStep] = useState<'submit' | 'feed' | 'results'>('submit');
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [inspectId, setInspectId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore storage quota errors
    }
  }, [entries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LIKES_KEY, JSON.stringify(likedIds));
    } catch {
      // ignore
    }
  }, [likedIds]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2100);
  };

  const totalLikes = useMemo(
    () => entries.reduce((sum, e) => sum + e.likes, 0),
    [entries],
  );

  const rankedEntries = useMemo(
    () => [...entries].sort((a, b) => b.likes - a.likes),
    [entries],
  );

  const mostLikedEntry = rankedEntries[0] ?? null;
  const judgePickEntry = useMemo(
    () => entries.find((e) => e.isJudgePick) ?? null,
    [entries],
  );

  const feedEntries = useMemo(() => {
    if (filter === 'top') return rankedEntries;
    if (filter === 'judge') return entries.filter((e) => e.isJudgePick);
    return [...entries].sort((a, b) => b.createdAt - a.createdAt);
  }, [entries, rankedEntries, filter]);

  const inspectEntry = useMemo(
    () => entries.find((e) => e.id === inspectId) ?? null,
    [entries, inspectId],
  );

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a PNG, JPG, or WEBP image.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setFormError('Please choose an image under 8 MB.');
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      setPreviewUrl(compressed);
      setFormError(null);
      soundEngine.playTap();
    } catch {
      setFormError('Could not load that image. Try another photo.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setFormError('Upload your contest image first.');
      return;
    }
    const cleanAuthor = author.trim();
    if (!cleanAuthor) {
      setFormError('Enter your Plato handle (e.g. @Hawtshot).');
      return;
    }

    const formattedAuthor = cleanAuthor.startsWith('@') ? cleanAuthor : `@${cleanAuthor}`;
    const nextEntry: ContestEntry = {
      id: `entry-${Date.now()}`,
      author: formattedAuthor.slice(0, 24),
      caption: caption.trim().slice(0, 60) || 'Nova Blaze Contest Entry',
      imageUrl: previewUrl,
      likes: 1,
      isJudgePick: false,
      createdAt: Date.now(),
    };

    setEntries((prev) => [nextEntry, ...prev]);
    setLikedIds((prev) => [...prev, nextEntry.id]);
    setPreviewUrl('');
    setCaption('');
    setFormError(null);
    soundEngine.playWin();
    showToast('Entry submitted! Scroll down to vote.');
    window.setTimeout(() => {
      document.getElementById('contest-feed')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 220);
  };

  const toggleLike = (id: string) => {
    const already = likedIds.includes(id);
    if (already) {
      setLikedIds((prev) => prev.filter((item) => item !== id));
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, likes: Math.max(0, e.likes - 1) } : e)),
      );
      soundEngine.playTap();
    } else {
      setLikedIds((prev) => [...prev, id]);
      setEntries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, likes: e.likes + 1 } : e)),
      );
      soundEngine.playLike();
    }
  };

  const toggleJudgePick = (id: string) => {
    setEntries((prev) =>
      prev.map((e) => ({
        ...e,
        isJudgePick: e.id === id ? !e.isJudgePick : false,
      })),
    );
    soundEngine.playAdvance();
    showToast('Updated Judge Pick');
  };

  const handleCopyResults = async () => {
    const lines = ['🏆 NOVA BLAZE CONTEST RESULTS'];
    if (mostLikedEntry) {
      lines.push(`❤️ Most Liked: ${mostLikedEntry.author} (${mostLikedEntry.likes} likes)`);
    }
    if (judgePickEntry) {
      lines.push(`⭐ Judge Pick: ${judgePickEntry.author}`);
    }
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
    soundEngine.playTap();
    showToast('Copied results for chat!');
  };

  const jumpTo = (step: 'submit' | 'feed' | 'results', id: string) => {
    setActiveStep(step);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const maxLikes = Math.max(1, mostLikedEntry?.likes ?? 1);

  return (
    <div className="nova-tool-page">
      <div className="nova-tool-container">
        <div className="nova-tool-topbar">
          <button
            type="button"
            className="nova-tool-back"
            onClick={() => onNavigate('/arena')}
          >
            ← Arena
          </button>
        </div>

        <header className="nova-tool-hero">
          <h1 className="nova-tool-title">CONTEST</h1>
          <p className="nova-tool-subtitle">
            Upload your showcase image, vote for your favorites, and crown the Most Liked &amp; Judge Pick winners.
          </p>

          <div className="nova-contest-stats-bar">
            <span className="nova-contest-pill nova-contest-pill--live">
              <span className="nova-contest-live-dot" aria-hidden="true" />
              LIVE SHOWCASE
            </span>
            <span className="nova-contest-pill">{entries.length} ENTRIES</span>
            <span className="nova-contest-pill">♥ {totalLikes} LIKES</span>
          </div>
        </header>

        {/* Quick 3-Step Jump Bar matching Submit -> Feed -> Results */}
        <div className="nova-seg-tabs" role="navigation" aria-label="Contest sections">
          <button
            type="button"
            className={`nova-seg-tab${activeStep === 'submit' ? ' is-active' : ''}`}
            onClick={() => jumpTo('submit', 'contest-submit')}
          >
            1. Submit
          </button>
          <button
            type="button"
            className={`nova-seg-tab${activeStep === 'feed' ? ' is-active' : ''}`}
            onClick={() => jumpTo('feed', 'contest-feed')}
          >
            2. Vote Feed
          </button>
          <button
            type="button"
            className={`nova-seg-tab${activeStep === 'results' ? ' is-active' : ''}`}
            onClick={() => jumpTo('results', 'contest-results')}
          >
            3. Results
          </button>
        </div>

        {/* =====================================================
            STEP 1: SUBMIT SECTION
            ===================================================== */}
        <section id="contest-submit" className="nova-contest-sec" aria-label="Submit entry">
          <div className="nova-contest-sec-head">
            <span className="nova-contest-sec-num">01</span>
            <h2 className="nova-contest-sec-title">SUBMIT ENTRY</h2>
            <span className="nova-contest-sec-line" aria-hidden="true" />
          </div>

          <form className="nova-glass-panel" onSubmit={handleSubmit} noValidate>
            <label
              htmlFor="nb-contest-upload"
              className={`nova-upload-zone${previewUrl ? ' has-img' : ''}`}
            >
              {previewUrl ? (
                <>
                  <img
                    src={previewUrl}
                    alt="Contest upload preview"
                    className="nova-upload-preview"
                  />
                  <span className="nova-upload-change-pill">Change Photo</span>
                </>
              ) : (
                <>
                  <span className="nova-upload-plus" aria-hidden="true">
                    +
                  </span>
                  <span className="nova-upload-title">TAP TO UPLOAD IMAGE</span>
                  <span className="nova-upload-hint">PNG, JPG, or WEBP · Max 8 MB</span>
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
              <label htmlFor="nb-contest-handle" className="nova-field-label">
                Your Plato Name
              </label>
              <input
                id="nb-contest-handle"
                type="text"
                className="nova-input"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="@YourHandle"
                maxLength={24}
              />
            </div>

            <div className="nova-field">
              <label htmlFor="nb-contest-caption" className="nova-field-label">
                Caption (Optional)
              </label>
              <input
                id="nb-contest-caption"
                type="text"
                className="nova-input"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g. Midnight Space Theme"
                maxLength={60}
              />
            </div>

            {formError && <p className="nova-form-error">{formError}</p>}

            <button type="submit" className="nova-primary-pill">
              <span>Submit to Contest</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>
        </section>

        {/* =====================================================
            STEP 2: VOTING / SUBMISSION FEED
            ===================================================== */}
        <section id="contest-feed" className="nova-contest-sec" aria-label="Submissions and voting">
          <div className="nova-contest-sec-head">
            <span className="nova-contest-sec-num">02</span>
            <h2 className="nova-contest-sec-title">VOTE FEED</h2>
            <span className="nova-contest-sec-line" aria-hidden="true" />
          </div>

          <div className="nova-feed-controls">
            <div className="nova-filter-pills" role="tablist" aria-label="Filter submissions">
              {(
                [
                  { id: 'all', label: 'Latest' },
                  { id: 'top', label: 'Most Liked' },
                  { id: 'judge', label: 'Judge Pick' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  className={`nova-filter-pill${filter === tab.id ? ' is-active' : ''}`}
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="nova-contest-grid">
            {feedEntries.map((entry) => {
              const liked = likedIds.includes(entry.id);
              return (
                <article
                  key={entry.id}
                  className={`nova-entry-card${entry.isJudgePick ? ' is-judge' : ''}`}
                >
                  <button
                    type="button"
                    className="nova-entry-img-btn"
                    onClick={() => setInspectId(entry.id)}
                    aria-label={`View full entry by ${entry.author}`}
                  >
                    <img
                      src={entry.imageUrl}
                      alt={`${entry.author} contest entry`}
                      className="nova-entry-img"
                      loading="lazy"
                      decoding="async"
                    />
                    {entry.isJudgePick && (
                      <span className="nova-entry-judge-tag">★ JUDGE PICK</span>
                    )}
                  </button>

                  <div className="nova-entry-body">
                    <div>
                      <h3 className="nova-entry-author">{entry.author}</h3>
                      <p className="nova-entry-caption">{entry.caption}</p>
                    </div>

                    <div className="nova-entry-actions">
                      <button
                        type="button"
                        className={`nova-like-btn${liked ? ' is-liked' : ''}`}
                        onClick={() => toggleLike(entry.id)}
                        aria-pressed={liked}
                        aria-label={`Like ${entry.author}'s entry`}
                      >
                        <span className="nova-like-heart" aria-hidden="true">
                          {liked ? '♥' : '♡'}
                        </span>
                        <span>{entry.likes}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* =====================================================
            STEP 3: RESULTS (MOST LIKED + JUDGE PICKED + STANDINGS)
            ===================================================== */}
        <section id="contest-results" className="nova-contest-sec" aria-label="Contest results">
          <div className="nova-contest-sec-head">
            <span className="nova-contest-sec-num">03</span>
            <h2 className="nova-contest-sec-title">RESULTS</h2>
            <span className="nova-contest-sec-line" aria-hidden="true" />
          </div>

          <div className="nova-results-duo">
            {mostLikedEntry && (
              <div className="nova-result-card nova-result-card--liked">
                <div className="nova-result-inner">
                  <img
                    src={mostLikedEntry.imageUrl}
                    alt={mostLikedEntry.author}
                    className="nova-result-thumb"
                  />
                  <div className="nova-result-info">
                    <span className="nova-result-tag nova-result-tag--liked">
                      ♥ MOST LIKED · COMMUNITY
                    </span>
                    <h3 className="nova-result-name">{mostLikedEntry.author}</h3>
                    <p className="nova-result-sub">
                      {mostLikedEntry.likes} likes · {mostLikedEntry.caption}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {judgePickEntry && (
              <div className="nova-result-card nova-result-card--judge">
                <div className="nova-result-inner">
                  <img
                    src={judgePickEntry.imageUrl}
                    alt={judgePickEntry.author}
                    className="nova-result-thumb"
                  />
                  <div className="nova-result-info">
                    <span className="nova-result-tag nova-result-tag--judge">
                      ★ JUDGE PICKED · STAFF
                    </span>
                    <h3 className="nova-result-name">{judgePickEntry.author}</h3>
                    <p className="nova-result-sub">
                      Selected by Nova Blaze Judges · {judgePickEntry.caption}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="nova-glass-panel">
            <div className="nova-wheel-history-head" style={{ marginBottom: '12px' }}>
              <span className="nova-field-label">Live Vote Standings</span>
              <button
                type="button"
                className="nova-chip-btn"
                onClick={() => void handleCopyResults()}
              >
                Copy Results
              </button>
            </div>

            <div className="nova-rank-list">
              {rankedEntries.map((entry, idx) => (
                <div className="nova-rank-row" key={entry.id}>
                  <span className={`nova-rank-num${idx === 0 ? ' is-top' : ''}`}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <img
                    src={entry.imageUrl}
                    alt={entry.author}
                    className="nova-rank-thumb"
                    loading="lazy"
                  />
                  <div className="nova-rank-mid">
                    <span className="nova-rank-name">
                      {entry.author}
                      {entry.isJudgePick ? ' ★' : ''}
                    </span>
                    <div className="nova-rank-bar">
                      <div
                        className="nova-rank-bar-fill"
                        style={{ width: `${Math.max(8, Math.round((entry.likes / maxLikes) * 100))}%` }}
                      />
                    </div>
                  </div>
                  <span className="nova-rank-likes">♥ {entry.likes}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Fullscreen Entry Preview & Judge Pick Toggle */}
      {inspectEntry &&
        createPortal(
          <div
            className="nova-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={`Submission by ${inspectEntry.author}`}
            onClick={() => setInspectId(null)}
          >
            <div className="nova-lightbox-card" onClick={(e) => e.stopPropagation()}>
              <img
                src={inspectEntry.imageUrl}
                alt={inspectEntry.author}
                className="nova-lightbox-img"
              />
              <div className="nova-lightbox-body">
                <h3 className="nova-result-name">{inspectEntry.author}</h3>
                <p className="nova-result-sub">{inspectEntry.caption}</p>

                <div className="nova-lightbox-actions">
                  <button
                    type="button"
                    className="nova-primary-pill"
                    style={{ minHeight: '42px', fontSize: '0.86rem' }}
                    onClick={() => toggleLike(inspectEntry.id)}
                  >
                    {likedIds.includes(inspectEntry.id) ? '♥ Liked' : '♡ Like'} ({inspectEntry.likes})
                  </button>
                  <button
                    type="button"
                    className="nova-secondary-pill"
                    onClick={() => toggleJudgePick(inspectEntry.id)}
                  >
                    {inspectEntry.isJudgePick ? '★ Judge Picked' : '☆ Judge Pick'}
                  </button>
                </div>

                <button
                  type="button"
                  className="nova-secondary-pill"
                  style={{ width: '100%', marginTop: '8px' }}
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
