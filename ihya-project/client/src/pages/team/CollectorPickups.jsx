import { Link } from 'react-router-dom';
import { AppScreen, ErrorCard, Loading } from '../../components/app/AppShell.jsx';
import useApiData from '../../hooks/useApiData.js';
import { RULES, getPickups } from '../../services/api.js';
import { TeamHeader } from './TeamParts.jsx';
import './team.css';
import usePageTitle from '../../hooks/usePageTitle.js';

export default function CollectorPickups() {
  usePageTitle("Today's pickups: IHYA");
  const res = useApiData(getPickups);
  const d = res.data;
  const firstFull = d?.bins.find((b) => b.bottles > 0)?.binId;
  return (
    <AppScreen>
      <TeamHeader title="Today’s pickups" sub={`${d?.collectorName || 'Rashid'}, collector. Demo data`} />
      {res.loading && <Loading blocks={[150, 76, 76, 76]} />}
      {res.error && <ErrorCard error={res.error} onRetry={res.reload} />}
      {d && (
        <>
          <div className="card">
            <h2 className="card-h">How full the bins are</h2>
            <div className="fill-grid">
              {d.bins.map((b) => (
                <FillBottle key={b.binId} bottles={b.bottles} name={b.binName} />
              ))}
            </div>
          </div>
          <div className="stack-10">
            {d.bins.map((b) =>
              b.bottles > 0 ? (
                <Link key={b.binId} to={`/collector/bin/${b.binId}`} className="card pick-row">
                  <span className="list-main">
                    <span className="pick-name">{b.binName}</span>
                    <span className="muted small">
                      {b.bottles} bottle{b.bottles === 1 ? '' : 's'}
                    </span>
                  </span>
                  <span className={`pick-btn${b.binId === firstFull ? ' is-main' : ''}`}>Pick up</span>
                </Link>
              ) : (
                <div key={b.binId} className="card pick-row is-empty">
                  <span className="list-main">
                    <span className="pick-name">{b.binName}</span>
                    <span className="muted small">Empty. New bag {b.batchId}</span>
                  </span>
                  <span className="pick-btn is-off">Nothing yet</span>
                </div>
              ),
            )}
          </div>
        </>
      )}
    </AppScreen>
  );
}

/** A bottle that fills up as the bin fills. Dark green when nearly full. */
function FillBottle({ bottles, name }) {
  const share = Math.min(1, bottles / RULES.binCapacityBottles);
  const top = (54 - share * 54).toFixed(1);
  const clip = `fill-${name.replace(/\W/g, '')}`;
  return (
    <div className="fill">
      <svg role="img" aria-label={`${name}: ${bottles} bottles`} width="58" height="78" viewBox="0 0 40 54">
        <defs>
          <clipPath id={clip}>
            <path d={`M0 ${top}h40v54H0z`} />
          </clipPath>
        </defs>
        <use href="#mini" color="#D5DCD6" />
        <g clipPath={`url(#${clip})`}>
          <use href="#mini" color={share >= 0.75 ? '#012D1D' : '#7E9A2B'} />
        </g>
      </svg>
      <div className="fill-n">{bottles}</div>
    </div>
  );
}
