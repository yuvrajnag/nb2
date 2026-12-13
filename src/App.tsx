import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ExploreSection } from './components/ExploreSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { RepNovaSection } from './components/RepNovaSection';
import { SparkleField } from './components/SparkleField';

const loadRulesPage = () => import('./pages/RulesPage');
const loadLeaderboardPage = () => import('./pages/LeaderboardPage');

const RulesPage = lazy(loadRulesPage);
const LeaderboardPage = lazy(loadLeaderboardPage);

type RoutePath = '/' | '/rules' | '/leaderboard';

function resolveRoute(): RoutePath {
  if (typeof window === 'undefined') return '/';
  const cleanPath = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const cleanHash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (cleanPath === '/rules' || cleanHash === 'rules') return '/rules';
  if (cleanPath === '/leaderboard' || cleanHash === 'leaderboard') return '/leaderboard';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<RoutePath>(() => resolveRoute());
  const [transitioning, setTransitioning] = useState(false);
  const visitedHomeOnce = useRef(route === '/');
  const [skipHomeIntro, setSkipHomeIntro] = useState(false);
  const navTimerRef = useRef<number | undefined>(undefined);

  // Warm lazy subpage chunks during idle time so route transitions never flash blank
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRulesPage();
      void loadLeaderboardPage();
    }, 2800);
    return () => window.clearTimeout(timer);
  }, []);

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
    if (route === '/rules') {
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
        nextPath === '/rules'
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
            window.setTimeout(() => {
              document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              setTransitioning(false);
            }, 40);
          });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
          window.requestAnimationFrame(() => {
            setTransitioning(false);
          });
        }
      }, 150);
    },
    [route],
  );

  return (
    <div className={`nova-page${route === '/' && skipHomeIntro ? ' nova-skip-intro' : ''}`}>
      <div className="nova-scroll-sentinel" aria-hidden="true" />
      {route === '/' && <SparkleField />}
      <Navbar route={route} onNavigate={navigate} />

      <div className={`nova-route-shell${transitioning ? ' is-transitioning' : ''}`}>
        {route === '/' ? (
          <main className={`nova-main${skipHomeIntro ? ' nova-home-return' : ''}`}>
            <HeroSection />
            <ExploreSection onNavigate={navigate} />
            <RepNovaSection />
            <FaqSection />
          </main>
        ) : (
          <main className="nova-main">
            <Suspense fallback={<div className="nova-subpage" />}>
              {route === '/rules' ? (
                <RulesPage onNavigate={navigate} />
              ) : (
                <LeaderboardPage onNavigate={navigate} />
              )}
            </Suspense>
          </main>
        )}

        <FooterSection onNavigate={navigate} />
      </div>
    </div>
  );
}

export default App;
