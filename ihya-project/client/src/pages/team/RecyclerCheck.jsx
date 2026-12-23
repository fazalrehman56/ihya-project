import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppScreen, ErrorCard, Loading, Notice, TopBar } from '../../components/app/AppShell.jsx';
import useApiData from '../../hooks/useApiData.js';
import { REJECT_REASONS, acceptBatch, getBag, rejectBatch } from '../../services/api.js';
import { DoneScreen, WeightStepper } from './TeamParts.jsx';
import './team.css';
import usePageTitle from '../../hooks/usePageTitle.js';

const OTHER = 'Something else';

export default function RecyclerCheck() {
  usePageTitle("Check the bag: IHYA");
  const { batchId } = useParams();
  const res = useApiData(() => getBag(batchId), [batchId]);
  const [step, setStep] = useState('check'); // check, why, accepted, rejected
  const [usable, setUsable] = useState(null);
  const [reason, setReason] = useState(REJECT_REASONS[0]);
  const [otherText, setOtherText] = useState('');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const [result, setResult] = useState(null);
  const bag = res.data;

  // Start a little below the pickup weight, as in the design.
  useEffect(() => {
    if (bag && usable === null && bag.collectedKg) setUsable(Math.max(0.1, Math.round((bag.collectedKg - 0.2) * 10) / 10));
  }, [bag, usable]);

  const backToList = (
    <Link className="a-btn" to="/recycler">
      Next bag
    </Link>
  );

  if (step === 'accepted' && result) {
    return (
      <AppScreen>
        <DoneScreen
          title={`${result.acceptedKg} kg accepted`}
          text={`${result.pointsConfirmed.toLocaleString('en-US')} points are now confirmed for students.`}
          action={backToList}
        />
      </AppScreen>
    );
  }
  if (step === 'rejected' && result) {
    return (
      <AppScreen>
        <DoneScreen
          title="Bag rejected"
          text="Students can see the reason in their drops."
          extra={<p className="muted small">{result.pointsCancelled.toLocaleString('en-US')} pending points were cancelled.</p>}
          action={backToList}
        />
      </AppScreen>
    );
  }

  async function run(action) {
    setBusy(true);
    setFailure('');
    try {
      const r = await action();
      setResult(r);
      return r;
    } catch (err) {
      setFailure(err.message);
      setBusy(false);
      return null;
    }
  }

  async function accept() {
    if (busy) return;
    const ok = Number.isFinite(usable) && usable > 0;
    if (!ok) return setFailure('Usable weight must be more than 0. To refuse the bag, reject it.');
    if (usable > bag.collectedKg) return setFailure(`Usable weight cannot be more than ${bag.collectedKg} kg.`);
    if (await run(() => acceptBatch({ batchId, acceptedKg: usable }))) setStep('accepted');
  }

  async function reject() {
    if (busy) return;
    const why = reason === OTHER ? otherText.trim() : reason;
    if (why.length < 3) return setFailure('Write the reason. Students will see it.');
    if (await run(() => rejectBatch({ batchId, reason: why }))) setStep('rejected');
  }

  if (step === 'why') {
    return (
      <AppScreen>
        <div className="why-head">
          <h1>Why reject this bag?</h1>
          <p className="muted">Students will see this reason, and their pending points will be cancelled.</p>
        </div>
        <fieldset className="card reasons">
          <legend className="visually-hidden">Reason</legend>
          {[...REJECT_REASONS, OTHER].map((r) => (
            <label key={r}>
              <input type="radio" name="why" value={r} checked={reason === r} onChange={() => setReason(r)} disabled={busy} />
              {r}
            </label>
          ))}
          {reason === OTHER && (
            <div className="field other-field">
              <label htmlFor="why-other">Write the reason</label>
              <input
                id="why-other"
                className="input"
                value={otherText}
                onChange={(e) => setOtherText(e.target.value)}
                maxLength={120}
                aria-invalid={Boolean(failure)}
                autoFocus
              />
            </div>
          )}
        </fieldset>
        <div className="bottom-actions">
          <Notice kind="bad">{failure}</Notice>
          <button type="button" className={`a-btn${busy ? ' is-busy' : ''}`} onClick={reject} disabled={busy}>
            {busy ? 'Rejecting…' : 'Reject bag'}
          </button>
          <button
            type="button"
            className="a-btn a-btn-white"
            onClick={() => {
              setFailure('');
              setStep('check');
            }}
            disabled={busy}
          >
            Go back
          </button>
        </div>
      </AppScreen>
    );
  }

  const checked = bag && bag.status !== 'collected';
  const value = usable ?? 0;
  const bad = bag && Number.isFinite(value) ? Math.max(0, Math.round((bag.collectedKg - value) * 10) / 10) : 0;

  return (
    <AppScreen>
      <TopBar back="/recycler" title={bag?.binName || 'Bag'} sub={`Bag ${batchId.toUpperCase()}`} />
      {res.loading && <Loading blocks={[86, 230, 80]} />}
      {res.error && <ErrorCard error={res.error} onRetry={res.reload} />}
      {checked && (
        <div className="card empty">
          <h2>This bag was already checked</h2>
          <p className="muted">
            Its status is <b>{bag.statusLabel}</b>. Only collected bags can be checked.
          </p>
        </div>
      )}
      {bag && !checked && (
        <>
          <div className="two-up">
            <div className="card">
              <div className="stat">{bag.collectedKg} kg</div>
              <div className="small muted">weighed at pickup</div>
            </div>
            <div className="card card-pink">
              <div className="stat">{bad} kg</div>
              <div className="small">not usable</div>
            </div>
          </div>
          <div className="card weigh-card">
            <h2>How much is usable?</h2>
            <WeightStepper id="usable" label="Usable weight in kg" value={value} onChange={setUsable} max={bag.collectedKg} disabled={busy} />
            <div className="usable-bar" aria-hidden="true">
              <div style={{ width: `${Math.min(100, (Math.max(0, value) / bag.collectedKg) * 100)}%` }} />
            </div>
          </div>
          <div className="card card-lime">
            <div className="list-title">If you accept</div>
            <div className="small-15">
              {bag.pendingPoints.toLocaleString('en-US')} points are confirmed for the {bag.students === 1 ? 'student' : 'students'} in this bag.
            </div>
          </div>
        </>
      )}
      <div className="bottom-actions">
        <Notice kind="bad">{failure}</Notice>
        {bag && !checked ? (
          <>
            <button type="button" className={`a-btn${busy ? ' is-busy' : ''}`} onClick={accept} disabled={busy}>
              {busy ? 'Accepting…' : 'Accept bag'}
            </button>
            <button
              type="button"
              className="a-btn a-btn-white"
              onClick={() => {
                setFailure('');
                setStep('why');
              }}
              disabled={busy}
            >
              Reject whole bag
            </button>
          </>
        ) : (
          bag && backToList
        )}
      </div>
    </AppScreen>
  );
}
