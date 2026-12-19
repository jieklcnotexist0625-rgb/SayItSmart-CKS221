import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AdultHeader from '../components/AdultHeader.jsx';
import { api } from '../api/client.js';
import { accuracyText, formatDateTime, formatDay } from '../lib/format.js';

// Printable progress report for one child. The numbers come from the same getChildSummary()
// query the dashboard uses, so "dashboard == report" holds by construction.
export default function Report() {
  const { childId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/teacher/children/${childId}/report`);
      setData(res);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load the report.');
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="adult-shell">
      <AdultHeader active="teacher" />
      <main className="page page--adult report">
        <div className="row row--between no-print">
          <Link to="/teacher" className="btn btn--ghost btn--small">
            <span aria-hidden="true">←</span> Back to dashboard
          </Link>
          {data && (
            <button type="button" className="btn btn--teal" onClick={() => window.print()}>
              <span aria-hidden="true">🖨️</span> Print report
            </button>
          )}
        </div>

        {error && (
          <p className="notice notice--warn" role="alert">
            {error}
          </p>
        )}
        {loading && !data && <p className="notice">Loading report…</p>}

        {data && (
          <article className="card report-sheet">
            <header className="report-head">
              <div>
                <p className="report-eyebrow">SayIt Smart · Progress report</p>
                <h1 className="page-title">
                  <span aria-hidden="true">{data.child.avatar}</span> {data.child.displayName}
                </h1>
              </div>
              <div className="report-meta">
                <p>Generated {formatDateTime(data.generatedAt)}</p>
                <p>PPDK Learning Centre · Group 16</p>
              </div>
            </header>

            <section className="stat-grid stat-grid--report" aria-label="Summary">
              <div className="stat-card stat-card--teal">
                <span className="stat-card__label">Attempts</span>
                <span className="stat-card__value">{data.totals.attempts}</span>
              </div>
              <div className="stat-card stat-card--sun">
                <span className="stat-card__label">Stars</span>
                <span className="stat-card__value">{data.totals.stars}</span>
              </div>
              <div className="stat-card stat-card--coral">
                <span className="stat-card__label">Accuracy</span>
                <span className="stat-card__value">{accuracyText(data.totals.stars, data.totals.attempts)}</span>
              </div>
              <div className="stat-card stat-card--sky">
                <span className="stat-card__label">Cards practised</span>
                <span className="stat-card__value">{data.totals.cardsPractised}</span>
              </div>
            </section>

            <section aria-labelledby="pack-title">
              <h2 id="pack-title" className="section-title">
                Progress by pack
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Pack</th>
                      <th scope="col" className="num">Attempts</th>
                      <th scope="col" className="num">Stars</th>
                      <th scope="col">Last practised</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.perPack.map((p) => (
                      <tr key={p.packId}>
                        <th scope="row">
                          <span aria-hidden="true">{p.emoji}</span> {p.title}
                        </th>
                        <td className="num">{p.attempts}</td>
                        <td className="num">{p.stars}</td>
                        <td>{formatDateTime(p.lastActive)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="day-title">
              <h2 id="day-title" className="section-title">
                Last 7 days
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Day</th>
                      <th scope="col" className="num">Attempts</th>
                      <th scope="col" className="num">Stars</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.perDay.map((d) => (
                      <tr key={d.date}>
                        <th scope="row">{formatDay(d.date)}</th>
                        <td className="num">{d.attempts}</td>
                        <td className="num">{d.stars}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section aria-labelledby="recent-title">
              <h2 id="recent-title" className="section-title">
                Recent attempts
              </h2>
              {data.recentAttempts.length === 0 ? (
                <p className="table-note">No attempts recorded yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table data-table--compact">
                    <thead>
                      <tr>
                        <th scope="col">When</th>
                        <th scope="col">Card</th>
                        <th scope="col">Pack</th>
                        <th scope="col">Activity</th>
                        <th scope="col">Result</th>
                        <th scope="col" className="num">Tap → sound</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recentAttempts.map((a) => (
                        <tr key={a.id}>
                          <td>{formatDateTime(a.createdAt)}</td>
                          <td>
                            <span aria-hidden="true">{a.image}</span> {a.word}
                          </td>
                          <td>{a.packTitle}</td>
                          <td>{a.activityType}</td>
                          <td>{a.correct ? '⭐ Correct' : '💛 Tried again'}</td>
                          <td className="num">
                            {a.latencyMs !== null && a.latencyMs !== undefined ? `${a.latencyMs} ms` : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <footer className="report-foot">
              <p>
                Attempts are append-only: this report is a read-only view of the attempt log. Stars are never
                revoked.
              </p>
            </footer>
          </article>
        )}
      </main>
    </div>
  );
}
