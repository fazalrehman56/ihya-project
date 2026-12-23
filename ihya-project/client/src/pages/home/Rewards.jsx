import { MeterBottle } from '../../components/art/HomeArt.jsx';
import { RULES } from '../../services/api.js';

// A sample student, to show how the bottle meter works.
const SAMPLE_POINTS = 60;
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

export default function Rewards({ stats }) {
  const toGo = Math.ceil((RULES.pointsPerVoucher - SAMPLE_POINTS) / RULES.pointsPerBottle);
  const top = stats.data?.leaderboard.slice(0, 3) || [];
  const max = top[0]?.bottles || 1;

  return (
    <section id="rewards" className="sec pink">
      <div className="w stack-48">
        <h2>Ten bottles make a discount</h2>
        <div className="rewards-row">
          <div className="voucher">
            <div className="voucher-main">
              <div className="voucher-kicker">Canteen voucher</div>
              <div className="voucher-value">Rs {RULES.voucherValueRs}</div>
              <div className="voucher-off">off your next order</div>
              <div className="voucher-code">
                IHYA-V-7K2M9Q <span>(sample)</span>
              </div>
            </div>
            <div className="voucher-stub">
              <svg aria-hidden="true" viewBox="222 112 216 634">
                <use href="#bottle" x="222" y="112" width="216" height="634" />
              </svg>
            </div>
          </div>
          <div className="meter">
            <MeterBottle points={SAMPLE_POINTS} max={RULES.pointsPerVoucher} />
            <div className="meter-copy">
              <div className="meter-n">
                {SAMPLE_POINTS} of {RULES.pointsPerVoucher}
              </div>
              <p className="lead">
                {WORDS[toGo]} more bottle{toGo === 1 ? '' : 's'} to your next voucher.
              </p>
              <p>
                Each bottle is {RULES.pointsPerBottle} points, up to {RULES.dailyBottleLimit} bottles a day. Confirmed
                bottles also enter the monthly lucky draw.
              </p>
            </div>
          </div>
        </div>
        <div className="board">
          <h3>
            Department leaderboard, this week <span>(demo data)</span>
          </h3>
          {stats.loading && <div className="board-bar board-loading">Loading the leaderboard…</div>}
          {stats.error && <p role="alert">We could not load the leaderboard. Refresh the page to try again.</p>}
          {top.map((d) => (
            <div className="board-bar" key={d.name} style={{ width: `${Math.max(40, (d.bottles / max) * 100)}%` }}>
              <span>{d.name}</span>
              <span>{d.bottles.toLocaleString('en-US')} bottles</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
