import { useSync } from '../context/SyncContext.jsx';

export default function SyncPill() {
  const { online, pending, syncing, flush } = useSync();

  let label = '✅ All saved';
  let bg = '#E6F7F2';
  let color = '#0E7C6B';

  if (!online) {
    label = pending > 0 ? `📴 Offline · ${pending} waiting` : '📴 Offline';
    bg = '#FFF3CD';
    color = '#856404';
  } else if (syncing) {
    label = '🔄 Sending…';
    bg = '#E8F4FD';
    color = '#0C5460';
  } else if (pending > 0) {
    label = `⏳ ${pending} waiting to send`;
    bg = '#FFF3CD';
    color = '#856404';
  }

  return (
    <button
      type="button"
      onClick={() => void flush()}
      title="Tap to sync now"
      style={{
        background: bg,
        color,
        border: `2px solid ${color}`,
        borderRadius: '999px',
        padding: '6px 14px',
        fontWeight: 700,
        fontSize: '0.95rem',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </button>
  );
}