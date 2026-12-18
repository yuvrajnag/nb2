import { useCallback, useEffect, useRef, useState } from 'react';
import { CockpitWarp } from './components/CockpitWarp';
import { ExploreSection } from './components/ExploreSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection, NovaMarquee } from './components/HeroSection';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { RepNovaSection } from './components/RepNovaSection';
import { SparkleField } from './components/SparkleField';
import AboutPage from './pages/AboutPage';
import ArenaPage from './pages/ArenaPage';
import BracketPage from './pages/BracketPage';
import ContestPage from './pages/ContestPage';
import EventsPage from './pages/EventsPage';
import FormsPage from './pages/FormsPage';
import LeaderboardPage from './pages/LeaderboardPage';
import ListPage from './pages/ListPage';
import RulesPage from './pages/RulesPage';
import WheelPage from './pages/WheelPage';

type RoutePath =
  | '/'
  | '/about'
  | '/arena'
  | '/bracket'
  | '/wheel'
  | '/contest'
  | '/list'
  | '/forms'
  | '/events'
  | '/rules'
  | '/leaderboard';

function resolveRoute(): RoutePath {
  if (typeof window === 'undefined') return '/';
  const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const cleanHash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (cleanPath === '/about' || cleanHash === 'about') return '/about';
  if (cleanPath === '/arena' || cleanHash === 'arena') return '/arena';
  if (cleanPath === '/bracket' || cleanHash === 'bracket') return '/bracket';
  if (cleanPath === '/wheel' || cleanPath === '/spin' || cleanHash === 'wheel' || cleanHash === 'spin') return '/wheel';
  if (cleanPath === '/contest' || cleanHash === 'contest') return '/contest';
  if (cleanPath === '/list' || cleanHash === 'list') return '/list';
  if (cleanPath === '/forms' || cleanPath === '/form' || cleanHash === 'forms' || cleanHash === 'form') return '/forms';
  if (cleanPath === '/events' || cleanHash === 'events') return '/events';
  if (cleanPath === '/rules' || cleanHash === 'rules') return '/rules';
  if (cleanPath === '/leaderboard' || cleanHash === 'leaderboard') return '/leaderboard';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<RoutePath>(() => resolveRoute());
  const [introPhase, setIntroPhase] = useState<'loading' | 'cockpit' | 'ready'>(() =>
    resolveRoute() === '/' ? 'loading' : 'ready',
  );
  const [homeRevealed, setHomeRevealed] = useState<boolean>(() => resolveRoute() !== '/');
  const [transitioning, setTransitioning] = useState(false);
  const visitedHomeOnce = useRef(route === '/');
  const [skipHomeIntro, setSkipHomeIntro] = useState(false);
  const navTimerRef = useRef<number | undefined>(undefined);
  const pageRef = useRef<HTMLDivElement>(null);

  // Lock background gradient & sparkle layer height to the collapsed document height
  // on route mount and viewport width resize only, so opening/closing FAQ accordions
  // never shifts the background gradient, starfield, or sparkle positions.
  useEffect(() => {
    if (!homeRevealed) return;
    const page = pageRef.current;
    if (!page) return;

    let lastWidth = window.innerWidth;

    const syncBaseHeight = () => {
      if (page.querySelector('.nova-faq-item.is-open')) return;
      const h = Math.round(page.getBoundingClientRect().height);
      if (h > 0) {
        page.style.setProperty('--nova-bg-h', `${h}px`);
      }
    };

    const raf1 = window.requestAnimationFrame(() => {
      syncBaseHeight();
    });
    const timer = window.setTimeout(syncBaseHeight, 350);

    const onResize = () => {
      if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        syncBaseHeight();
      }
    };

    window.addEventListener('resize', onResize, { passive: true });
    void document.fonts?.ready.then(syncBaseHeight);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [route, homeRevealed]);

  useEffect(() => {
    const onPopState = () => {
      const next = resolveRoute();
      if (next === '/' && visitedHomeOnce.current) {
        setSkipHomeIntro(true);
      }
      if (next === '/') {
        visitedHomeOnce.current = true;
      }
      setRoute(next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
      if (navTimerRef.current !== undefined) window.clearTimeout(navTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (route === '/about') {
      document.title = 'About Us · Nova Blaze';
    } else if (route === '/arena') {
      document.title = 'Arena · Nova Blaze';
    } else if (route === '/bracket') {
      document.title = 'Bracket · Nova Blaze';
    } else if (route === '/wheel') {
      document.title = 'Spin Wheel · Nova Blaze';
    } else if (route === '/contest') {
      document.title = 'Contest · Nova Blaze';
    } else if (route === '/list') {
      document.title = 'List · Nova Blaze';
    } else if (route === '/forms') {
      document.title = 'Forms · Nova Blaze';
    } else if (route === '/events') {
      document.title = 'Events · Nova Blaze';
    } else if (route === '/rules') {
      document.title = 'Rules · Nova Blaze';
    } else if (route === '/leaderboard') {
      document.title = 'Leaderboard · Nova Blaze';
    } else {
      document.title = 'Nova Blaze';
    }
  }, [route]);

  const navigate = useCallback(
    (nextPath: string, hash?: string) => {
      const normalized: RoutePath =
        nextPath === '/about'
          ? '/about'
          : nextPath === '/arena'
            ? '/arena'
            : nextPath === '/bracket'
              ? '/bracket'
              : nextPath === '/wheel' || nextPath === '/spin'
                ? '/wheel'
                : nextPath === '/contest'
                  ? '/contest'
                  : nextPath === '/list'
                    ? '/list'
                    : nextPath === '/forms' || nextPath === '/form'
                      ? '/forms'
                      : nextPath === '/events'
                        ? '/events'
                        : nextPath === '/rules'
                          ? '/rules'
                          : nextPath === '/leaderboard'
                            ? '/leaderboard'
                            : '/';
      const targetUrl = hash ? `${normalized}${hash}` : normalized;

      // Same-page anchor jump on Home: smooth scroll directly without fading out
      if (normalized === route && normalized === '/' && hash) {
        if (window.location.hash !== hash) {
          window.history.pushState({}, '', targetUrl);
        }
        const id = hash.replace(/^#/, '');
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      if (normalized === route && !hash) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (navTimerRef.current !== undefined) {
        window.clearTimeout(navTimerRef.current);
      }

      setTransitioning(true);

      navTimerRef.current = window.setTimeout(() => {
        navTimerRef.current = undefined;
        if (normalized === '/' && visitedHomeOnce.current) {
          setSkipHomeIntro(true);
        }
        if (normalized === '/') {
          visitedHomeOnce.current = true;
        }

        if (window.location.pathname !== normalized || (hash && window.location.hash !== hash)) {
          window.history.pushState({}, '', targetUrl);
        }

        setRoute(normalized);

        if (normalized === '/' && hash) {
          const id = hash.replace(/^#/, '');
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              document.getElementById(id)?.scrollIntoView({ behavior: 'auto', block: 'start' });
              setTransitioning(false);
            });
          });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
          window.requestAnimationFrame(() => {
            window.requestAnimationFrame(() => {
              setTransitioning(false);
            });
          });
        }
      }, 150);
    },
    [route],
  );

  return (
    <div
      ref={pageRef}
      className={`nova-page${!homeRevealed ? ' nova-is-loading' : ''}${
        route === '/' && skipHomeIntro ? ' nova-skip-intro' : ''
      }${route !== '/' ? ' nova-route--subpage' : ''}`}
    >
      {introPhase === 'loading' && (
        <LoadingScreen onComplete={() => setIntroPhase('cockpit')} />
      )}

      {introPhase !== 'ready' && (
        <CockpitWarp
          loadingActive={introPhase === 'loading'}
          onRevealHome={() => setHomeRevealed(true)}
          onComplete={() => setIntroPhase('ready')}
        />
      )}

      {homeRevealed && (
        <>
          <div className="nova-scroll-sentinel" aria-hidden="true" />
          {route === '/' && <SparkleField />}
          <Navbar route={route} onNavigate={navigate} />

          <div className={`nova-route-shell${transitioning ? ' is-transitioning' : ''}`}>
            {route === '/' ? (
              <main className="nova-main">
                <HeroSection />
                <ExploreSection onNavigate={navigate} />
                <RepNovaSection />
                <FaqSection />
                <NovaMarquee />
              </main>
            ) : route === '/about' ? (
              <main className="nova-main">
                <AboutPage onNavigate={navigate} />
              </main>
            ) : route === '/arena' ? (
              <main className="nova-main">
                <ArenaPage onNavigate={navigate} />
              </main>
            ) : route === '/bracket' ? (
              <main className="nova-main">
                <BracketPage onNavigate={navigate} />
              </main>
            ) : route === '/wheel' ? (
              <main className="nova-main">
                <WheelPage onNavigate={navigate} />
              </main>
            ) : route === '/contest' ? (
              <main className="nova-main">
                <ContestPage onNavigate={navigate} />
              </main>
            ) : route === '/list' ? (
              <main className="nova-main">
                <ListPage onNavigate={navigate} />
              </main>
            ) : route === '/forms' ? (
              <main className="nova-main">
                <FormsPage onNavigate={navigate} />
              </main>
            ) : route === '/events' ? (
              <main className="nova-main">
                <EventsPage onNavigate={navigate} />
              </main>
            ) : route === '/rules' ? (
              <main className="nova-main">
                <RulesPage onNavigate={navigate} />
              </main>
            ) : (
              <main className="nova-main">
                <LeaderboardPage onNavigate={navigate} />
              </main>
            )}

            <FooterSection key={route} onNavigate={navigate} />
          </div>
        </>
      )}
    </div>
  );
}

export default App;
