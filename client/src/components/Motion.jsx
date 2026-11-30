import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * LogoPreloader — traces the GILADSA geometric emblem outline stroke,
 * fills it in, fades in the wordmark, then fades out to reveal the app.
 */
export function LogoPreloader() {
  const [visible, setVisible] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const fadeTimer = setTimeout(() => setFadingOut(true), 1450);
    const hideTimer = setTimeout(() => setVisible(false), 1750);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'var(--paper)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        opacity: fadingOut ? 0 : 1,
        transition: 'opacity 300ms ease',
        pointerEvents: fadingOut ? 'none' : 'auto',
      }}
    >
      {/* Geometric Piko / Atlas emblem */}
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer crest: traces stroke then fills in */}
        <path
          d="M28 6 L28 12 M14 14 H42 A4 4 0 0 1 46 18 V42 A4 4 0 0 1 42 46 H14 A4 4 0 0 1 10 42 V18 A4 4 0 0 1 14 14 Z"
          pathLength="280"
          className="preloader-stroke preloader-fill"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="var(--primary)"
        />
        {/* Inner eyes/nodes revealed once filled */}
        <rect
          x="19"
          y="25"
          width="5"
          height="6"
          rx="1"
          fill="var(--paper)"
          className="preloader-fill"
        />
        <rect
          x="32"
          y="25"
          width="5"
          height="6"
          rx="1"
          fill="var(--paper)"
          className="preloader-fill"
        />
        {/* Antenna pip */}
        <circle
          cx="28"
          cy="5"
          r="2.5"
          fill="var(--bright)"
          className="preloader-fill"
        />
      </svg>

      {/* Wordmark fades in after fill */}
      <span
        className="preloader-wordmark"
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 22,
          fontWeight: 700,
          color: 'var(--ink)',
          letterSpacing: '0.02em',
        }}
      >
        GILADSA
      </span>
    </div>
  );
}

/**
 * RevealBlock — fades content up from 24px with a slight scale
 * as it enters the viewport, firing once at 30% visible.
 *
 * Props:
 *   delay  {number}  Optional stagger delay in milliseconds (applied as transition-delay).
 *   as     {string}  Optional HTML tag to render (default: 'div').
 */
export function RevealBlock({ children, style, className = '', delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null);
  const [revealed, setRevealed] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (revealed) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed]);

  return (
    <Tag
      ref={ref}
      className={`reveal-block ${revealed ? 'reveal-visible' : ''} ${className}`.trim()}
      style={{ transitionDelay: delay ? `${delay}ms` : undefined, ...style }}
    >
      {children}
    </Tag>
  );
}

/**
 * PageTransition — fade-through route transition:
 * old page fades out & shrinks to 0.97 in 150ms,
 * then new page scales in from 1.04 over 300ms.
 */
export function PageTransition({ children }) {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [stage, setStage] = useState('enter');

  useEffect(() => {
    if (location.pathname === displayLocation.pathname) {
      // Same path (e.g., query param change): update immediately without full page exit
      setDisplayLocation(location);
      return;
    }

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayLocation(location);
      setStage('enter');
      return;
    }

    setStage('exit');
    const timer = setTimeout(() => {
      setDisplayLocation(location);
      setStage('enter');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }, 150);

    return () => clearTimeout(timer);
  }, [location, displayLocation.pathname]);

  return (
    <div
      key={displayLocation.pathname}
      className={stage === 'exit' ? 'page-exit' : 'page-enter'}
    >
      {typeof children === 'function' ? children(displayLocation) : children}
    </div>
  );
}
