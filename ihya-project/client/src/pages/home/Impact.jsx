import Count from './Count.jsx';

// Campus totals come from the demo data through api.js.
const STAMPS = [
  { word: 'Deposited', text: 'You put it in the bin.' },
  { word: 'Collected', text: 'The bag was picked up and weighed.' },
  { word: 'Accepted', text: 'A recycler checked it and took it.' },
  { word: 'Processed', text: 'Now we can call it recycled.' },
];

export default function Impact({ stats }) {
  const s = stats.data;
  const show = (fn) => (s ? fn(s) : '…');
  return (
    <section id="impact" className="sec">
      <div className="w stack">
        <div className="head">
          <h2 data-lines="">
            We only say <em>recycled</em> when it is
          </h2>
          <p data-type="">One campus, one month. Demo data, not real results.</p>
        </div>
        {stats.error && <p role="alert">We could not load the numbers. Refresh the page to try again.</p>}
        <div className="impact-nums" aria-busy={stats.loading}>
          <div>
            <div className="impact-n">
              {show((x) => (
                <Count value={x.bottles} />
              ))}
            </div>
            <div className="impact-label">bottles returned</div>
          </div>
          <div>
            <div className="impact-n">
              {show((x) => (
                <Count value={x.kg} suffix=" kg" />
              ))}
            </div>
            <div className="impact-label">of PET plastic</div>
          </div>
          <div>
            <div className="impact-n">
              {show((x) => (
                <Count value={x.bagsOf5kg} />
              ))}
            </div>
            <div className="impact-label">bags of 5 kg</div>
          </div>
        </div>
        <div className="proof">
          <div className="frame" data-drift="">
            <img
              src="/home/thread.webp"
              width="1350"
              height="900"
              loading="lazy"
              alt="Three spools of thread standing next to an empty bottle"
            />
          </div>
          <ol className="stamps">
            {STAMPS.map((st) => (
              <li key={st.word}>
                <h3>{st.word}</h3>
                <p>{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
