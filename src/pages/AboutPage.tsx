import { useEffect, useState } from 'react';
import { AboutTitle } from '../components/AboutTitle';
import { ABOUT_STAFF, type StaffMember, type StaffTier } from '../data/aboutData';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import './about.css';

interface AboutPageProps {
  onNavigate?: (path: string, hash?: string) => void;
}

const HERO_SUB_LINES = [
  'A leading Plato gaming community built on camaraderie,',
  'competitive tournaments, and unforgettable moments',
  'that reach far beyond the chat.',
];

function AnimatedAboutHeadingChars({
  text,
  baseDelay = 0.2,
  step = 0.036,
}: {
  text: string;
  baseDelay?: number;
  step?: number;
}) {
  return (
    <>
      {text.split('').map((char, idx) =>
        char === ' ' ? (
          <span key={`sp-${idx}`} className="nova-about-char-space" aria-hidden="true">
            &nbsp;
          </span>
        ) : (
          <span key={`${char}-${idx}`} className="nova-about-char-mask" aria-hidden="true">
            <span
              className="nova-about-char"
              style={{ transitionDelay: `${(baseDelay + idx * step).toFixed(3)}s` }}
            >
              {char}
            </span>
          </span>
        ),
      )}
    </>
  );
}

function AnimatedStatNumber({
  target,
  suffix = '',
  active,
  delayMs = 0,
  durationMs = 3200,
}: {
  target: number;
  suffix?: string;
  active: boolean;
  delayMs?: number;
  durationMs?: number;
}) {
  const [value, setValue] = useState(0);
  const finalFormatted = `${target.toLocaleString('en-US')}${suffix}`;

  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setValue(target);
      return;
    }

    let rafId = 0;
    const startTimer = window.setTimeout(() => {
      const startMs = performance.now();
      const tick = (now: number) => {
        const elapsed = now - startMs;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = progress >= 1 ? target : Math.round(target * eased);
        setValue(current);
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, target, delayMs, durationMs]);

  return (
    <span className="nova-about-stat-num" aria-label={finalFormatted}>
      <span className="nova-about-stat-num-ghost" aria-hidden="true">
        {finalFormatted}
      </span>
      <span className="nova-about-stat-num-live" aria-hidden="true">
        {value.toLocaleString('en-US')}
        {suffix}
      </span>
    </span>
  );
}

function StaffBadgeStatIcon() {
  return (
    <svg
      className="nova-about-stat-svg nova-about-stat-svg--staff"
      viewBox="0 0 32 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M16 2.4L27.2 6.8V15.4C27.2 22.8 22.4 28.8 16 31.6C9.6 28.8 4.8 22.8 4.8 15.4V6.8L16 2.4Z"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M16 10.2L17.9 14.1L22.2 14.7L19.1 17.7L19.8 22L16 19.9L12.2 22L12.9 17.7L9.8 14.7L14.1 14.1L16 10.2Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function MembersStatIcon() {
  return (
    <svg
      className="nova-about-stat-svg nova-about-stat-svg--members"
      viewBox="0 0 42 30"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="9.2" cy="11.2" r="4.2" fill="#FFFFFF" />
      <path
        d="M1.8 25.4C1.8 20.9 5.1 17.6 9.3 17.6C11.1 17.6 12.7 18.2 14 19.2C12.2 21.1 11.2 23.4 11 26.2H2.7C2.2 26.2 1.8 25.8 1.8 25.4Z"
        fill="#FFFFFF"
      />
      <circle cx="32.8" cy="11.2" r="4.2" fill="#FFFFFF" />
      <path
        d="M40.2 25.4C40.2 20.9 36.9 17.6 32.7 17.6C30.9 17.6 29.3 18.2 28 19.2C29.8 21.1 30.8 23.4 31 26.2H39.3C39.8 26.2 40.2 25.8 40.2 25.4Z"
        fill="#FFFFFF"
      />
      <circle cx="21" cy="8.8" r="5.3" fill="#FFFFFF" />
      <path
        d="M12.2 27C12.2 21.4 16.1 17.2 21 17.2C25.9 17.2 29.8 21.4 29.8 27C29.8 27.7 29.2 28.2 28.5 28.2H13.5C12.8 28.2 12.2 27.7 12.2 27Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function StaffRoleIcon({ tier }: { tier: StaffTier }) {
  switch (tier) {
    case 'founder':
      return (
        <span className="nova-staff-icon" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M4.2 19.8L6 9.6L11 14L14 7.5L17 14L22 9.6L23.8 19.8H4.2Z"
              stroke="#E59A00"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M5.5 23.2H22.5" stroke="#E59A00" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </span>
      );
    case 'owner':
      return (
        <span className="nova-staff-icon" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M14 4.2L17 10.4L23.8 11.4L18.9 16.2L20.1 23L14 19.7L7.9 23L9.1 16.2L4.2 11.4L11 10.4L14 4.2Z"
              stroke="#7C3AED"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    case 'admin':
      return (
        <span className="nova-staff-icon" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M14 4.2L22.5 7.6V14.2C22.5 19.4 18.9 23.6 14 25.4C9.1 23.6 5.5 19.4 5.5 14.2V7.6L14 4.2Z"
              stroke="#2563EB"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M10.4 14.2L12.8 16.6L17.8 11.6"
              stroke="#2563EB"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    case 'moderator':
      return (
        <span className="nova-staff-icon" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M15.4 4.2L6.8 15.2H13.6L12.4 23.8L21.2 12.8H14.4L15.4 4.2Z"
              stroke="#059669"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    case 'volunteer':
      return (
        <span className="nova-staff-icon" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M14 22.8C14 22.8 5.2 17.4 5.2 11.2C5.2 8.2 7.5 6 10.3 6C12 6 13.4 6.9 14 8.2C14.6 6.9 16 6 17.7 6C20.5 6 22.8 8.2 22.8 11.2C22.8 17.4 14 22.8 14 22.8Z"
              stroke="#EC4899"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
    case 'tech':
      return (
        <span className="nova-staff-icon" aria-hidden="true">
          <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M10.5 8.5L4.5 14L10.5 19.5"
              stroke="#F20000"
              strokeWidth="3.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M17.5 8.5L23.5 14L17.5 19.5"
              stroke="#F20000"
              strokeWidth="3.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      );
  }
}

function StaffCard({ member, index }: { member: StaffMember; index: number }) {
  const { ref, isVisible } = useRevealOnScroll<HTMLElement>({
    threshold: 0.12,
    rootMargin: '0px 0px -4% 0px',
    delayMs: (index % 2) * 85,
  });

  return (
    <article
      ref={ref}
      className={`nova-staff-card${isVisible ? ' nova-staff-card--visible' : ''}`}
    >
      <div className="nova-staff-photo-wrap">
        <img
          src={member.image}
          alt={member.name}
          className="nova-staff-photo"
          width={440}
          height={440}
          loading={index < 4 ? 'eager' : 'lazy'}
          decoding="async"
        />
      </div>

      <div className="nova-staff-footer">
        <div className="nova-staff-meta">
          <h3 className="nova-staff-name">{member.name}</h3>
          <span className="nova-staff-role">{member.role}</span>
        </div>
        <StaffRoleIcon tier={member.tier} />
      </div>
    </article>
  );
}

export default function AboutPage(_props: AboutPageProps) {
  const numbersReveal = useRevealOnScroll<HTMLElement>({
    threshold: 0.24,
    rootMargin: '0px 0px -6% 0px',
  });

  const staffHeadReveal = useRevealOnScroll<HTMLDivElement>({
    threshold: 0.28,
    rootMargin: '0px 0px -8% 0px',
  });

  return (
    <div className="nova-about-page">
      {/* 1. HERO — CENTERED ABOUT US WORDMARK + LINE-BY-LINE SUBTEXT */}
      <section className="nova-about-hero" aria-label="About Nova Blaze">
        <div className="nova-about-container">
          <div className="nova-about-title-wrap">
            <h1 className="nova-sr-only">ABOUT US</h1>
            <AboutTitle className="nova-about-title-svg" />
          </div>

          <p className="nova-about-hero-sub">
            {HERO_SUB_LINES.map((line, idx) => (
              <span
                key={line}
                className="nova-about-hero-subline"
                style={{ animationDelay: `${(0.76 + idx * 0.14).toFixed(2)}s` }}
              >
                {line}
              </span>
            ))}
          </p>
        </div>
      </section>

      {/* 2. NOVA BLAZE IN NUMBERS — 2 GLASS CARDS (20 STAFF & 825+ MEMBERS) */}
      <section
        ref={numbersReveal.ref}
        className={`nova-about-numbers${numbersReveal.isVisible ? ' is-shown' : ''}`}
        aria-label="Nova Blaze in Numbers"
      >
        <div className="nova-about-container">
          <h2 className="nova-about-numbers-heading" aria-label="NOVA BLAZE IN NUMBERS">
            <AnimatedAboutHeadingChars text="NOVA BLAZE IN NUMBERS" baseDelay={0.05} step={0.028} />
          </h2>

          <div className="nova-about-stats-row">
            <div className="nova-about-stat-card" style={{ transitionDelay: '0.28s' }}>
              <div className="nova-about-stat-inline">
                <StaffBadgeStatIcon />
                <AnimatedStatNumber
                  target={20}
                  active={numbersReveal.isVisible}
                  delayMs={420}
                  durationMs={3000}
                />
              </div>
              <span className="nova-about-stat-label">STAFF</span>
            </div>

            <div className="nova-about-stat-card" style={{ transitionDelay: '0.42s' }}>
              <div className="nova-about-stat-inline">
                <MembersStatIcon />
                <AnimatedStatNumber
                  target={825}
                  suffix="+"
                  active={numbersReveal.isVisible}
                  delayMs={540}
                  durationMs={3400}
                />
              </div>
              <span className="nova-about-stat-label">MEMBERS</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MEET THE STAFF — 20 STAFF CARDS */}
      <section id="staff" className="nova-about-staff" aria-label="Meet the Staff">
        <div className="nova-about-container">
          <div
            ref={staffHeadReveal.ref}
            className={`nova-about-staff-head-wrap${staffHeadReveal.isVisible ? ' is-shown' : ''}`}
          >
            <div className="nova-about-staff-head">
              <h2 className="nova-about-staff-heading" aria-label="MEET THE STAFF">
                <AnimatedAboutHeadingChars text="MEET THE STAFF" baseDelay={0.28} step={0.036} />
              </h2>
              <span className="nova-about-staff-line" aria-hidden="true" />
            </div>
          </div>

          <div className="nova-staff-grid">
            {ABOUT_STAFF.map((member, index) => (
              <StaffCard key={member.id} member={member} index={index} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
