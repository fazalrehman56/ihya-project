import Count from './Count.jsx';

// Real, sourced numbers. The sources are listed at the end of ProblemData.
const STATS = [
  { value: 86, suffix: '%', text: 'of Pakistan’s plastic waste isn’t managed properly' },
  { value: 2, prefix: 'Nearly ', suffix: 'M', text: 'tonnes of plastic waste in Pakistan, every year' },
  { value: 450, text: 'years one bottle can last, by some estimates' },
];

export default function Problem() {
  return (
    <section id="problem" className="sec dark slide-over">
      <div className="w">
        <div className="head">
          <h2 data-lines="">
            The bin was full. <em>Or it wasn’t there.</em>
          </h2>
          <p data-type="">
            Most people don’t want to litter. They just can’t find a good place for an empty bottle, and nobody tells
            them what happened to it.
          </p>
        </div>
        <div className="panel">
          <div className="panel-bg" />
          <dl className="panel-stats">
            {STATS.map((s) => (
              <div key={s.text}>
                <dt>
                  <Count value={s.value} prefix={s.prefix} suffix={s.suffix} />
                </dt>
                <dd>{s.text}</dd>
              </div>
            ))}
          </dl>
          <div className="panel-pic">
            <img
              src="/home/bin-cut.webp"
              width="1000"
              height="1000"
              loading="lazy"
              alt="A dark green IHYA bin with a QR code, and an empty bottle next to it"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
