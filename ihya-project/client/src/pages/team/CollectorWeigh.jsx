import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppScreen, ErrorCard, Loading, Notice, TopBar } from '../../components/app/AppShell.jsx';
import useApiData from '../../hooks/useApiData.js';
import { collectBatch, getPickup } from '../../services/api.js';
import { DoneScreen, WeightStepper } from './TeamParts.jsx';
import './team.css';
import usePageTitle from '../../hooks/usePageTitle.js';

// A warning shows when the weight is more than 50% away from 20 g a bottle.
const WARN_SHARE = 0.5;

export default function CollectorWeigh() {
  usePageTitle("Weigh the bag: IHYA");
  const { binId } = useParams();
  const res = useApiData(() => getPickup(binId), [binId]);
  const [kg, setKg] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [done, setDone] = useState(null);
  const d = res.data;

  useEffect(() => {
    if (d && kg === null) setKg(Math.max(0.1, d.expectedKg));
  }, [d, kg]);

  if (done) {
    return (
      <AppScreen>
        <DoneScreen
          title={`${done.kg} kg collected`}
          text="Students can now see their bottles are on the way."
          extra={
            <p className="muted small">
              {done.bottles} bottles in bag {done.batchId}. The bin now has a new, empty bag: {done.newBatchId}.
            </p>
          }
          action={
            <Link className="a-btn" to="/collector">
              Next pickup
            </Link>
          }
        />
      </AppScreen>
    );
  }

  const value = kg ?? 0;
  const valid = Number.isFinite(value) && value > 0;
  const off = d && valid && d.expectedKg > 0 && Math.abs(value - d.expectedKg) / d.expectedKg > WARN_SHARE;

  async function confirm() {
    if (!valid) {
      setFailure('Enter the weight in kg. It must be more than 0.');
      return;
    }
    setBusy(true);
    setFailure('');
    try {
      setDone(await collectBatch({ batchId: d.batchId, kg: value }));
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
    }
  }

  return (
    <AppScreen>
      <TopBar back="/collector" title={d?.binName || 'Pickup'} sub={d?.batchId ? `Bag ${d.batchId}` : res.loading ? 'Loading' : undefined} />
      {res.loading && <Loading blocks={[214, 170]} />}
      {res.error && <ErrorCard error={res.error} onRetry={res.reload} />}
      {d && d.bottles === 0 && (
        <div className="card empty">
          <h2>This bin is empty</h2>
          <p className="muted">There is nothing to pick up yet. Come back when students have dropped bottles.</p>
        </div>
      )}
      {d && d.bottles > 0 && (
        <>
          <div className="bag-art">
            <svg aria-hidden="true" width="190" height="214" viewBox="0 0 130 146">
              <use href="#bag" />
            </svg>
          </div>
          <div className="card weigh-card">
            <h2>What does it weigh?</h2>
            <WeightStepper id="kg" label="Weight in kg" value={value} onChange={setKg} disabled={busy} />
          </div>
          <p className="muted small-15 note">
            {d.bottles} bottles were logged, so expect about {d.expectedKg} kg.
          </p>
          {off && (
            <Notice kind="warn">
              That is quite different from the {d.expectedKg} kg we expect. Check the scale. If the weight is right, you
              can still confirm.
            </Notice>
          )}
        </>
      )}
      <div className="bottom-actions">
        <Notice kind="bad">{failure}</Notice>
        {d && d.bottles > 0 ? (
          <button type="button" className={`a-btn${busy ? ' is-busy' : ''}`} onClick={confirm} disabled={busy}>
            {busy ? 'Saving pickup…' : 'Confirm pickup'}
          </button>
        ) : (
          <Link className="a-btn" to="/collector">
            Back to pickups
          </Link>
        )}
      </div>
    </AppScreen>
  );
}
