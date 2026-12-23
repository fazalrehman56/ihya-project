import { Link } from 'react-router-dom';
import { AppScreen, ErrorCard, Loading, StatusPill, TopBar } from '../../components/app/AppShell.jsx';
import useApiData from '../../hooks/useApiData.js';
import { getMyDrops } from '../../services/api.js';
import './student.css';
import { dayKey, formatDate, mondayOf } from '../../services/time.js';
import usePageTitle from '../../hooks/usePageTitle.js';

export default function MyDrops() {
  usePageTitle("My drops: IHYA");
  const res = useApiData(getMyDrops);
  const d = res.data;
  const monday = mondayOf(dayKey());
  const thisWeek = d?.drops.filter((x) => dayKey(x.createdAt) >= monday) || [];
  const earlier = d?.drops.filter((x) => dayKey(x.createdAt) < monday) || [];

  return (
    <AppScreen nav>
      <TopBar
        back="/app"
        title="My drops"
        sub={d ? `${d.totalBottles} bottle${d.totalBottles === 1 ? '' : 's'} so far` : 'Loading'}
      />
      {res.loading && <Loading blocks={[200, 300]} />}
      {res.error && <ErrorCard error={res.error} onRetry={res.reload} />}
      {d && d.drops.length === 0 && (
        <div className="card empty">
          <h2>No drops yet</h2>
          <p className="muted">Each drop gets its own ID, and you can follow its bag here.</p>
          <Link className="a-btn" to="/drop">
            Drop a bottle
          </Link>
        </div>
      )}
      {thisWeek.length > 0 && <DropGroup title="This week" drops={thisWeek} />}
      {earlier.length > 0 && <DropGroup title="Earlier" drops={earlier} />}
    </AppScreen>
  );
}

function DropGroup({ title, drops }) {
  return (
    <section className="card list-card">
      <h2>{title}</h2>
      {drops.map((x) => (
        <Link key={x.id} to={`/track/${x.id}`} state={{ from: '/app/drops' }} className="list-row">
          <span className="count-box" aria-label={`${x.bottles} bottles`}>
            {x.bottles}
          </span>
          <span className="list-main">
            <span className="list-title">{x.binName}</span>
            <span className="muted small">
              {formatDate(x.createdAt)}, {x.points} points{x.pointsStatus === 'cancelled' ? ' cancelled' : ''}
            </span>
            {x.status === 'rejected' && <span className="small reason">Reason: {x.rejectReason}</span>}
          </span>
          <StatusPill status={x.status} label={x.statusLabel} />
        </Link>
      ))}
    </section>
  );
}
