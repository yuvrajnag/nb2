import { useEffect, useRef, useState } from 'react';
import { NovaLogo } from './NovaLogo';

const NAV_LINKS = [
  { label: 'About Us', href: '#about' },
  { label: 'Arena', href: '#arena' },
  { label: 'ZENO', href: '#zeno' },
];

interface NavbarProps {
  route?: string;
  onNavigate?: (path: string, hash?: string) => void;
}

export function Navbar({ route = '/', onNavigate }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [route]);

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

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMenuOpen(false);
    if (!onNavigate) return;
    event.preventDefault();
    onNavigate('/', href);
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
                href={`/${item.href}`}
                className="nova-glass-dropdown-link"
                onClick={(event) => handleNavClick(event, item.href)}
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
