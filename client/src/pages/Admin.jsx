// WP5 — Security & role-based access (Seah Xin Yi, branch wp5-security).
// Admin overview page showing accounts and table counts.
import { useEffect, useState } from 'react';
import { AdultHeader } from '../components/AdultHeader.jsx';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function Admin() {
  const [data, setData] = useState({ accounts: [], counts: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    fetch(`${API_BASE}/api/admin/overview`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(body?.error?.message || `Failed to load overview (${res.status})`);
        }
        return body;
      })
      .then((body) => setData(body))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="page page--adult">
      <AdultHeader />
      <div className="container">
        <h1 className="page-title">Admin Overview</h1>
        <p className="page-sub">User accounts and database record counts.</p>

        {loading && <p>Loading overview...</p>}
        {error && <div className="card" style={{ color: '#b91c1c' }}>{error}</div>}

        {!loading && !error && (
          <>
            <section className="card" style={{ marginBottom: '1.25rem' }}>
              <h2 style={{ marginTop: 0 }}>Table counts</h2>
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                {Object.entries(data.counts || {}).map(([table, count]) => (
                  <div key={table}>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280', textTransform: 'capitalize' }}>
                      {table}
                    </div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{count}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <h2 style={{ marginTop: 0 }}>Accounts</h2>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb' }}>
                      <th style={{ padding: '0.5rem' }}>ID</th>
                      <th style={{ padding: '0.5rem' }}>Username</th>
                      <th style={{ padding: '0.5rem' }}>Display name</th>
                      <th style={{ padding: '0.5rem' }}>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.accounts || []).map((acc) => (
                      <tr key={acc.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                        <td style={{ padding: '0.5rem' }}>{acc.id}</td>
                        <td style={{ padding: '0.5rem' }}>{acc.username}</td>
                        <td style={{ padding: '0.5rem' }}>{acc.displayName}</td>
                        <td style={{ padding: '0.5rem' }}>{acc.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}