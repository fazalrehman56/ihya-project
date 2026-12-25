import { useState } from 'react';

const STEPS = [
  { title: 'Scan', text: 'Scan the QR code on an IHYA bin.', alt: 'A scan line moving over the QR code on a bin' },
  { title: 'Drop', text: 'Get a drop ID and pending points.', alt: 'A bottle dropping into the bin' },
  { title: 'Collect', text: 'A collector picks up and weighs the bag.', alt: 'A clear bag full of bottles' },
  {
    title: 'Confirm',
    text: 'A recycler accepts it. The points are yours.',
    alt: 'The bag with a card that says Accepted',
  },
  { title: 'Recycle', text: 'The plastic can become polyester thread.', alt: 'A spool of pink thread' },
];

export default function HowItWorks() {
  const [open, setOpen] = useState(0);
  return (
    <section id="how" className="sec sec-tight">
      <div className="w">
        <div className="head">
          <h2 data-lines="">
            Follow your bottle <em>from hand to thread</em>
          </h2>
          <p data-type="">Five steps. You can see for yourself how far your bottle has travelled.</p>
        </div>
        <ol className="step-list">
          {STEPS.map((s, i) => (
            <li
              key={s.title}
              className={`step${open === i ? ' is-open' : ''}`}
              onPointerEnter={() => setOpen(i)}
              onClick={() => setOpen(i)}
            >
              <span className="step-n">0{i + 1}.</span>
              <div className="step-copy">
                <h3>{s.title}</h3>
                <div className="step-more">
                  <p>{s.text}</p>
                </div>
              </div>
              <img src={`/home/step-${i + 1}.webp`} width="840" height="560" loading="lazy" alt={s.alt} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
