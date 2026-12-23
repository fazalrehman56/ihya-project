// Real, sourced numbers. Copied exactly from the design. Not demo data.
import { HundredBottles, Seabird, Turtle, Whale } from '../../components/art/HomeArt.jsx';

const FATES = [
  { n: 50, color: '#FBF7EE', title: 'Buried', text: 'Sent to landfill' },
  { n: 22, color: '#A5F3F5', title: 'Lost', text: 'Dumped, burned in the open, or left in nature and water' },
  { n: 19, color: '#A9C4B8', title: 'Burned', text: 'Sent to incinerators' },
  { n: 9, color: '#D3DC6B', title: 'Recycled', text: 'Actually made into something new' },
];

const ANIMALS = [
  { Art: Turtle, pct: 100, title: 'Sea turtles', text: 'All 7 species' },
  { Art: Whale, pct: 66, title: 'Marine mammals', text: '81 of 123 species, such as whales and seals' },
  { Art: Seabird, pct: 50, title: 'Seabirds', text: '203 of 406 species' },
];

export default function ProblemData() {
  return (
    <section id="problem" className="sec dark">
      <div className="w data-stack">
        <div className="split split-wide">
          <div className="split-art">
            <HundredBottles />
          </div>
          <div className="split-copy">
            <h2>If the world’s plastic waste were 100 bottles</h2>
            <p className="lead data-intro">Only nine would be recycled.</p>
            {FATES.map((f) => (
              <div className="fate" key={f.title}>
                <div className="fate-n" style={{ color: f.color }}>
                  {f.n}
                </div>
                <div>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="animals">
          <div>
            <h2 className="narrow">Sea animals pay for it</h2>
            <p className="lead animals-intro">Share of species found tangled in plastic and other sea litter, or eating it.</p>
          </div>
          <div className="animal-grid">
            {ANIMALS.map(({ Art, pct, title, text }) => (
              <div key={title}>
                <Art />
                <div className="animal-bar">
                  <div style={{ width: `${pct}%` }} />
                </div>
                <div className="animal-pct">{pct}%</div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="pk">
          <div className="pk-n">86%</div>
          <div className="pk-copy">
            <h2>of Pakistan’s plastic waste isn’t managed properly</h2>
            <p className="lead">That is out of nearly 2 million tonnes a year. IHYA starts with one bin on one campus.</p>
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
