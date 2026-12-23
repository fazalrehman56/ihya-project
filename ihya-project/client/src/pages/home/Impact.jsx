// Campus totals come from the demo data through api.js.
const STAMPS = [
  { word: 'Deposited', kind: 'deposited', text: 'You put it in the bin.' },
  { word: 'Collected', kind: 'collected', text: 'The bag was picked up and weighed.' },
  { word: 'Accepted', kind: 'accepted', text: 'A recycler checked it and took it.' },
  { word: 'Processed', kind: 'processed', text: 'Now we can call it recycled.' },
];

export default function Impact({ stats }) {
  const s = stats.data;
  const show = (fn) => (s ? fn(s) : '…');
  return (
    <section id="impact" className="sec lime">
      <div className="w stack-48">
        <div className="stack-14">
          <h2 className="narrow-14">We only say recycled when it is</h2>
          <p className="lead">One campus, one month. Demo data, not real results.</p>
        </div>
        {stats.error && <p role="alert">We could not load the numbers. Refresh the page to try again.</p>}
        <div className="impact-nums" aria-busy={stats.loading}>
          <div>
            <div className="impact-big">{show((x) => x.bottles.toLocaleString('en-US'))}</div>
            <div className="impact-label">bottles returned</div>
          </div>
          <div>
            <div className="impact-mid">{show((x) => `${x.kg.toLocaleString('en-US')} kg`)}</div>
            <div className="impact-label">of PET plastic</div>
          </div>
          <div>
            <div className="impact-mid">{show((x) => x.bagsOf5kg)}</div>
            <div className="impact-label">bags of 5 kg</div>
          </div>
        </div>
        <div className="stamps">
          {STAMPS.map((st) => (
            <div key={st.word}>
              <div className={`stamp stamp-${st.kind}`}>{st.word}</div>
              <p>{st.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
