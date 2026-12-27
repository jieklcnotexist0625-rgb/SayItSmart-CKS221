// WP5 — Security & role-based access (Seah Xin Yi, branch wp5-security).
// Read-only parent summary page scoped to the signed-in parent's linked child(ren).
import { useEffect, useState } from 'react';
import AdultHeader from '../components/AdultHeader.jsx';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function Parent() {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem('sayit.session') || '{}');
    const token = session.token || null;

    fetch(`${API_BASE}/api/parent/summary`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error?.message || `Failed to load summary (${res.status})`);
        }
        return data;
      })
      .then((data) => setChildren(data.children || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page page--adult">
      <AdultHeader />
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <h1 className="page-title" style={{ margin: 0 }}>My Child</h1>
          <span
            style={{
              fontSize: '0.8rem',
              fontWeight: 600,
              padding: '0.25rem 0.65rem',
              borderRadius: '999px',
              background: '#e6f4f1',
              color: '#0f766e',
              border: '1px solid #99f6e4',
            }}
          >
            Read-only
          </span>
        </div>
        <p className="page-sub">Progress summary for children linked to your parent account.</p>

        {loading && <p>Loading summary...</p>}
        {error && <div className="card" style={{ color: '#b91c1c' }}>{error}</div>}

        {!loading && !error && children.length === 0 && (
          <div className="card">No children are linked to this account yet.</div>
        )}

        {children.map((child) => (
          <section key={child.id} className="card" style={{ marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span style={{ fontSize: '2rem' }}>{child.avatar || '🧒'}</span>
              <div>
                <h2 style={{ margin: 0 }}>{child.displayName}</h2>
                <p className="page-sub" style={{ margin: 0 }}>
                  Stars: <strong>{child.totals?.stars ?? 0}</strong> · Attempts:{' '}
                  <strong>{child.totals?.attempts ?? 0}</strong> · Cards practised:{' '}
                  <strong>{child.totals?.cardsPractised ?? 0}</strong>
                </p>
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb' }}>
                    <th style={{ padding: '0.5rem' }}>Pack</th>
                    <th style={{ padding: '0.5rem' }}>Stars</th>
                    <th style={{ padding: '0.5rem' }}>Attempts</th>
                    <th style={{ padding: '0.5rem' }}>Cards practised</th>
                  </tr>
                </thead>
                <tbody>
                  {(child.packs || []).map((pack) => (
                    <tr key={pack.packId} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={{ padding: '0.5rem' }}>{pack.title}</td>
                      <td style={{ padding: '0.5rem' }}>{pack.stars}</td>
                      <td style={{ padding: '0.5rem' }}>{pack.attempts}</td>
                      <td style={{ padding: '0.5rem' }}>{pack.cardsPractised}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}