import CapButton from './CapButton.jsx';
import Marquee from './Marquee.jsx';
import { RULES } from '../../services/api.js';

// A sample student, to show how the bottle meter works.
const SAMPLE_POINTS = 60;
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];

export default function Rewards({ stats }) {
  const toGo = Math.ceil((RULES.pointsPerVoucher - SAMPLE_POINTS) / RULES.pointsPerBottle);
  const top = stats.data?.leaderboard.slice(0, 3) || [];
  const max = top[0]?.bottles || 1;

  return (
    <section id="rewards" className="rewards dark">
      <img className="rewards-bg" src="/home/ten.webp" width="2000" height="700" loading="lazy" alt="" />
      <Marquee words={['Ten bottles', 'One discount']} />
      <div className="w rewards-body">
        <div className="rewards-copy">
          <h2 data-lines="">
            Ten bottles make <em>a discount</em>
          </h2>
          <p data-type="">
            {`Each bottle is ${RULES.pointsPerBottle} points, up to ${RULES.dailyBottleLimit} bottles a day. Confirmed bottles also enter the monthly lucky draw.`}
          </p>
          <div className="board">
            <h3>
              Department leaderboard, this week <span>(demo data)</span>
            </h3>
            {stats.loading && <p>Loading the leaderboard…</p>}
            {stats.error && <p role="alert">We could not load the leaderboard. Refresh the page to try again.</p>}
            {top.map((d) => (
              <div className="lead-row" key={d.name}>
                <span>{d.name}</span>
                <span className="tabular">{d.bottles.toLocaleString('en-US')} bottles</span>
                <span className="board-bar" aria-hidden="true">
                  <span style={{ width: `${(d.bottles / max) * 100}%` }} />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="voucher-wrap">
          <div className="voucher">
            <p>Canteen voucher</p>
            <div className="voucher-value">Rs {RULES.voucherValueRs}</div>
            <p>off your next order</p>
            <div className="voucher-progress">
              <div className="ticks" aria-hidden="true">
                {Array.from({ length: RULES.pointsPerVoucher / RULES.pointsPerBottle }, (_, i) => (
                  <span key={i}>{i < SAMPLE_POINTS / RULES.pointsPerBottle && <span className="on" />}</span>
                ))}
              </div>
              <p>
                <b>
                  {SAMPLE_POINTS} of {RULES.pointsPerVoucher} points.
                </b>{' '}
                {WORDS[toGo]} more bottle{toGo === 1 ? '' : 's'} to go. (sample)
              </p>
            </div>
          </div>
          <CapButton className="cap-voucher" />
        </div>
      </div>
    </section>
  );
}
