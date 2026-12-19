import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdultHeader from '../components/AdultHeader.jsx';
import { api } from '../api/client.js';
import { accuracyText, formatDateTime } from '../lib/format.js';

// Teacher dashboard. Every row comes from GET /api/teacher/overview, which uses the same
// getChildSummary() query as the printable report — so the two screens can never disagree.
export default function Teacher() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/teacher/overview');
      setData(res);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load the dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="adult-shell">
      <AdultHeader active="teacher" />
      <main className="page page--adult">
        <div className="page-head">
          <div>
            <h1 className="page-title">Teacher dashboard</h1>
            <p className="page-sub">Every attempt that reached the server, per child. Open a child for the printable report.</p>
          </div>
          <button type="button" className="btn btn--ghost btn--small no-print" onClick={load}>
            Refresh
          </button>
        </div>

        {error && (
          <p className="notice notice--warn" role="alert">
            {error}
          </p>
        )}
        {loading && !data && <p className="notice">Loading dashboard…</p>}

        {data && (
          <>
            <section className="stat-grid" aria-label="Totals">
              <div className="stat-card stat-card--teal">
                <span className="stat-card__label">Children</span>
                <span className="stat-card__value">{data.totals.children}</span>
              </div>
              <div className="stat-card stat-card--sun">
                <span className="stat-card__label">Attempts recorded</span>
                <span className="stat-card__value">{data.totals.attempts}</span>
              </div>
              <div className="stat-card stat-card--coral">
                <span className="stat-card__label">Stars awarded</span>
                <span className="stat-card__value">{data.totals.stars}</span>
              </div>
              <div className="stat-card stat-card--sky">
                <span className="stat-card__label">Attempts today</span>
                <span className="stat-card__value">{data.totals.attemptsToday}</span>
              </div>
            </section>

            <section className="card table-card" aria-labelledby="children-title">
              <h2 id="children-title" className="section-title">
                Children
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Child</th>
                      <th scope="col" className="num">Stars</th>
                      <th scope="col" className="num">Attempts</th>
                      <th scope="col" className="num">Accuracy</th>
                      <th scope="col" className="num">Cards practised</th>
                      <th scope="col">Last active</th>
                      <th scope="col">
                        <span className="sr-only">Report</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.children.map((c) => (
                      <tr key={c.id}>
                        <th scope="row">
                          <span className="child-cell">
                            <span className="child-cell__avatar" aria-hidden="true">
                              {c.avatar}
                            </span>
                            <span>{c.displayName}</span>
                          </span>
                        </th>
                        <td className="num">{c.stars}</td>
                        <td className="num">{c.attempts}</td>
                        <td className="num">{accuracyText(c.stars, c.attempts)}</td>
                        <td className="num">{c.cardsPractised}</td>
                        <td>{formatDateTime(c.lastActive)}</td>
                        <td className="cell-action">
                          <Link className="btn btn--teal btn--small" to={`/teacher/children/${c.id}`}>
                            Open report
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="table-note">
                Dashboard rows and the printed report are built from the same server query, so the totals always match.
              </p>
            </section>

            <p className="page-foot">Data as of {formatDateTime(data.generatedAt)}</p>
          </>
        )}
      </main>
    </div>
  );
}
