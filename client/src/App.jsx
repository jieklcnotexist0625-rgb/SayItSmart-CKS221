import { Route, Routes, Link, useNavigate } from 'react-router-dom';
import SignIn from './pages/SignIn.jsx';
import Packs from './pages/Packs.jsx';
import Play from './pages/Play.jsx';
import Stars from './pages/Stars.jsx';
import Teacher from './pages/Teacher.jsx';
import Report from './pages/Report.jsx';
import Parent from './pages/Parent.jsx';
import Admin from './pages/Admin.jsx';
import AdultHeader from './components/AdultHeader.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';

function NotFound() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <main className="page page--adult">
      <div className="card card--narrow forbidden">
        <p className="forbidden__code">404</p>
        <h1 className="page-title">We could not find that page</h1>
        <p className="page-sub">The link may be old, or the address may have a small typo.</p>
        <div className="row row--gap">
          <Link className="btn btn--teal" to="/">
            Back to sign in
          </Link>
          {user && (
            <button type="button" className="btn btn--ghost" onClick={handleSignOut}>
              Sign out and switch account
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

// Temporary stand-in so the parent demo account on `main` lands on a real screen
// before WP5 merges. Replace this route with <Parent /> when WP5 is merged.
function ParentPlaceholder() {
  const { user } = useAuth();
  return (
    <main className="page page--adult">
      <AdultHeader active="parent" />
      <div className="card card--narrow">
        <h1 className="page-title">Parent account verified</h1>
        <p className="page-sub">
          Signed in as <strong>{user?.displayName || user?.name || 'Parent'}</strong> ({user?.username}). The read-only
          parent summary page is WP5 (branch <code>wp5-security</code>) and is not merged into <code>main</code> yet.
        </p>
      </div>
    </main>
  );
}

// Routes owned by Lim Chin Jiek (WP1 + teacher dashboard/report).
// WP5 (Seah Xin Yi) adds: /parent (read-only parent summary) and /admin (administrator).
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SignIn />} />

      {/* M1 child routes */}
      <Route
        path="/packs"
        element={
          <ProtectedRoute roles={['child']}>
            <Packs />
          </ProtectedRoute>
        }
      />
      <Route
        path="/play/:packId"
        element={
          <ProtectedRoute roles={['child']}>
            <Play />
          </ProtectedRoute>
        }
      />
      <Route
        path="/stars"
        element={
          <ProtectedRoute roles={['child']}>
            <Stars />
          </ProtectedRoute>
        }
      />

      {/* Teacher dashboard + printable report */}
      <Route
        path="/teacher"
        element={
          <ProtectedRoute roles={['teacher', 'admin']}>
            <Teacher />
          </ProtectedRoute>
        }
      />
      <Route
        path="/teacher/children/:childId"
        element={
          <ProtectedRoute roles={['teacher', 'admin']}>
            <Report />
          </ProtectedRoute>
        }
      />

      {/* WP5 parent & admin routes */}
      <Route
        path="/parent"
        element={
          <ProtectedRoute roles={['parent']}>
            <Parent />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']}>
            <Admin />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}