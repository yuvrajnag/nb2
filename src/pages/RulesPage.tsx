import { ChecklistLogo } from '../components/cards/ChecklistLogo';
import { RULES_HIGHLIGHTS, RULES_SECTIONS } from '../data/rulesData';
import './subpages.css';

const PLATO_JOIN_URL = 'https://platoapp.com/link/25hurg2omgs2y';

interface RulesPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

export default function RulesPage({ onNavigate }: RulesPageProps) {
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
            href="/leaderboard"
            className="nova-sub-switch"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/leaderboard');
            }}
          >
            <span>Leaderboard</span>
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
            <span className="nova-compact-badge nova-compact-badge--amber nova-sub-icon-badge">
              <ChecklistLogo className="nova-compact-logo" />
            </span>
            <span className="nova-sub-eyebrow">Community Guidelines</span>
          </div>

          <div className="nova-sub-title-row">
            <h1 className="nova-sub-title">GROUP RULES</h1>
            <span className="nova-sub-rule-line" aria-hidden="true" />
          </div>

          <p className="nova-sub-subtitle">
            Plato GC etiquette, ZENO 2.0 Sentinel moderation, and tournament prize standards.
          </p>

          <dl className="nova-sub-stats" aria-label="Rule summary">
            {RULES_HIGHLIGHTS.map((item) => (
              <div key={item.label} className="nova-sub-stat">
                <dt className="nova-sub-stat-label">{item.label}</dt>
                <dd
                  className={`nova-sub-stat-value${item.accent ? ' nova-sub-stat-value--accent' : ''}`}
                >
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <div className="nova-rules-sections">
          {RULES_SECTIONS.map((section) => (
            <section
              key={section.id}
              className="nova-rules-group"
              aria-labelledby={`heading-${section.id}`}
            >
              <div className="nova-rules-group-head">
                <span
                  className={`nova-rules-dot nova-rules-dot--${section.accent}`}
                  aria-hidden="true"
                />
                <h2 id={`heading-${section.id}`} className="nova-rules-group-title">
                  {section.title}
                </h2>
                <span className="nova-rules-group-line" aria-hidden="true" />
              </div>

              <ol className="nova-rules-list">
                {section.rules.map((rule) => (
                  <li key={rule.code} className="nova-rule-row">
                    <span className="nova-rule-code" aria-hidden="true">
                      {rule.code}
                    </span>

                    <div className="nova-rule-body">
                      <div className="nova-rule-top">
                        <h3 className="nova-rule-title">{rule.title}</h3>
                        <span className="nova-rule-penalty">{rule.penalty}</span>
                      </div>
                      <p className="nova-rule-desc">{rule.description}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>

        <div className="nova-sub-footer-actions">
          <a
            href="/"
            className="nova-sub-btn nova-sub-btn--glass"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            Back to Home
          </a>
          <a
            href={PLATO_JOIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nova-sub-btn nova-sub-btn--solid"
          >
            <span>Join Plato Chat</span>
            <svg width="15" height="15" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M4.5 13.5L13.5 4.5M13.5 4.5H6M13.5 4.5V12"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
}
