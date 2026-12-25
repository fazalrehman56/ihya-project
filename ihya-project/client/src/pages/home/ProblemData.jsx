import Count from './Count.jsx';

// Real, sourced numbers. Not demo data.
const FATES = [
  { n: 50, key: 'buried', title: 'Buried', text: 'Sent to landfill' },
  { n: 22, key: 'lost', title: 'Lost', text: 'Dumped, burned in the open, or left in nature and water' },
  { n: 19, key: 'burned', title: 'Burned', text: 'Sent to incinerators' },
  { n: 9, key: 'recycled', title: 'Recycled', text: 'Made into something new' },
];

const ANIMALS = [
  { pct: 100, title: 'Sea turtles', text: 'All 7 species' },
  { pct: 66, title: 'Marine mammals', text: '81 of 123 species, such as whales and seals' },
  { pct: 50, title: 'Seabirds', text: '203 of 406 species' },
];

export default function ProblemData() {
  return (
    <section className="sec">
      <div className="w">
        <h2 data-lines="" className="wide">
          If the world’s plastic waste were 100 bottles, <em>only nine</em> would be recycled.
        </h2>
        <ul className="fates">
          {FATES.map((f, i) => (
            <li key={f.key} className={`fate fate-${f.key}`} style={{ '--n': f.n }}>
              <span className="fate-bar" aria-hidden="true" data-grow={i * 0.25} />
              <span className="fate-n">
                <Count value={f.n} />
              </span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </li>
          ))}
        </ul>

        <div className="animals">
          <figure>
            <div className="frame" data-drift="">
              <img
                src="/home/river.webp"
                width="1600"
                height="900"
                loading="lazy"
                alt="Plastic bottles piled beside a fast river"
              />
            </div>
            <figcaption>Plastic waste beside a river. Stock photo.</figcaption>
          </figure>
          <div>
            <h2 data-lines="">
              Sea animals <em>pay for it</em>
            </h2>
            <p>Share of species found tangled in plastic and other sea litter, or eating it.</p>
            <ul className="animal-list">
              {ANIMALS.map((a) => (
                <li key={a.title}>
                  <div>
                    <h3>{a.title}</h3>
                    <p>{a.text}</p>
                  </div>
                  <span className="animal-pct">
                    <Count value={a.pct} suffix="%" />
                  </span>
                  <span className="animal-bar" aria-hidden="true">
                    <span style={{ width: `${a.pct}%` }} data-grow="0" />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="sources">
          Sources:{' '}
          <a
            href="https://www.oecd.org/en/about/news/press-releases/2022/02/plastic-pollution-is-growing-relentlessly-as-waste-management-and-recycling-fall-short.html"
            target="_blank"
            rel="noreferrer"
          >
            OECD, 2022
          </a>{' '}
          (all plastic, 2019 data).{' '}
          <a href="https://link.springer.com/chapter/10.1007/978-3-319-16510-3_4" target="_blank" rel="noreferrer">
            Kühn and others, 2015
          </a>{' '}
          (sea animals).{' '}
          <a href="https://www.dawn.com/news/1915768" target="_blank" rel="noreferrer">
            WWF-Pakistan, in Dawn, 2025
          </a>
          .
        </p>
      </div>
    </section>
  );
}
