import { Link, useNavigate } from 'react-router-dom';
import Brand from './Brand.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Shared header for teacher / parent / admin pages.
export default function AdultHeader({ active = '' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleSignOut() {
    logout();
    navigate('/', { replace: true });
  }

  const roleLabel = { teacher: 'Teacher', parent: 'Parent', admin: 'Administrator' }[user?.role] ?? user?.role;

  return (
    <header className="adult-header no-print">
      <Link to="/" className="adult-header__brand" aria-label="SayIt Smart home">
        <Brand />
      </Link>
      <nav className="adult-header__nav" aria-label="Main">
        {user?.role === 'teacher' && (
          <Link className={`nav-link ${active === 'teacher' ? 'is-active' : ''}`} to="/teacher">
            Dashboard
          </Link>
        )}
        {user?.role === 'admin' && (
          <>
            <Link className={`nav-link ${active === 'teacher' ? 'is-active' : ''}`} to="/teacher">
              Dashboard
            </Link>
            <Link className={`nav-link ${active === 'admin' ? 'is-active' : ''}`} to="/admin">
              Admin
            </Link>
          </>
        )}
        {user?.role === 'parent' && (
          <Link className={`nav-link ${active === 'parent' ? 'is-active' : ''}`} to="/parent">
            My child
          </Link>
        )}
      </nav>
      <div className="adult-header__user">
        <span className="user-chip">
          <span className="user-chip__role">{roleLabel}</span>
          <span className="user-chip__name">{user?.name}</span>
        </span>
        <button type="button" className="btn btn--small btn--ghost" onClick={handleSignOut}>
          Sign out
        </button>
      </div>
    </header>
  );
}
