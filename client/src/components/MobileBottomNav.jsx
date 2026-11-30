import { NavLink } from 'react-router-dom';
import { Home, BookOpen, Layers, PlusCircle } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Home', Icon: Home, end: true },
  { to: '/lessons', label: 'Lessons', Icon: BookOpen, end: true },
  { to: '/levels', label: 'Levels', Icon: Layers, end: false },
  { to: '/lessons/add', label: 'Create', Icon: PlusCircle, end: true },
];

export default function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 40,
        background: 'var(--paper-raised)',
        borderTop: '1px solid var(--hairline)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          height: 58,
        }}
      >
        {NAV_ITEMS.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            style={({ isActive }) => ({
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 3,
              fontFamily: 'var(--font-sans)',
              fontSize: 11,
              fontWeight: isActive ? 600 : 500,
              color: isActive ? 'var(--primary)' : 'var(--ink-muted)',
              borderTop: `2px solid ${isActive ? 'var(--bright)' : 'transparent'}`,
              textDecoration: 'none',
            })}
          >
            <Icon size={20} strokeWidth={1.6} />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
