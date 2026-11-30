import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const navLinkStyle = (isActive) => ({
  fontFamily: 'var(--font-sans)',
  fontSize: 15,
  color: isActive ? 'var(--primary)' : 'var(--ink-muted)',
  fontWeight: isActive ? 600 : 400,
  textDecoration: isActive ? 'underline' : 'none',
  textUnderlineOffset: 4,
});

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header style={{ background: 'var(--paper-raised)', borderBottom: '1px solid var(--hairline)', position: 'sticky', top: 0, zIndex: 10 }}>
      <div className="page-shell-container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 60 }}>
          {/* Brand */}
          <Link to="/" style={{ fontFamily: 'var(--font-serif)', fontSize: 20, fontWeight: 700, color: 'var(--ink)', letterSpacing: '-0.01em' }}>
            GILADSA
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex" style={{ gap: 32, alignItems: 'center' }} aria-label="Primary navigation">
            <NavLink to="/" end style={({ isActive }) => navLinkStyle(isActive)}>Home</NavLink>
            <NavLink to="/lessons" end style={({ isActive }) => navLinkStyle(isActive)}>Lessons</NavLink>
            <NavLink to="/levels" style={({ isActive }) => navLinkStyle(isActive)}>Levels</NavLink>
          </nav>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen(p => !p)}
            className="md:hidden"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink)', padding: 4 }}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
          </button>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '20px 0', borderTop: '1px solid var(--hairline)' }} aria-label="Mobile navigation">
            {[
              { to: '/', label: 'Home', end: true },
              { to: '/lessons', label: 'Lessons', end: true },
              { to: '/levels', label: 'Levels' },
            ].map(({ to, label, end }) => (
              <NavLink key={to} to={to} end={end} style={({ isActive }) => navLinkStyle(isActive)} onClick={() => setMobileOpen(false)}>
                {label}
              </NavLink>
            ))}
            <Link to="/lessons/add" className="btn-primary" style={{ alignSelf: 'flex-start' }} onClick={() => setMobileOpen(false)}>
              + Create Lesson
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
