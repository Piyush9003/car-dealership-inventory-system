import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Odometer from './Odometer.jsx';

export default function Navbar({ totalInStock }) {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-line bg-panel">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-showroom">IRONHIDE</span>
          <span className="font-display text-sm tracking-[0.3em] text-racing">MOTORS</span>
        </Link>

        {typeof totalInStock === 'number' && (
          <div className="hidden items-center gap-3 sm:flex">
            <span className="font-display text-xs uppercase tracking-widest text-showroom/60">
              Units on lot
            </span>
            <Odometer value={totalInStock} />
          </div>
        )}

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="font-body text-sm text-showroom/70">
                {user.name} {user.role === 'admin' && (
                  <span className="ml-1 rounded bg-racing/20 px-2 py-0.5 text-xs font-semibold text-racing">
                    ADMIN
                  </span>
                )}
              </span>
              <button
                onClick={logout}
                className="rounded border border-line px-3 py-1.5 font-display text-xs uppercase tracking-wide text-showroom/80 transition hover:border-racing hover:text-racing"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="font-display text-xs uppercase tracking-wide text-showroom/80 hover:text-racing"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded bg-racing px-3 py-1.5 font-display text-xs uppercase tracking-wide text-showroom transition hover:bg-racing-dark"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
