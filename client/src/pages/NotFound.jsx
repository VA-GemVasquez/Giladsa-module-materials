import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div style={{ padding: '64px 0' }}>
      <h1
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: 32,
          fontWeight: 600,
          color: 'var(--ink)',
          margin: '0 0 12px',
        }}
      >
        Page not found
      </h1>
      <p style={{ fontSize: 15, color: 'var(--ink-muted)', margin: '0 0 24px' }}>
        That URL doesn't exist in this application.
      </p>
      <Link to="/lessons" style={{ color: 'var(--primary)', textDecoration: 'underline', fontSize: 15 }}>
        Go to lessons
      </Link>
    </div>
  );
}
