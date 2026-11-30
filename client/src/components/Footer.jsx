export default function Footer() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--hairline)',
        marginTop: 'auto',
        padding: '24px 0',
      }}
    >
      <div
        className="page-shell-container"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          color: 'var(--ink-muted)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <span>GILADSA · Partido State University IT Curriculum</span>
        <span>Edition 2026</span>
      </div>
    </footer>
  );
}
