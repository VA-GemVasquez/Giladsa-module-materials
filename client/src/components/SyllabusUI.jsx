// Shared display components for the GILADSA syllabus UI.

// Hero-style page header used on the Home page.
// title, subtitle, stats, and optional action slots (primaryAction, secondaryAction).
export function PageHeader({ eyebrow, title, subtitle, stats, primaryAction, secondaryAction }) {
  return (
    <div style={{ marginBottom: 48 }}>
      {eyebrow && (
        <div style={{ marginBottom: 16 }}>
          <span className="badge" style={{ fontSize: 13, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            {eyebrow}
          </span>
        </div>
      )}
      <h1 style={{
        fontFamily: 'var(--font-serif)',
        fontSize: 48,
        fontWeight: 700,
        color: 'var(--ink)',
        margin: '0 0 12px',
        lineHeight: 1.15,
      }}>
        {title}
      </h1>
      {subtitle && (
        <p style={{ fontSize: 16, color: 'var(--ink-muted)', margin: stats ? '0 0 6px' : '0 0 24px', maxWidth: '52ch', lineHeight: 1.65 }}>
          {subtitle}
        </p>
      )}
      {stats && (
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-muted)', margin: '0 0 28px' }}>
          {stats}
        </p>
      )}
      {(primaryAction || secondaryAction) && (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}

// Interior page header: title + subtitle + an optional button on the right.
export function InlinePageHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 32 }}>
      <div>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 36, fontWeight: 700, color: 'var(--ink)', margin: '0 0 4px', lineHeight: 1.2 }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 15, color: 'var(--ink-muted)', margin: 0 }}>{subtitle}</p>
        )}
      </div>
      {action && <div style={{ flexShrink: 0, paddingTop: 4 }}>{action}</div>}
    </div>
  );
}

// Section heading with right-extending hairline.
export function SectionHeading({ children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
      <span style={{
        fontFamily: 'var(--font-serif)',
        fontStyle: 'italic',
        fontWeight: 400,
        fontSize: 15,
        color: 'var(--ink-muted)',
        whiteSpace: 'nowrap',
      }}>
        {children}
      </span>
      <div aria-hidden="true" style={{ flex: 1, height: 1, background: 'var(--hairline)' }} />
    </div>
  );
}

// Lesson density squares: one 6×6px cerulean square per lesson.
export function LessonSquares({ count }) {
  if (!count || count === 0) {
    return <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-faint)' }}>—</span>;
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--ink-muted)', marginRight: 4 }}>{count}</span>
      <span style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 2, verticalAlign: 'middle' }}>
        {Array.from({ length: Math.min(count, 12) }).map((_, i) => (
          <span key={i} aria-hidden="true" style={{ display: 'inline-block', width: 6, height: 6, background: 'var(--bright)', flexShrink: 0 }} />
        ))}
        {count > 12 && <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-muted)' }}>+{count - 12}</span>}
      </span>
    </span>
  );
}
