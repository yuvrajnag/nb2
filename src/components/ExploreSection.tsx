import type { ComponentType } from 'react';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { ChecklistLogo } from './cards/ChecklistLogo';
import { DriftCanvas, type DriftVariant } from './cards/DriftCanvas';
import { FormationLogo } from './cards/FormationLogo';
import { PodiumLogo } from './cards/PodiumLogo';
import { ShadesLogo } from './cards/ShadesLogo';
import { TrophyLogo } from './cards/TrophyLogo';

interface LogoComponentProps {
  className?: string;
}

interface FeatureCardConfig {
  id: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  drift: DriftVariant;
  logoClassName: string;
  Logo: ComponentType<LogoComponentProps>;
  desktopDelayMs: number;
}

interface CompactCardConfig {
  id: string;
  title: string;
  href: string;
  drift: 'amber' | 'ember';
  Logo: ComponentType<LogoComponentProps>;
  delayMs: number;
}

const FEATURE_CARDS: FeatureCardConfig[] = [
  {
    id: 'about',
    title: 'ABOUT US',
    description:
      'A leading Plato community. Home to top players, epic tournaments and a community that goes beyond Plato.',
    ctaLabel: 'Learn More',
    ctaHref: '/about',
    drift: 'magenta',
    logoClassName: 'nova-feature-logo nova-feature-logo--formation',
    Logo: FormationLogo,
    desktopDelayMs: 0,
  },
  {
    id: 'arena',
    title: 'ARENA',
    description:
      'Your ultimate tournament hub. Explore events, prize pools, winners and powerful tools for organizing tournaments seamlessly.',
    ctaLabel: 'Explore',
    ctaHref: '/arena',
    drift: 'green',
    logoClassName: 'nova-feature-logo nova-feature-logo--trophy',
    Logo: TrophyLogo,
    desktopDelayMs: 260,
  },
  {
    id: 'zeno',
    title: 'ZENO',
    description:
      'Meet ZENO, your AI-powered community companion. Smart moderation, interactive games and endless entertainment.',
    ctaLabel: 'Meet ZENO',
    ctaHref: '#zeno',
    drift: 'violet',
    logoClassName: 'nova-feature-logo nova-feature-logo--shades',
    Logo: ShadesLogo,
    desktopDelayMs: 520,
  },
];

const COMPACT_CARDS: CompactCardConfig[] = [
  {
    id: 'rules',
    title: 'RULES',
    href: '/rules',
    drift: 'amber',
    Logo: ChecklistLogo,
    delayMs: 0,
  },
  {
    id: 'leaderboard',
    title: 'LEADERBOARD',
    href: '/leaderboard',
    drift: 'ember',
    Logo: PodiumLogo,
    delayMs: 180,
  },
];

function FeatureCard({
  card,
  onNavigate,
}: {
  card: FeatureCardConfig;
  onNavigate?: (path: string, hash?: string) => void;
}) {
  const isDesktopGrid =
    typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

  const { ref, isVisible, inView } = useRevealOnScroll<HTMLElement>({
    threshold: 0.22,
    rootMargin: '0px 0px -6% 0px',
    delayMs: isDesktopGrid ? card.desktopDelayMs : 0,
  });

  const { Logo } = card;

  return (
    <article
      id={card.id}
      ref={ref}
      className={`nova-feature-card${isVisible ? ' nova-feature-card--visible' : ''}`}
    >
      <div className="nova-feature-banner">
        <DriftCanvas variant={card.drift} />
        <h2 className="nova-feature-heading">{card.title}</h2>

        <div
          className={`nova-feature-logo-stage${
            isVisible && !inView && card.id !== 'about' ? ' nova-anim-out-of-view' : ''
          }`}
        >
          {isVisible && <Logo className={card.logoClassName} />}
        </div>

        <a
          href={card.ctaHref}
          className="nova-feature-cta"
          onClick={(e) => {
            if (!onNavigate || !card.ctaHref.startsWith('/')) return;
            e.preventDefault();
            onNavigate(card.ctaHref);
          }}
        >
          <span>{card.ctaLabel}</span>
          <svg
            className="nova-feature-cta-arrow"
            width="12"
            height="12"
            viewBox="0 0 14 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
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

      <p className="nova-feature-desc">{card.description}</p>
    </article>
  );
}

function CompactCard({
  card,
  onNavigate,
}: {
  card: CompactCardConfig;
  onNavigate?: (path: string, hash?: string) => void;
}) {
  const { ref, isVisible, inView } = useRevealOnScroll<HTMLAnchorElement>({
    threshold: 0.3,
    rootMargin: '0px 0px -4% 0px',
    delayMs: card.delayMs,
  });

  const { Logo } = card;

  return (
    <a
      id={card.id}
      ref={ref}
      href={card.href}
      onClick={(e) => {
        if (!onNavigate) return;
        e.preventDefault();
        onNavigate(card.href);
      }}
      className={`nova-compact-card${isVisible ? ' nova-compact-card--visible' : ''}`}
    >
      <span
        className={`nova-compact-badge nova-compact-badge--${card.drift}${
          isVisible && !inView ? ' nova-anim-out-of-view' : ''
        }`}
      >
        {isVisible && <Logo className="nova-compact-logo" />}
      </span>

      <span className="nova-compact-title">{card.title}</span>

      <svg
        className="nova-compact-chevron"
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M5 2.75L9.25 7L5 11.25"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
  );
}

export function ExploreSection({
  onNavigate,
}: {
  onNavigate?: (path: string, hash?: string) => void;
}) {
  return (
    <section id="explore" className="nova-explore" aria-label="Explore Nova Blaze">
      <div className="nova-explore-inner">
        <div className="nova-feature-grid">
          {FEATURE_CARDS.map((card) => (
            <FeatureCard key={card.id} card={card} onNavigate={onNavigate} />
          ))}
        </div>

        <div className="nova-compact-row">
          {COMPACT_CARDS.map((card) => (
            <CompactCard key={card.id} card={card} onNavigate={onNavigate} />
          ))}
        </div>
      </div>
    </section>
  );
}
