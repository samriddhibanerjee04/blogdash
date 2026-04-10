import toast from "react-hot-toast";

export const notify = {
  success: (message) => toast.success(message, { duration: 3000 }),
  error: (message) => toast.error(message, { duration: 4000 }),
  info: (message) => toast(message, { icon: '💡', duration: 3000 }),
  
  // NEW: Interactive Confirmation Toast
  confirm: (message, onConfirm) => {
    toast(
      (t) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: '280px' }}>
          <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-main)' }}>
            {message}
          </span>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button
              onClick={() => toast.dismiss(t.id)}
              style={{
                padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--border-color)',
                background: 'transparent', color: 'var(--text-main)', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', transition: '0.2s'
              }}
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onConfirm();
                toast.dismiss(t.id);
              }}
              style={{
                padding: '8px 16px', borderRadius: '8px', border: 'none',
                background: '#ef4444', color: 'white', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem', transition: '0.2s', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)'
              }}
            >
              Okay
            </button>
          </div>
        </div>
      ),
      {
        duration: Infinity, // Keeps the toast open until a button is clicked
        id: 'confirm-toast', // Prevents spam-clicking from opening multiple toasts
      }
    );
  }
};