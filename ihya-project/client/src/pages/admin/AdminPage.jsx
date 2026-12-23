import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ErrorCard, Loading, Notice } from '../../components/app/AppShell.jsx';
import Sheet from '../../components/app/Sheet.jsx';
import useApiData from '../../hooks/useApiData.js';
import usePageTitle from '../../hooks/usePageTitle.js';
import { getAdminStats, resetDemo, signOut } from '../../services/api.js';
import BagGrid from './BagGrid.jsx';
import MoneyCalculator from './MoneyCalculator.jsx';
import '../../styles/app.css';
import './admin.css';

const num = (n) => Math.round(n).toLocaleString('en-US');
const kg = (n) => `${(Math.round(n * 10) / 10).toLocaleString('en-US')} kg`;

export default function AdminPage() {
  usePageTitle('Admin: IHYA');
  const { data, error, loading, reload } = useApiData(getAdminStats);
  const navigate = useNavigate();

  return (
    <div className="app-bg admin-bg">
      <main className="admin">
        <header className="admin-head">
          <div>
            <Link to="/" className="admin-logo">
              IHYA <span lang="ur">احیا</span>
            </Link>
            <h1>This month on campus</h1>
          </div>
          <div className="admin-head-side">
            <span className="muted">Admin. Demo data</span>
            <button
              type="button"
              className="signout"
              onClick={async () => {
                await signOut();
                navigate('/signin', { replace: true });
              }}
            >
              Sign out
            </button>
          </div>
        </header>

        {loading && <Loading blocks={[110, 320, 420]} label="Loading campus totals" />}
        {error && !data && <ErrorCard error={error} onRetry={reload} />}
        {data && <AdminBody data={data} />}
      </main>
    </div>
  );
}

function AdminBody({ data }) {
  const stats = [
    [num(data.bottles), 'bottles returned'],
    [kg(data.kgCollected), 'collected'],
    [kg(data.kgRecycled), 'recycled'],
    [num(data.activeStudents), 'active students'],
    [num(data.pointsGiven), 'points given'],
    [num(data.pointsUsed), 'points used'],
  ];
  return (
    <>
      <div className="admin-stats">
        {stats.map(([value, label], i) => (
          <div key={label} className={`admin-stat${i === 0 ? ' card-lime' : ''}`}>
            <div className="admin-stat-n tabular">{value}</div>
            <div className="admin-stat-l">{label}</div>
          </div>
        ))}
      </div>

      <div className="admin-row">
        <section className="admin-card" aria-labelledby="weeks-h">
          <h2 id="weeks-h">Bottles each week</h2>
          <WeekBars weeks={data.weeks} />
        </section>
        <section className="admin-card" aria-labelledby="bags-h">
          <h2 id="bags-h">Where the {num(data.bagTotal)} bags are</h2>
          <BagGrid bags={data.bags} />
        </section>
      </div>

      <div className="admin-row admin-row-top">
        {/* Keyed by the seed time, so "Reset demo" also resets the numbers typed here. */}
        <MoneyCalculator key={data.seededAt} initial={data.assumptions} />
        <div className="admin-side">
          <BinsCard bins={data.bins} />
          <ResetCard />
        </div>
      </div>
    </>
  );
}

function WeekBars({ weeks }) {
  const max = Math.max(1, ...weeks.map((w) => w.bottles));
  const summary = weeks.map((w) => `${w.label} ${num(w.bottles)}`).join(', ');
  return (
    <div className="week-bars" role="img" aria-label={`Bottles each week: ${summary}`}>
      {weeks.map((w, i) => (
        <div key={w.label} className="week" aria-hidden="true">
          <b className="tabular">{num(w.bottles)}</b>
          <div
            className={`week-bar${i === weeks.length - 1 ? ' is-now' : ''}`}
            style={{ height: `${Math.max(4, Math.round((165 * w.bottles) / max))}px` }}
          />
          <span>{w.label}</span>
        </div>
      ))}
    </div>
  );
}

function BinsCard({ bins }) {
  return (
    <section className="admin-card bins-card" aria-labelledby="bins-h">
      <h2 id="bins-h">Bins</h2>
      <ul className="bin-list">
        {bins.map((b) => (
          <li key={b.id}>
            <div className="bin-text">
              <div className="bin-name">{b.name}</div>
              <div className="small muted">
                {num(b.bottlesNow)} bottle{b.bottlesNow === 1 ? '' : 's'} in the bin now
              </div>
            </div>
            <Link className="qr-btn" to={`/admin/qr/${b.id}`} aria-label={`Print QR for ${b.name}`}>
              Print QR
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ResetCard() {
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function confirmReset() {
    if (busy) return;
    setBusy(true);
    setMsg(null);
    try {
      await resetDemo();
      setAsking(false);
      setMsg({ kind: 'ok', text: 'The demo is back to its starting data, in every open tab.' });
    } catch (e) {
      setMsg({ kind: 'bad', text: e.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-card" aria-labelledby="reset-h">
      <h2 id="reset-h">Demo tools</h2>
      <p className="muted small-15 reset-text">
        Reset demo puts back the starting data. New accounts, drops, pickups, vouchers and messages from earlier tests are
        removed.
      </p>
      <button type="button" className="a-btn a-btn-quiet" onClick={() => setAsking(true)}>
        Reset demo
      </button>
      {msg && (
        <div className="reset-msg">
          <Notice kind={msg.kind}>{msg.text}</Notice>
        </div>
      )}
      {asking && (
        <Sheet title="Reset the demo?" onClose={() => !busy && setAsking(false)}>
          <p className="sheet-text muted">
            Every change since the start is removed, in all open tabs. People who signed up will need to sign up again.
          </p>
          <div className="sheet-actions">
            <button type="button" className={`a-btn${busy ? ' is-busy' : ''}`} onClick={confirmReset} disabled={busy}>
              {busy ? 'Resetting…' : 'Yes, reset demo'}
            </button>
            <button type="button" className="a-btn a-btn-quiet" onClick={() => setAsking(false)} disabled={busy}>
              Cancel
            </button>
          </div>
        </Sheet>
      )}
    </section>
  );
}
