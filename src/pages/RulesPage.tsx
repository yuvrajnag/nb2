import { ChecklistLogo } from '../components/cards/ChecklistLogo';
import { RULES_SECTIONS } from '../data/rulesData';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { useRowScrollReveal } from '../hooks/useRowScrollReveal';
import type { RuleSection } from '../data/rulesData';
import './subpages.css';

interface RulesPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

function RulesGroupBlock({ section, groupIndex }: { section: RuleSection; groupIndex: number }) {
  const { ref: headRef, isVisible: headVisible } = useRevealOnScroll<HTMLDivElement>({
    threshold: 0.15,
    rootMargin: '0px 0px -4% 0px',
  });

  const shownHead = groupIndex === 0 || headVisible;

  return (
    <section id={section.id} className="nova-rules-group" aria-labelledby={`heading-${section.id}`}>
      <div
        ref={headRef}
        className={`nova-rules-group-head${shownHead ? ' is-shown' : ''}`}
      >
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
          <li key={rule.code} className="nova-rule-row" data-reveal-row="">
            <span className="nova-rule-code" aria-hidden="true">
              {rule.code}
            </span>

            <div className="nova-rule-body">
              <h3 className="nova-rule-title">{rule.title}</h3>
              <span className="nova-rule-penalty">{rule.penalty}</span>
              <p className="nova-rule-desc">{rule.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function RulesPage({ onNavigate }: RulesPageProps) {
  const sectionsRef = useRowScrollReveal<HTMLDivElement>({
    staggerMs: 85,
    maxDelayMs: 420,
  });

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
              className="nova-compact-badge nova-compact-badge--amber nova-sub-title-badge"
              aria-hidden="true"
            >
              <ChecklistLogo className="nova-compact-logo" />
            </span>
            <h1 className="nova-sub-title">RULES</h1>
            <span className="nova-sub-rule-line" aria-hidden="true" />
          </div>
          <p className="nova-sub-meta">English only · 5 warnings = 30m jail · /bail = 5 levels</p>
        </header>

        <div className="nova-rules-sections" ref={sectionsRef}>
          {RULES_SECTIONS.map((section, idx) => (
            <RulesGroupBlock key={section.id} section={section} groupIndex={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}
