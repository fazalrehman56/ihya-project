import { useState } from 'react';
import { AppScreen, ErrorCard, Loading, Notice, TopBar } from '../../components/app/AppShell.jsx';
import useApiData from '../../hooks/useApiData.js';
import { getRewards, redeemVoucher, markVoucherUsed } from '../../services/api.js';
import './student.css';
import { formatDate } from '../../services/time.js';
import usePageTitle from '../../hooks/usePageTitle.js';

export default function RewardsPage() {
  usePageTitle("Rewards: IHYA");
  const res = useApiData(getRewards);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null); // { kind, text }
  const [fresh, setFresh] = useState(null); // code of the voucher just made
  const d = res.data;

  async function redeem() {
    if (busy) return; // a double click does nothing
    setBusy(true);
    setMessage(null);
    try {
      const { voucher } = await redeemVoucher();
      setFresh(voucher.code);
      setMessage({ kind: 'ok', text: `Done. Show ${voucher.code} at the Campus Canteen to get Rs ${voucher.valueRs} off.` });
    } catch (err) {
      setMessage({ kind: 'bad', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function markUsed(code) {
    setMessage(null);
    try {
      await markVoucherUsed(code);
      setMessage({ kind: 'ok', text: `${code} is now marked as used.` });
    } catch (err) {
      setMessage({ kind: 'bad', text: err.message });
    }
  }

  const max = d ? Math.max(1, ...d.leaderboard.map((x) => x.bottles)) : 1;

  return (
    <AppScreen nav>
      <TopBar back="/app" title="Rewards" sub={d ? `${d.ready} points ready to spend` : 'Loading'} />
      {res.loading && <Loading blocks={[140, 54, 72, 200]} />}
      {res.error && <ErrorCard error={res.error} onRetry={res.reload} />}
      {d && (
        <>
          <div className="coupon">
            <div className="coupon-main">
              <div className="small-15">Canteen voucher</div>
              <div className="coupon-value">Rs {d.voucherValueRs}</div>
              <div className="small-15">off your next order</div>
            </div>
            <div className="coupon-stub">
              <b>{d.pointsPerVoucher}</b>
              <span className="small">points</span>
            </div>
          </div>

          {d.needed > 0 ? (
            <button type="button" className="a-btn a-btn-grey" disabled>
              {d.needed} more points to redeem
            </button>
          ) : (
            <button
              type="button"
              className={`a-btn${busy ? ' is-busy' : ''}`}
              onClick={redeem}
              disabled={busy}
              aria-busy={busy}
            >
              {busy ? 'Making your voucher…' : `Redeem ${d.pointsPerVoucher} points`}
            </button>
          )}
          {d.pending > 0 && d.needed > 0 && (
            <p className="muted small center">
              {d.pending} more points are pending. They count once the recycler accepts the bag.
            </p>
          )}
          {message && <Notice kind={message.kind}>{message.text}</Notice>}

          {d.vouchers.length === 0 ? (
            <div className="card">
              <div className="list-title">No vouchers yet</div>
              <div className="muted small">Your first one unlocks at {d.pointsPerVoucher} points.</div>
            </div>
          ) : (
            d.vouchers.map((v) => (
              <div key={v.code} className={`card voucher-row${v.status === 'active' ? ' is-active' : ''}${v.code === fresh ? ' stamp-in' : ''}`}>
                <div className="list-main">
                  <div className={v.status === 'active' ? 'code-big tabular' : 'list-title tabular'}>{v.code}</div>
                  <div className="muted small">
                    Rs {v.valueRs} voucher,{' '}
                    {v.status === 'used' ? `used ${formatDate(v.usedAt)}` : `made ${formatDate(v.createdAt)}. Show this code at the canteen.`}
                  </div>
                  {v.status === 'active' && (
                    <button type="button" className="used-btn" onClick={() => markUsed(v.code)}>
                      I used it at the canteen
                    </button>
                  )}
                </div>
                <span className={`voucher-state${v.status === 'active' ? ' is-active' : ''}`}>
                  {v.status === 'active' ? 'Ready' : 'Used'}
                </span>
              </div>
            ))
          )}

          <div className="card card-pink draw">
            <div>
              <div className="list-title">{d.luckyDraw.month} lucky draw</div>
              <div className="small">Each confirmed bottle is one entry</div>
              <div className="small">Prize: {d.luckyDraw.prize}</div>
            </div>
            <div className="draw-n">
              <b>{d.luckyDraw.entries}</b>
              <div className="small-13">{d.luckyDraw.entries === 1 ? 'entry' : 'entries'}</div>
            </div>
          </div>

          <div className="card board-card">
            <div className="board-head">
              <h2>Department leaderboard</h2>
              <div className="muted small">This week. Demo data</div>
            </div>
            {d.leaderboard.map((x, i) => (
              <div key={x.name}>
                <div className="board-row">
                  <span>{x.name}</span>
                  <b>{x.bottles.toLocaleString('en-US')}</b>
                </div>
                <div
                  className="board-line"
                  style={{ width: `${(x.bottles / max) * 100}%`, background: i === 0 ? '#012D1D' : '#D3DC6B' }}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </AppScreen>
  );
}
