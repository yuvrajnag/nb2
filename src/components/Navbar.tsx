import { useEffect, useRef, useState } from 'react';
import { NovaLogo } from './NovaLogo';

const NAV_LINKS = [
  { label: 'Home', path: '/', hash: undefined },
  { label: 'About Us', path: '/about', hash: undefined },
  { label: 'Arena', path: '/arena', hash: undefined },
  { label: 'ZENO', path: '/', hash: '#zeno' },
];

interface NavbarProps {
  route?: string;
  onNavigate?: (path: string, hash?: string) => void;
}

const SPIN_SPEED_DEG_PER_SEC = 150;

export function Navbar({ route = '/', onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const avatarImgRef = useRef<HTMLImageElement>(null);

  // Spin state refs for zero-rerender 60fps continuous spin & smooth forward coast to 0deg
  const spinAngleRef = useRef(0);
  const spinRafRef = useRef(0);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

  useEffect(() => {
    const img = avatarImgRef.current;
    if (!img) return;

    if (spinRafRef.current) {
      window.cancelAnimationFrame(spinRafRef.current);
      spinRafRef.current = 0;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      spinAngleRef.current = 0;
      img.style.transform = '';
      return;
    }

    if (menuOpen) {
      let lastMs = 0;
      const tickOpen = (ms: number) => {
        if (lastMs > 0) {
          const dt = Math.min(0.05, Math.max(0, (ms - lastMs) / 1000));
          spinAngleRef.current += dt * SPIN_SPEED_DEG_PER_SEC;
          img.style.transform = `rotate(${spinAngleRef.current.toFixed(2)}deg)`;
        }
        lastMs = ms;
        spinRafRef.current = window.requestAnimationFrame(tickOpen);
      };
      spinRafRef.current = window.requestAnimationFrame(tickOpen);
    } else {
      const mod = ((spinAngleRef.current % 360) + 360) % 360;
      if (mod < 0.5) {
        spinAngleRef.current = 0;
        img.style.transform = '';
        return;
      }

      // Keep rotating forward clockwise from current angle until landing cleanly at upright 0deg
      const remaining = 360 - mod;
      const startAngle = spinAngleRef.current;
      // Smooth quadratic deceleration matching initial velocity v0 = SPIN_SPEED_DEG_PER_SEC
      const durationSec = Math.max(0.28, (2 * remaining) / SPIN_SPEED_DEG_PER_SEC);
      let startMs = 0;

      const tickSettle = (ms: number) => {
        if (!startMs) startMs = ms;
        const t = Math.min(durationSec, (ms - startMs) / 1000);
        const progress = t / durationSec;
        // Ease-out quadratic: angle(t) = start + remaining * (2p - p^2)
        const nextAngle = startAngle + remaining * (2 * progress - progress * progress);
        spinAngleRef.current = nextAngle;

        if (progress < 1) {
          img.style.transform = `rotate(${nextAngle.toFixed(2)}deg)`;
          spinRafRef.current = window.requestAnimationFrame(tickSettle);
        } else {
          spinAngleRef.current = 0;
          img.style.transform = '';
          spinRafRef.current = 0;
        }
      };

      spinRafRef.current = window.requestAnimationFrame(tickSettle);
    }

    return () => {
      if (spinRafRef.current) {
        window.cancelAnimationFrame(spinRafRef.current);
        spinRafRef.current = 0;
      }
    };
  }, [menuOpen]);

  useEffect(() => {
    const sentinel = document.querySelector('.nova-scroll-sentinel');
    if (!sentinel) return;
    const io = new IntersectionObserver(
      (entries) => {
        setScrolled(!entries[0]?.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    const handleClickOutside = (event: Event) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handleClickOutside);
    };
  }, [menuOpen]);

  const handleBrandClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!onNavigate) return;
    event.preventDefault();
    setMenuOpen(false);
    onNavigate('/');
  };

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string,
  ) => {
    setMenuOpen(false);
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate(path, hash);
  };

  return (
    <header className="nova-header" ref={navRef}>
      <a
        href="/"
        onClick={handleBrandClick}
        className={`nova-brand-link${scrolled ? ' nova-brand-link--scrolled' : ''}`}
        aria-label="Nova Blaze Home"
      >
        <NovaLogo className="nova-header-logo" />
      </a>

      <div className="nova-menu-wrap">
        <button
          type="button"
          className="nova-glass-pill"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <svg
            className="nova-hamburger-icon"
            width="17"
            height="14"
            viewBox="0 0 18 14"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <rect x="0.5" y="1" width="17" height="2.2" rx="1.1" fill="#FFFFFF" />
            <rect x="0.5" y="5.9" width="17" height="2.2" rx="1.1" fill="#FFFFFF" />
            <rect x="0.5" y="10.8" width="11.5" height="2.2" rx="1.1" fill="#FFFFFF" />
          </svg>
          <span className="nova-avatar-ring">
            <img
              ref={avatarImgRef}
              src="/avatar-mascot.webp"
              alt="Nova mascot avatar"
              className="nova-avatar-img"
              width={31}
              height={31}
              decoding="async"
            />
          </span>
        </button>

        {menuOpen && (
          <nav className="nova-glass-dropdown" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.hash ? `${item.path}${item.hash}` : item.path}
                className="nova-glass-dropdown-link"
                onClick={(event) => handleNavClick(event, item.path, item.hash)}
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
