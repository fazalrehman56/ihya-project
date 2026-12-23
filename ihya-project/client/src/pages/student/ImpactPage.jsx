import { Link } from 'react-router-dom';
import { AppScreen, ErrorCard, Loading } from '../../components/app/AppShell.jsx';
import useApiData from '../../hooks/useApiData.js';
import { STATUS_LABELS, getMyImpact } from '../../services/api.js';
import './student.css';
import { formatDate } from '../../services/time.js';
import usePageTitle from '../../hooks/usePageTitle.js';

// Colours and order of the bottle grid, as in the design.
const GROUPS = [
  { key: 'processed', color: '#012D1D' },
  { key: 'accepted', color: '#7E9A2B' },
  { key: 'collected', color: '#4FB9BD' },
  { key: 'deposited', color: '#D5DCD6' },
  { key: 'rejected', color: '#8A9A91' },
];
const MAX_ICONS = 48;
const BAR_MAX = 78;

export default function ImpactPage() {
  usePageTitle("My impact: IHYA");
  const impact = useApiData(getMyImpact);
  const d = impact.data;
  return (
    <AppScreen nav>
      <div className="page-title">
        <h1>Your impact</h1>
        <div className="muted">Demo data</div>
      </div>
      {impact.loading && <Loading blocks={[86, 260, 180]} />}
      {impact.error && <ErrorCard error={impact.error} onRetry={impact.reload} />}
      {d && (
        <>
          <div className="two-up">
            <div className="card card-lime">
              <div className="stat-lg">{d.totalBottles}</div>
              <div className="small">bottles returned</div>
            </div>
            <div className="card">
              <div className="stat-lg">{d.grams >= 1000 ? `${(d.grams / 1000).toFixed(1)} kg` : `${d.grams} g`}</div>
              <div className="small muted">of plastic</div>
            </div>
          </div>
          {d.totalBottles === 0 ? (
            <div className="card empty">
              <h2>Nothing here yet</h2>
              <p className="muted">Drop your first bottle and you will see where it goes.</p>
              <Link className="a-btn" to="/drop">
                Drop a bottle
              </Link>
            </div>
          ) : (
            <>
              <WhereGrid counts={d.counts} total={d.totalBottles} />
              <WeekBars weeks={d.weeks} />
            </>
          )}
        </>
      )}
    </AppScreen>
  );
}

function WhereGrid({ counts, total }) {
  const per = Math.max(1, Math.ceil(total / MAX_ICONS)); // bottles per icon
  const icons = GROUPS.flatMap((g) => Array(Math.ceil(counts[g.key] / per)).fill(g.color));
  const rows = Math.ceil(icons.length / 8);
  const shown = GROUPS.filter((g) => g.key !== 'rejected' || counts.rejected > 0);
  const label = shown.map((g) => `${counts[g.key]} ${STATUS_LABELS[g.key].toLowerCase()}`).join(', ');
  return (
    <div className="card">
      <h2 className="card-h">Where your bottles are</h2>
      <svg role="img" aria-label={`${total} bottles: ${label}`} viewBox={`0 0 312 ${rows * 48 + 2}`} className="where-grid">
        {icons.map((color, i) => (
          <use key={i} href="#mini" x={4 + (i % 8) * 39} y={2 + Math.floor(i / 8) * 48} width="30" height="40.5" color={color} />
        ))}
      </svg>
      {per > 1 && <p className="muted small">Each bottle shape is {per} bottles.</p>}
      <div className="legend">
        {shown.map((g) => (
          <div key={g.key}>
            <span className="swatch" style={{ background: g.color }} />
            <span className="legend-name">{STATUS_LABELS[g.key]}</span>
            <b>{counts[g.key]}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeekBars({ weeks }) {
  const max = Math.max(1, ...weeks.map((w) => w.bottles));
  return (
    <div className="card">
      <h2 className="card-h">Bottles each week</h2>
      <div className="bars" role="list">
        {weeks.map((w, i) => {
          const ms = Date.parse(`${w.start}T12:00:00Z`);
          const newMonth = i === 0 || w.start.slice(5, 7) !== weeks[i - 1].start.slice(5, 7);
          const label = newMonth ? formatDate(ms) : w.start.slice(8).replace(/^0/, '');
          const last = i === weeks.length - 1;
          return (
            <div className="bar" key={w.start} role="listitem" aria-label={`Week of ${formatDate(ms)}: ${w.bottles} bottles`}>
              <b>{w.bottles}</b>
              <div
                className="bar-fill"
                style={{
                  height: Math.max(6, (w.bottles / max) * BAR_MAX),
                  background: w.bottles === 0 ? '#E3E9E3' : last ? '#012D1D' : '#D3DC6B',
                }}
              />
              <span className="muted">{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
