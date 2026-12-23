import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AppScreen, Loading, TopBar } from '../../components/app/AppShell.jsx';
import useApiData from '../../hooks/useApiData.js';
import { getTrail } from '../../services/api.js';
import './student.css';
import { formatDateTime } from '../../services/time.js';

// Public page: works for a drop ID or a bag ID, with no sign in.
// It shows the status trail only. api.getTrail never returns a name or email.

const WAITING = {
  collected: 'Waiting for a collector to pick up the bag',
  accepted: 'Waiting for the recycler to check it',
  processed: 'Only shown once it really happens',
};

function headline(t) {
  const what = `${t.bottles} bottle${t.bottles === 1 ? '' : 's'}`;
  const where = t.kind === 'drop' ? `${what} in a mixed bag` : `${what} in this bag`;
  switch (t.status) {
    case 'deposited':
      return ['In the bin', `${where}, waiting for pickup`];
    case 'collected':
      return ['On its way to the recycler', where];
    case 'accepted':
      return ['Accepted by the recycler', `${where}. Not recycled yet`];
    case 'processed':
      return ['Recycled', `${where}, made into new material`];
    case 'rejected':
      return ['This bag was rejected', `Reason: ${t.rejectReason}`];
    default:
      return ['', ''];
  }
}

export default function TrackPage() {
  const { id } = useParams();
  const location = useLocation();
  const back = location.state?.from || null;
  const trail = useApiData(() => getTrail(id), [id]);
  const t = trail.data;

  useEffect(() => {
    document.title = `${id.toUpperCase()}: IHYA tracking`;
  }, [id]);

  if (trail.error) return <NotFoundTrail id={id} back={back} message={trail.error.message} />;

  const [title, sub] = t ? headline(t) : ['', ''];
  return (
    <AppScreen>
      <TopBar back={back || '/'} title={id.toUpperCase()} sub={t ? `${t.binName} bin` : 'Loading'} />
      {trail.loading && <Loading blocks={[144, 360]} label="Loading the trail" />}
      {t && (
        <>
          <div className={`card track-hero ${t.status === 'rejected' ? 'card-rejected' : 'card-lime'}`}>
            <svg aria-hidden="true" width="92" height="104" viewBox="0 0 130 146" className="track-bag">
              <use href="#bag" />
            </svg>
            <div>
              <div className="track-title stamp-in" key={t.status}>
                {title}
              </div>
              <div className="small-15 track-sub">{sub}</div>
            </div>
          </div>

          <ol className="card trail">
            {t.steps.map((s, i) => {
              const next = t.steps[i + 1];
              return (
                <li key={s.status} className={`trail-step${s.done ? ' is-done' : ''}`}>
                  <svg aria-hidden="true" width="34" height="46" viewBox="0 0 40 54" style={{ color: s.done ? '#012D1D' : '#D5DCD6' }}>
                    <use href="#mini" />
                  </svg>
                  {next && <span className="trail-line" style={{ background: next.done ? '#D3DC6B' : '#D5DCD6' }} />}
                  <div className="trail-text">
                    <div className="trail-label">
                      {s.label}
                      {s.done ? '' : <span className="visually-hidden"> (not yet)</span>}
                    </div>
                    <div className="small-15 muted">
                      {s.done
                        ? [formatDateTime(s.at), s.status === 'collected' || s.status === 'accepted' ? s.note : null, s.status === 'rejected' ? `Reason: ${s.note}` : null]
                            .filter(Boolean)
                            .join('. ')
                        : WAITING[s.status]}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="muted small-15 note">
            {t.kind === 'drop' ? (
              <>
                Bottles are mixed in the bag, so we track the whole bag:{' '}
                <Link className="strong-link" to={`/track/${t.batchId}`} state={{ from: `/track/${t.id}` }}>
                  {t.batchId}
                </Link>
                . Anyone with this ID can see the trail, never your name.
              </>
            ) : (
              <>This is a bag ID. Anyone with it can see the trail. Names are never shown.</>
            )}
          </p>
        </>
      )}
    </AppScreen>
  );
}

/** Shown for a wrong ID, with a box to try another one. */
export function NotFoundTrail({ id, back, message }) {
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function submit(e) {
    e.preventDefault();
    const clean = value.trim().toUpperCase();
    if (!/^IHYA-[DB]-\d{4,}$/.test(clean)) {
      setError('Use the format IHYA-D-0123 for a drop or IHYA-B-0012 for a bag.');
      return;
    }
    setError('');
    setValue('');
    navigate(`/track/${clean}`, { state: back ? { from: back } : undefined });
  }

  return (
    <AppScreen>
      <TopBar back={back || '/'} title={id ? id.toUpperCase() : 'Track a bottle'} sub="Tracking" />
      {id && (
        <div className="card error-card" role="alert">
          <h2>We could not find this ID</h2>
          <p>{message || 'No drop or bag has this ID. Check it and try again.'}</p>
        </div>
      )}
      <form className="card track-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="track-id">Drop or bag ID</label>
          <input
            id="track-id"
            className="input tabular"
            placeholder="IHYA-D-0482"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'track-err' : undefined}
            autoCapitalize="characters"
          />
          {error && (
            <p className="field-msg" id="track-err">
              {error}
            </p>
          )}
        </div>
        <button type="submit" className="a-btn">
          Show the trail
        </button>
      </form>
    </AppScreen>
  );
}
