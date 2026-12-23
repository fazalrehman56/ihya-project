import { Link, NavLink } from 'react-router-dom';
import { BackIcon, HomeIcon, ImpactIcon, ScanIcon } from './Icons.jsx';
import '../../styles/app.css';

/** The phone-width column used by every app screen. Centred on desktop. */
export function AppScreen({ children, nav = false, className = '' }) {
  return (
    <div className="app-bg">
      <div className={`app-col ${className}`}>
        <main className="app-main">{children}</main>
        {nav && <BottomNav />}
      </div>
    </div>
  );
}

/** Round back button, title and a small line under it. */
export function TopBar({ title, sub, back, backLabel = 'Back', backState }) {
  return (
    <div className="topbar">
      {back && (
        <Link className="round-btn" to={back} state={backState} aria-label={backLabel}>
          <BackIcon />
        </Link>
      )}
      <div className="topbar-text">
        <h1>{title}</h1>
        {sub && <div className="muted small">{sub}</div>}
      </div>
    </div>
  );
}

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      <NavLink to="/app" end className="nav-item">
        <HomeIcon />
        Home
      </NavLink>
      <Link to="/drop" className="nav-scan" aria-label="Scan a bin">
        <ScanIcon />
      </Link>
      <NavLink to="/app/impact" className="nav-item">
        <ImpactIcon />
        Impact
      </NavLink>
    </nav>
  );
}

/** Status pill. Always a word, never colour alone. */
export function StatusPill({ status, label }) {
  return <span className={`pill pill-${status}`}>{label}</span>;
}

/** One small bottle. */
export function Mini({ color = '#012D1D', width = 26, className }) {
  const height = Math.round((width * 54) / 40 * 10) / 10;
  return (
    <svg aria-hidden="true" width={width} height={height} viewBox="0 0 40 54" className={className} style={{ color, flex: 'none' }}>
      <use href="#mini" />
    </svg>
  );
}

/** Grey blocks shown while data loads. */
export function Loading({ blocks = [120, 300], label = 'Loading' }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="visually-hidden">{label}…</span>
      {blocks.map((h, i) => (
        <div key={i} className="card skeleton" style={{ height: h }} />
      ))}
    </div>
  );
}

export function ErrorCard({ error, onRetry }) {
  return (
    <div className="card error-card" role="alert">
      <h2>Something went wrong</h2>
      <p>{error?.message || 'Please try again.'}</p>
      {/* Trying again cannot fix a wrong ID, so there is no retry button for "not found". */}
      {onRetry && error?.code !== 'NOT_FOUND' && (
        <button type="button" className="a-btn a-btn-quiet" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

/** Message shown after an action: success or error. */
export function Notice({ kind = 'ok', children }) {
  if (!children) return null;
  return (
    <div className={`notice notice-${kind}`} role={kind === 'bad' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
