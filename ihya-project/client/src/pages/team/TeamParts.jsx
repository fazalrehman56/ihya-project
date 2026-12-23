import { useNavigate } from 'react-router-dom';
import { signOut } from '../../services/api.js';

/** Page title for collector and recycler screens, with a sign out button. */
export function TeamHeader({ title, sub }) {
  const navigate = useNavigate();
  return (
    <div className="team-head">
      <div className="page-title">
        <h1>{title}</h1>
        <div className="muted">{sub}</div>
      </div>
      <button
        type="button"
        className="signout"
        onClick={async () => {
          await signOut();
          navigate('/signin', { replace: true });
        }}
      >
        Sign out
      </button>
    </div>
  );
}

const round1 = (n) => Math.round(n * 10) / 10;

/** Big kg number with − and + buttons. You can also type the number. */
export function WeightStepper({ id, value, onChange, min = 0.1, max = 50, label, disabled }) {
  const set = (n) => onChange(round1(Math.min(max, Math.max(min, n))));
  return (
    <div className="weight">
      <button type="button" aria-label="Less weight" onClick={() => set(value - 0.1)} disabled={disabled || value <= min}>
        −
      </button>
      <label className="weight-n" htmlFor={id}>
        <span className="visually-hidden">{label}</span>
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step="0.1"
          min={min}
          max={max}
          value={Number.isFinite(value) ? value : ''}
          onChange={(e) => onChange(e.target.value === '' ? NaN : round1(Number(e.target.value)))}
          disabled={disabled}
          style={{ width: `${Math.max(2, String(Number.isFinite(value) ? value : '').length) + 0.4}ch` }}
        />
        <span className="weight-unit">kg</span>
      </label>
      <button type="button" aria-label="More weight" onClick={() => set((Number.isFinite(value) ? value : 0) + 0.1)} disabled={disabled || value >= max}>
        +
      </button>
    </div>
  );
}

/** Big round bag picture with a headline, used after each action. */
export function DoneScreen({ title, text, extra, action }) {
  return (
    <>
      <div className="done team-done">
        <svg aria-hidden="true" width="210" height="210" viewBox="0 0 230 230" className="done-art">
          <circle cx="115" cy="115" r="110" fill="#E8F0D0" />
          <use href="#bag" x="50" y="42" width="130" height="146" />
        </svg>
        <h2 className="stamp-in">{title}</h2>
        <p className="muted">{text}</p>
        {extra}
      </div>
      <div className="bottom-actions">{action}</div>
    </>
  );
}
