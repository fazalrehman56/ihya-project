import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AppScreen, ErrorCard, Loading, Mini, StatusPill } from '../../components/app/AppShell.jsx';
import BottleRing from '../../components/app/BottleRing.jsx';
import { BellIcon } from '../../components/app/Icons.jsx';
import Sheet from '../../components/app/Sheet.jsx';
import useApiData from '../../hooks/useApiData.js';
import { getNotifications, getStudentHome, markNotificationsSeen, signOut } from '../../services/api.js';
import { formatDateTime, relativeDay } from '../../services/time.js';
import './student.css';
import usePageTitle from '../../hooks/usePageTitle.js';

export default function StudentHome() {
  usePageTitle("Home: IHYA");
  const home = useApiData(getStudentHome);
  const notes = useApiData(getNotifications);
  const [panel, setPanel] = useState(null); // 'notes' or 'account'
  const navigate = useNavigate();
  const d = home.data;
  const unread = notes.data?.some((n) => n.unread);

  function closePanel() {
    if (panel === 'notes') markNotificationsSeen();
    setPanel(null);
  }

  async function leave() {
    await signOut();
    navigate('/signin', { replace: true });
  }

  return (
    <AppScreen nav>
      {home.loading && <Loading blocks={[48, 86, 360, 72]} label="Loading your points" />}
      {home.error && <ErrorCard error={home.error} onRetry={home.reload} />}
      {d && (
        <>
          <h1 className="visually-hidden">Your points</h1>
          <div className="home-head">
            <button type="button" className="who" onClick={() => setPanel('account')} aria-label="Your account">
              <span className="avatar" aria-hidden="true">
                {d.user.name.charAt(0).toUpperCase()}
              </span>
              <span>
                <span className="who-name">Hi, {d.user.name.split(' ')[0]}</span>
                <span className="muted small">{d.user.department}</span>
              </span>
            </button>
            <button
              type="button"
              className="round-btn"
              aria-label={unread ? 'Notifications, new updates' : 'Notifications'}
              onClick={() => setPanel('notes')}
            >
              <BellIcon />
              {unread && <span className="dot" />}
            </button>
          </div>

          <div className="two-up">
            <div className="card">
              <div className="muted stat-label">Ready to spend</div>
              <div className="stat">
                {d.ready} <span>points</span>
              </div>
            </div>
            <div className="card card-lime">
              <div className="stat-label">Pending</div>
              <div className="stat">
                {d.pending} <span>points</span>
              </div>
            </div>
          </div>

          <div className="card voucher-card">
            <div className="card-head">
              <h2>Your next voucher</h2>
              <Link to="/app/rewards">Rewards</Link>
            </div>
            <BottleRing filled={Math.floor(d.towardNext / 10)}>
              <div className="ring-value">Rs 10</div>
              {d.canRedeem ? (
                <Link className="ring-cta" to="/app/rewards">
                  Ready to redeem
                </Link>
              ) : (
                <div className="small ring-sub">
                  {d.bottlesToGo} bottle{d.bottlesToGo === 1 ? '' : 's'} to go
                </div>
              )}
            </BottleRing>
          </div>

          {d.latestDrop ? (
            <Link to="/app/drops" className="card latest">
              <Mini width={26} />
              <div className="list-main">
                <div className="list-title">
                  {d.latestDrop.bottles} bottle{d.latestDrop.bottles === 1 ? '' : 's'} dropped
                </div>
                <div className="muted small">
                  {d.latestDrop.binName}, {relativeDay(d.latestDrop.createdAt)}
                  {d.latestDrop.pointsStatus === 'cancelled' ? `. ${d.latestDrop.points} points cancelled` : ''}
                </div>
              </div>
              <StatusPill status={d.latestDrop.status} label={d.latestDrop.statusLabel} />
            </Link>
          ) : (
            <div className="card empty">
              <h2>No drops yet</h2>
              <p className="muted">Scan the QR code on an IHYA bin to drop your first bottle.</p>
              <Link className="a-btn" to="/drop">
                Drop a bottle
              </Link>
            </div>
          )}

          <p className="muted small left-today">
            {d.leftToday > 0
              ? `You can drop ${d.leftToday} more bottle${d.leftToday === 1 ? '' : 's'} today.`
              : 'You have reached today’s limit of 5 bottles. Come back tomorrow.'}
          </p>
        </>
      )}

      {panel === 'notes' && (
        <Sheet title="Updates" onClose={closePanel}>
          {notes.data?.length ? (
            <ul className="notes">
              {notes.data.map((n) => (
                <li key={n.id}>
                  <Link to={`/track/${n.dropId}`} state={{ from: '/app' }} className="list-row">
                    <span className="list-main">
                      <span className={n.unread ? 'list-title' : undefined}>{n.text}</span>
                      <span className="muted small">{formatDateTime(n.at)}</span>
                    </span>
                    {n.unread && <span className="new-tag">New</span>}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No updates yet. When a collector or recycler moves your bag, you will see it here.</p>
          )}
        </Sheet>
      )}

      {panel === 'account' && d && (
        <Sheet title="Your account" onClose={closePanel}>
          <p className="list-title">{d.user.name}</p>
          <p className="muted small">
            {d.user.email}, {d.user.department}
          </p>
          <div className="sheet-links">
            <Link className="list-row" to="/app/drops">
              My drops
            </Link>
            <Link className="list-row" to="/app/rewards">
              Rewards
            </Link>
            <Link className="list-row" to="/">
              IHYA homepage
            </Link>
          </div>
          <button type="button" className="a-btn a-btn-quiet" onClick={leave}>
            Sign out
          </button>
        </Sheet>
      )}
    </AppScreen>
  );
}
