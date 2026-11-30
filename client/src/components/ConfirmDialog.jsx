// Confirm dialog — no colored buttons. Delete uses same ink color.
export default function ConfirmDialog({
  isOpen,
  title = 'Confirm deletion',
  itemName,
  description,
  confirmLabel = 'Delete',
  isProcessing = false,
  onConfirm,
  onCancel,
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'rgba(23,32,51,0.45)',
      }}
    >
      <div
        style={{
          background: 'var(--paper-raised)',
          border: '1px solid var(--hairline)',
          borderRadius: 2,
          maxWidth: 440,
          width: '100%',
          padding: 32,
        }}
      >
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 18,
            fontWeight: 600,
            color: 'var(--ink)',
            margin: '0 0 12px',
          }}
        >
          {title}
        </h3>
        <p style={{ fontSize: 15, color: 'var(--ink)', margin: '0 0 24px', lineHeight: 1.6 }}>
          {description || (
            <>
              Delete <strong>{itemName}</strong>? This removes the lesson, its objectives, and all sections permanently.
            </>
          )}
        </p>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
          <button
            type="button"
            disabled={isProcessing}
            onClick={onConfirm}
            style={{
              background: 'var(--ink)',
              border: 'none',
              borderRadius: 2,
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              color: '#FFFFFF',
              fontSize: 15,
              fontFamily: 'var(--font-sans)',
              fontWeight: 600,
              padding: '8px 16px',
              opacity: isProcessing ? 0.5 : 1,
            }}
          >
            {isProcessing ? 'Deleting...' : confirmLabel}
          </button>
          <button
            type="button"
            disabled={isProcessing}
            onClick={onCancel}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--ink-muted)',
              fontSize: 15,
              fontFamily: 'var(--font-sans)',
              padding: 0,
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
