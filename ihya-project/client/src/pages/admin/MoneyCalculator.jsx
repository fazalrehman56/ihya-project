import { useEffect, useRef, useState } from 'react';
import { ASSUMPTION_FIELDS, DEFAULT_ASSUMPTIONS, FIXED_COSTS, projectMonth, readAmount, rewardRsPerBottle } from '../../config/business.js';
import { saveAssumptions } from '../../services/api.js';

const rs = (n) => Math.round(n).toLocaleString('en-US');
const fixedTotal = FIXED_COSTS.appAndTeam + FIXED_COSTS.collector + FIXED_COSTS.binsAndUpkeep;

/**
 * "Can this pay for itself?" Recalculates on every key press.
 * Bad input (empty, negative, huge) is turned into a safe number with a short note.
 */
export default function MoneyCalculator({ initial }) {
  const [text, setText] = useState(() =>
    Object.fromEntries(ASSUMPTION_FIELDS.map((f) => [f.key, String(initial?.[f.key] ?? DEFAULT_ASSUMPTIONS[f.key])])),
  );
  const [badInput, setBadInput] = useState({}); // fields where the browser saw letters, not a number

  const read = Object.fromEntries(ASSUMPTION_FIELDS.map((f) => [f.key, readAmount(text[f.key], f.max)]));
  const values = Object.fromEntries(ASSUMPTION_FIELDS.map((f) => [f.key, read[f.key].value]));
  const p = projectMonth(values);
  const top = Math.max(p.totalIncome, p.totalCost, 1);
  const surplus = p.surplus >= 0;

  // Save the numbers a moment after typing stops, so they stay after a refresh.
  const saveTimer = useRef(null);
  const valuesKey = JSON.stringify(values);
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return undefined;
    }
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveAssumptions(JSON.parse(valuesKey)).catch(() => {}), 500);
    return () => clearTimeout(saveTimer.current);
  }, [valuesKey]);

  const isDefault = ASSUMPTION_FIELDS.every((f) => values[f.key] === DEFAULT_ASSUMPTIONS[f.key]);

  return (
    <section className="admin-card" aria-labelledby="money-h">
      <h2 id="money-h">Can this pay for itself?</h2>
      <p className="small muted money-tag">Projected, demo assumptions</p>

      <div className="net-card">
        <div>{surplus ? 'Surplus' : 'Loss'} per month (projected)</div>
        <div className="net-n tabular" aria-live="polite">
          Rs {rs(Math.abs(p.surplus))}
        </div>
      </div>

      <div className="money-bars">
        <span>Money in</span>
        <div className="money-track">
          <div className="money-fill" style={{ width: `${(p.totalIncome / top) * 100}%` }} />
        </div>
        <b className="tabular">{rs(p.totalIncome)}</b>
        <span>Money out</span>
        <div className="money-track">
          <div className="money-fill is-out" style={{ width: `${(p.totalCost / top) * 100}%` }} />
        </div>
        <b className="tabular">{rs(p.totalCost)}</b>
      </div>

      <p className="muted small-15 money-help">
        Change any number. Costs are Rs {rs(fixedTotal)} for the app, collector and bins, plus Rs {rewardRsPerBottle} reward
        per bottle.
      </p>

      {ASSUMPTION_FIELDS.map((f) => {
        const note = badInput[f.key] ? 'Use numbers only. Counted as 0.' : read[f.key].note;
        return (
          <div key={f.key} className="money-field">
            <div className="money-row">
              <label htmlFor={`as-${f.key}`}>{f.label}</label>
              <input
                id={`as-${f.key}`}
                type="number"
                inputMode="decimal"
                min="0"
                max={f.max}
                className="money-input tabular"
                value={text[f.key]}
                aria-invalid={note ? 'true' : undefined}
                aria-describedby={note ? `as-${f.key}-note` : undefined}
                onChange={(e) => {
                  const { value, validity } = e.target;
                  setBadInput((b) => ({ ...b, [f.key]: value === '' && validity.badInput }));
                  setText((t) => ({ ...t, [f.key]: value }));
                }}
              />
            </div>
            {note && (
              <p id={`as-${f.key}-note`} className="money-note">
                {note}
              </p>
            )}
          </div>
        );
      })}

      {!isDefault && (
        <button
          type="button"
          className="text-link money-reset"
          onClick={() => {
            setBadInput({});
            setText(Object.fromEntries(ASSUMPTION_FIELDS.map((f) => [f.key, String(DEFAULT_ASSUMPTIONS[f.key])])));
          }}
        >
          Use the starting numbers
        </button>
      )}

      <details className="money-table">
        <summary>See every line</summary>
        <table>
          <caption className="visually-hidden">Projected month, demo assumptions</caption>
          <tbody>
            <tr className="money-group">
              <th colSpan="2" scope="colgroup">
                Income
              </th>
            </tr>
            {p.income.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td className="tabular">{rs(r.rs)}</td>
              </tr>
            ))}
            <tr className="money-total">
              <th scope="row">Total income</th>
              <td className="tabular">{rs(p.totalIncome)}</td>
            </tr>
            <tr className="money-group">
              <th colSpan="2" scope="colgroup">
                Cost
              </th>
            </tr>
            {p.costs.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td className="tabular">{rs(r.rs)}</td>
              </tr>
            ))}
            <tr className="money-total">
              <th scope="row">Total cost</th>
              <td className="tabular">{rs(p.totalCost)}</td>
            </tr>
            <tr className="money-total">
              <th scope="row">{surplus ? 'Surplus' : 'Loss'}</th>
              <td className="tabular">{rs(Math.abs(p.surplus))}</td>
            </tr>
          </tbody>
        </table>
      </details>
    </section>
  );
}
