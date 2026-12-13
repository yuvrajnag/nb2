import { RULES_SECTIONS } from '../data/rulesData';
import './subpages.css';

interface RulesPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

const ALL_RULES = RULES_SECTIONS.flatMap((section) => section.rules);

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
            <span>Back</span>
          </a>
        </div>

        <header className="nova-sub-hero">
          <div className="nova-sub-title-row">
            <h1 className="nova-sub-title">RULES</h1>
            <span className="nova-sub-rule-line" aria-hidden="true" />
          </div>
          <p className="nova-sub-meta">English only · 5 warnings = 30m jail · /bail = 5 levels</p>
        </header>

        <ol className="nova-rules-list" aria-label="Nova Blaze Group Rules">
          {ALL_RULES.map((rule) => (
            <li key={rule.code} className="nova-rule-row">
              <span className="nova-rule-code" aria-hidden="true">
                {rule.code}
              </span>

              <div className="nova-rule-body">
                <div className="nova-rule-top">
                  <h2 className="nova-rule-title">{rule.title}</h2>
                  <span className="nova-rule-penalty">{rule.penalty}</span>
                </div>
                <p className="nova-rule-desc">{rule.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
