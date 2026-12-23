import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppScreen, ErrorCard, Loading, Notice } from '../../components/app/AppShell.jsx';
import Sheet from '../../components/app/Sheet.jsx';
import useApiData from '../../hooks/useApiData.js';
import { getBagsToCheck, markProcessed } from '../../services/api.js';
import { TeamHeader } from './TeamParts.jsx';
import './team.css';
import usePageTitle from '../../hooks/usePageTitle.js';

export default function RecyclerBags() {
  usePageTitle("Bags to check: IHYA");
  const res = useApiData(getBagsToCheck);
  const [confirming, setConfirming] = useState(null); // the bag to mark recycled
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const d = res.data;

  async function markRecycled() {
    setBusy(true);
    try {
      const bag = await markProcessed({ batchId: confirming.batchId });
      setMessage({ kind: 'ok', text: `${bag.batchId} is marked recycled. Students now see “Recycled”.` });
    } catch (err) {
      setMessage({ kind: 'bad', text: err.message });
    } finally {
      setBusy(false);
      setConfirming(null);
    }
  }

  return (
    <AppScreen>
      <TeamHeader title="Bags to check" sub="Recycling partner. Demo data" />
      {res.loading && <Loading blocks={[144, 220, 100]} />}
      {res.error && <ErrorCard error={res.error} onRetry={res.reload} />}
      {d && (
        <>
          <div className="card card-lime waiting-card">
            <div>
              <div className="waiting-kg">{d.waitingKg} kg</div>
              <div>
                waiting in {d.waiting.length} bag{d.waiting.length === 1 ? '' : 's'}
              </div>
            </div>
            <svg aria-hidden="true" width="96" height="108" viewBox="0 0 130 146">
              <use href="#bag" />
            </svg>
          </div>
          {message && <Notice kind={message.kind}>{message.text}</Notice>}

          <section className="card list-card">
            <h2>Just arrived</h2>
            {d.waiting.length === 0 && <p className="list-row muted">No bags are waiting. New bags show here after pickup.</p>}
            {d.waiting.map((b) => (
              <div key={b.batchId} className="list-row">
                <div className="list-main">
                  <div className="list-title">{b.binName}</div>
                  <div className="muted small tabular">
                    {b.batchId}, {b.collectedKg} kg
                  </div>
                </div>
                <Link className="row-btn" to={`/recycler/bag/${b.batchId}`}>
                  Check
                </Link>
              </div>
            ))}
          </section>

          <section className="card list-card">
            <h2>Accepted, not recycled yet</h2>
            {d.accepted.length === 0 && <p className="list-row muted">Nothing here right now.</p>}
            {d.accepted.map((b) => (
              <div key={b.batchId} className="list-row">
                <div className="list-main">
                  <div className="list-title">{b.binName}</div>
                  <div className="muted small tabular">
                    {b.batchId}, {b.acceptedKg} kg
                  </div>
                </div>
                <button type="button" className="row-btn row-btn-lime" onClick={() => setConfirming(b)}>
                  Mark recycled
                </button>
              </div>
            ))}
          </section>
          <p className="muted small-15 note">Mark a bag only after it has really been recycled.</p>
        </>
      )}

      {confirming && (
        <Sheet title="Mark this bag recycled?" onClose={() => !busy && setConfirming(null)}>
          <p>
            <b>{confirming.binName}</b>, bag {confirming.batchId}, {confirming.acceptedKg} kg.
          </p>
          <p className="muted sheet-text">
            Do this only after the bag has really been recycled. Students will see “Recycled”, and it cannot be undone.
          </p>
          <div className="sheet-actions">
            <button type="button" className={`a-btn${busy ? ' is-busy' : ''}`} onClick={markRecycled} disabled={busy}>
              {busy ? 'Saving…' : 'Yes, mark recycled'}
            </button>
            <button type="button" className="a-btn a-btn-quiet" onClick={() => setConfirming(null)} disabled={busy}>
              Cancel
            </button>
          </div>
        </Sheet>
      )}
    </AppScreen>
  );
}
