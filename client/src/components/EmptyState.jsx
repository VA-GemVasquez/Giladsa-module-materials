import { Link } from 'react-router-dom';

// No mascot, no icons. One plain sentence + one link.
export function PikoPixelBot() { return null; } // kept for import compat

export default function EmptyState({ title, description, actionLabel, actionTo, onReset }) {
  return (
    <p style={{ color: 'var(--ink-muted)', fontSize: 15, padding: '32px 0' }}>
      {description || title}{' '}
      {actionTo && actionLabel && (
        <Link to={actionTo} style={{ color: 'var(--primary)', textDecoration: 'underline' }}>
          {actionLabel}
        </Link>
      )}
      {onReset && !actionTo && (
        <button
          type="button"
          onClick={onReset}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--primary)',
            textDecoration: 'underline',
            cursor: 'pointer',
            fontSize: 15,
            padding: 0,
            fontFamily: 'var(--font-sans)',
          }}
        >
          Clear filters
        </button>
      )}
    </p>
  );
}
