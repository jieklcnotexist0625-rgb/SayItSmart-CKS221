import { useNavigate } from 'react-router-dom';
import Brand from './Brand.jsx';
import SyncPill from './SyncPill.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function ChildHeader({ stars = null }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleSwitch() {
    logout();
    navigate('/', { replace: true });
  }

  return (
    <header className="child-header">
      <Brand />
      <div className="child-header__right">
        {stars !== null && (
          <span className="star-badge" aria-label={`${stars} star${stars === 1 ? '' : 's'} earned`}>
            <span aria-hidden="true">⭐</span> {stars}
          </span>
        )}
        <SyncPill />
        <span className="child-chip" title={user?.displayName}>
          <span aria-hidden="true">{user?.avatar || '🙂'}</span>
          <span className="child-chip__name">{user?.displayName}</span>
        </span>
        <button type="button" className="btn btn--ghost btn--small" onClick={handleSwitch} aria-label="Switch user">
          Switch
        </button>
      </div>
    </header>
  );
}