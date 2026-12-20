import { Route, Routes, Link } from 'react-router-dom';
import SignIn from './pages/SignIn.jsx';
import Packs from './pages/Packs.jsx';
import Play from './pages/Play.jsx';
import Stars from './pages/Stars.jsx';
import Teacher from './pages/Teacher.jsx';
import Report from './pages/Report.jsx';
import Parent from './pages/Parent.jsx';
import Admin from './pages/Admin.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';

function NotFound() {
  return (
    <main className="page page--adult">
      <div className="card card--narrow forbidden">
        <p className="forbidden__code">404</p>
        <h1 className="page-title">We could not find that page</h1>
        <p className="page-sub">The link may be old, or the address may have a small typo.</p>
        <Link className="btn btn--teal" to="/">
          Back to sign in
        </Link>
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