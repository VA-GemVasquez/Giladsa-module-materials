// Shimmering card skeleton matching the syllabus card & list structures.
// Light strip sweeps every 1.4s via .skeleton-bone::after in index.css.

export default function Loading({ message = 'Loading...', rows = 4, variant = 'list' }) {
  if (variant === 'grid') {
    return (
      <ul role="list" className="card-grid" aria-busy="true" aria-label={message}>
        {Array.from({ length: rows }).map((_, i) => (
          <li key={i}>
            <div className="syllabus-card">
              <div className="skeleton-bone" style={{ height: 140, borderRadius: 0 }} />
              <div className="syllabus-card-body">
                <div className="skeleton-bone" style={{ width: '48%', height: 12, marginBottom: 10 }} />
                <div className="skeleton-bone" style={{ width: '82%', height: 20, marginBottom: 8 }} />
                <div className="skeleton-bone" style={{ width: '92%', height: 14, marginBottom: 6 }} />
                <div className="skeleton-bone" style={{ width: '68%', height: 14 }} />
                <div className="syllabus-card-meta">
                  <div className="skeleton-bone" style={{ width: 64, height: 14 }} />
                  <div className="skeleton-bone" style={{ width: 56, height: 14 }} />
                </div>
              </div>
              <div className="syllabus-card-footer">
                <div className="skeleton-bone" style={{ width: 90, height: 14 }} />
                <div className="skeleton-bone" style={{ width: 72, height: 14 }} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (variant === 'detail') {
    return (
      <div aria-busy="true" aria-label={message}>
        <div className="skeleton-bone" style={{ width: 140, height: 14, marginBottom: 24 }} />
        <div style={{ paddingBottom: 24, marginBottom: 24, borderBottom: '1px solid var(--hairline)' }}>
          <div className="skeleton-bone" style={{ width: '55%', height: 32, marginBottom: 12 }} />
          <div className="skeleton-bone" style={{ width: '35%', height: 14, marginBottom: 16 }} />
          <div className="skeleton-bone" style={{ width: '80%', height: 16 }} />
        </div>
        <div className="card" style={{ padding: 24 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              style={{
                padding: '16px 0',
                borderBottom: i === 2 ? 'none' : '1px solid var(--hairline)',
              }}
            >
              <div className="skeleton-bone" style={{ width: '40%', height: 18, marginBottom: 10 }} />
              <div className="skeleton-bone" style={{ width: '92%', height: 14, marginBottom: 6 }} />
              <div className="skeleton-bone" style={{ width: '74%', height: 14 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ overflow: 'hidden' }} aria-busy="true" aria-label={message}>
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'grid',
            gridTemplateColumns: '64px 1fr auto',
            gap: '0 20px',
            alignItems: 'center',
            padding: '18px 24px',
            borderBottom: i === rows - 1 ? 'none' : '1px solid var(--hairline)',
          }}
        >
          <div className="skeleton-bone" style={{ width: 38, height: 26, justifySelf: 'end' }} />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <div className="skeleton-bone" style={{ width: i % 2 === 0 ? '42%' : '54%', height: 18 }} />
              <div className="skeleton-bone" style={{ width: 68, height: 18, borderRadius: 20 }} />
            </div>
            <div className="skeleton-bone" style={{ width: i % 2 === 0 ? '72%' : '60%', height: 14 }} />
          </div>
          <div className="skeleton-bone" style={{ width: 84, height: 14 }} />
        </div>
      ))}
    </div>
  );
}
