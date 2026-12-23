import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppScreen, ErrorCard, Loading, Notice, TopBar } from '../../components/app/AppShell.jsx';
import useApiData from '../../hooks/useApiData.js';
import { RULES, createDrop, getBin, getDropAllowance } from '../../services/api.js';
import './student.css';
import usePageTitle from '../../hooks/usePageTitle.js';

export default function DropPage() {
  usePageTitle("Drop bottles: IHYA");
  const { binId } = useParams();
  const info = useApiData(async () => {
    const [bin, allowance] = await Promise.all([getBin(binId), getDropAllowance()]);
    return { bin, allowance };
  }, [binId]);
  const [count, setCount] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [done, setDone] = useState(null);

  const left = info.data?.allowance.leftToday ?? 0;

  // Start at 2 bottles, as in the design, but never more than is left today.
  useEffect(() => {
    if (info.data && count === null) setCount(Math.min(2, Math.max(1, left)));
  }, [info.data, count, left]);

  if (done) return <DropDone drop={done} />;

  const bin = info.data?.bin;
  const n = count ?? 1;

  async function confirm() {
    setBusy(true);
    setFailure('');
    try {
      const drop = await createDrop({ binId, bottles: n });
      setDone(drop);
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
    }
  }

  return (
    <AppScreen>
      <TopBar
        back="/app"
        backLabel="Back to home"
        title={bin ? `${bin.name} bin` : 'Drop bottles'}
        sub={bin ? 'QR code scanned' : null}
      />
      {info.loading && <Loading blocks={[290, 82]} />}
      {info.error && (
        <>
          <ErrorCard error={info.error} />
          <Link className="a-btn" to="/drop">
            Choose a bin
          </Link>
        </>
      )}
      {info.data && left === 0 && (
        <div className="card empty">
          <h2>That’s 5 for today</h2>
          <p className="muted">
            You can drop up to {RULES.dailyBottleLimit} bottles a day, and you have reached the limit. Come back tomorrow.
          </p>
        </div>
      )}
      {info.data && left > 0 && (
        <>
          <div className="card count-card">
            <h2>How many bottles?</h2>
            <div className="slots" aria-hidden="true">
              {Array.from({ length: RULES.dailyBottleLimit }, (_, i) => (
                <svg
                  key={i}
                  width="46"
                  height="62"
                  viewBox="0 0 40 54"
                  className={i >= left ? 'slot-off' : undefined}
                  style={{ color: i < n ? '#012D1D' : '#D5DCD6' }}
                >
                  <use href="#mini" />
                </svg>
              ))}
            </div>
            <div className="stepper">
              <button type="button" aria-label="One less" onClick={() => setCount(n - 1)} disabled={n <= 1 || busy}>
                −
              </button>
              <div className="stepper-n" aria-live="polite" aria-label={`${n} bottles`}>
                {n}
              </div>
              <button type="button" aria-label="One more" onClick={() => setCount(n + 1)} disabled={n >= left || busy}>
                +
              </button>
            </div>
            <p className="muted small-15">
              You can drop up to {RULES.dailyBottleLimit} a day.{' '}
              <b className="left-strong">
                {left} left today.
              </b>
            </p>
          </div>
          <div className="card card-lime youll-get">
            <div>
              <div className="list-title">You’ll get</div>
              <div className="small">Pending until the bag is accepted</div>
            </div>
            <div className="big-points">{n * RULES.pointsPerBottle} points</div>
          </div>
          <p className="muted small-15 note">Only empty PET bottles. Put them in the bin first, then confirm.</p>
        </>
      )}
      <div className="bottom-actions">
        <Notice kind="bad">{failure}</Notice>
        {info.data && left > 0 ? (
          <button type="button" className={`a-btn${busy ? ' is-busy' : ''}`} onClick={confirm} disabled={busy}>
            {busy ? 'Saving your drop…' : 'Confirm drop'}
          </button>
        ) : (
          info.data && (
            <Link className="a-btn" to="/app">
              Back to home
            </Link>
          )
        )}
      </div>
    </AppScreen>
  );
}

function DropDone({ drop }) {
  useEffect(() => {
    document.title = 'Drop saved: IHYA';
  }, []);
  return (
    <AppScreen>
      <TopBar back="/app" backLabel="Back to home" title={`${drop.binName} bin`} sub="QR code scanned" />
      <div className="done">
        <svg aria-hidden="true" width="230" height="230" viewBox="0 0 230 230" className="done-art">
          <circle cx="115" cy="115" r="110" fill="#E8F0D0" />
          <use href="#bot" x="82" y="18" width="66" height="194" transform="rotate(10 115 115)" />
        </svg>
        <h2 className="stamp-in">{drop.points} points on the way</h2>
        <p className="muted">We’ll confirm them when the recycler accepts the bag.</p>
        <Link className="id-chip" to={`/track/${drop.id}`} state={{ from: '/app/drops' }}>
          <span className="muted">Drop ID</span> <b className="tabular">{drop.id}</b>
        </Link>
        <p className="muted small">
          {drop.leftToday > 0
            ? `You can drop ${drop.leftToday} more bottle${drop.leftToday === 1 ? '' : 's'} today.`
            : 'That was your last drop for today.'}
        </p>
      </div>
      <div className="bottom-actions">
        <Link className="a-btn" to="/app">
          Back to home
        </Link>
      </div>
    </AppScreen>
  );
}
