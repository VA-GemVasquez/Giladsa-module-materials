import { X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const isSuccess = toast.type === 'success';

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-6 right-6 z-50"
      style={{
        maxWidth: 360,
        background: 'var(--paper-raised)',
        border: `1px solid ${isSuccess ? 'var(--hairline)' : 'var(--ink)'}`,
        borderLeft: `3px solid ${isSuccess ? 'var(--bright)' : 'var(--ink)'}`,
        borderRadius: 2,
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        fontFamily: 'var(--font-sans)',
        fontSize: 13,
        color: 'var(--ink)',
      }}
    >
      <span style={{ flex: 1 }}>{toast.message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss"
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          color: 'var(--ink-muted)',
          padding: 0,
          lineHeight: 1,
        }}
      >
        <X size={14} strokeWidth={1.5} />
      </button>
    </div>
  );
}
