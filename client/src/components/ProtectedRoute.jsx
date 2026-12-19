import { Link, Navigate } from 'react-router-dom';
import { homeFor, useAuth } from '../context/AuthContext.jsx';

// Client-side convenience only. The real authorisation is the server middleware
// (requireRole), which answers 403 to a hand-typed request regardless of the UI.
export function ProtectedRoute({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (roles && !roles.includes(user.role)) return <Forbidden roles={roles} />;
  return children;
}

export function Forbidden({ roles = [] }) {
  const { user, logout } = useAuth();
  const roleText = roles.length ? roles.join(' or ') : 'a different account';
  return (
    <main className="page page--adult">
      <div className="card card--narrow forbidden">
        <p className="forbidden__code">403</p>
        <h1 className="page-title">This area is not for your account</h1>
        <p className="page-sub">
          This screen is for <strong>{roleText}</strong>. You are signed in as <strong>{user?.role}</strong>
          {user?.name ? ` (${user.name})` : ''}. The server refuses this request too — hiding the link is not
          what keeps the data safe.
        </p>
        <div className="row row--gap">
          <Link className="btn btn--teal" to={homeFor(user?.role)}>
            Go to my home
          </Link>
          <button type="button" className="btn btn--ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </div>
    </main>
  );
}
