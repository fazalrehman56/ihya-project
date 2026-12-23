// "Where the bags are": one small bottle per bag, coloured by status.
// The legend always names each status, so colour is never the only signal.

const GROUPS = [
  { status: 'processed', label: 'Recycled', color: '#012D1D' },
  { status: 'accepted', label: 'Accepted', color: '#7E9A2B' },
  { status: 'collected', label: 'Collected', color: '#4FB9BD' },
  { status: 'rejected', label: 'Rejected', color: '#FFFFFF', outline: true },
  { status: 'deposited', label: 'In the bin', color: '#D5DCD6' },
];
const COLS = 13;
const MINI_PATH = 'M14 0h12v7H14zM15 9h10v5c0 5 9 7 9 15v20c0 3-2 5-5 5H11c-3 0-5-2-5-5V29c0-8 9-10 9-15z';

export default function BagGrid({ bags }) {
  // Rejected only appears when there is a rejected bag.
  const groups = GROUPS.filter((g) => g.status !== 'rejected' || bags.rejected > 0);
  const cells = groups.flatMap((g) => Array.from({ length: bags[g.status] || 0 }, () => g));
  const rows = Math.max(1, Math.ceil(cells.length / COLS));
  const label = `${cells.length} bags: ${groups.map((g) => `${bags[g.status] || 0} ${g.label.toLowerCase()}`).join(', ')}`;

  return (
    <>
      <svg role="img" aria-label={label} viewBox={`0 0 520 ${rows * 52 + 2}`} className="bag-grid">
        {cells.map((g, i) => {
          const x = 3 + (i % COLS) * 40;
          const y = 2 + Math.floor(i / COLS) * 52;
          return g.outline ? (
            <path
              key={i}
              d={MINI_PATH}
              transform={`translate(${x + 1.5} ${y + 1.5}) scale(0.725)`}
              fill="#FFFFFF"
              stroke="#012D1D"
              strokeWidth="3"
            />
          ) : (
            <use key={i} href="#mini" x={x} y={y} width="32" height="43.2" color={g.color} />
          );
        })}
      </svg>
      <ul className="bag-legend">
        {groups.map((g) => (
          <li key={g.status}>
            <span className={`legend-dot${g.outline ? ' is-outline' : ''}`} style={{ background: g.color }} />
            {g.label} <b className="tabular">{bags[g.status] || 0}</b>
          </li>
        ))}
      </ul>
    </>
  );
}
