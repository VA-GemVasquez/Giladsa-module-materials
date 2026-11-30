export default function Pagination({ page, totalPages, total, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 16,
        borderTop: '1px solid var(--hairline)',
        fontFamily: 'var(--font-mono)',
        fontSize: 13,
        color: 'var(--ink-muted)',
      }}
    >
      <span>
        Page {page} of {totalPages} ({total} lessons)
      </span>
      <div style={{ display: 'flex', gap: 16 }}>
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          style={{
            background: 'none',
            border: 'none',
            cursor: page <= 1 ? 'not-allowed' : 'pointer',
            color: page <= 1 ? 'var(--ink-faint)' : 'var(--primary)',
            fontFamily: 'var(--font-sans)',
            fontSize: 15,
            padding: 0,
            textDecoration: 'underline',
          }}
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          style={{
            background: 'none',
            border: 'none',
            cursor: page >= totalPages ? 'not-allowed' : 'pointer',
            color: page >= totalPages ? 'var(--ink-faint)' : 'var(--primary)',
            fontFamily: 'var(--font-sans)',
            fontSize: 15,
            padding: 0,
            textDecoration: 'underline',
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
