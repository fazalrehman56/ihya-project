import {
  JourneyCollect,
  JourneyConfirm,
  JourneyDrop,
  JourneyRecycle,
  JourneyScan,
} from '../../components/art/HomeArt.jsx';

const STEPS = [
  { Art: JourneyScan, title: '1. Scan', text: 'Scan the QR code on an IHYA bin.' },
  { Art: JourneyDrop, title: '2. Drop', text: 'Get a drop ID and pending points.' },
  { Art: JourneyCollect, title: '3. Collect', text: 'A collector picks up and weighs the bag.' },
  { Art: JourneyConfirm, title: '4. Confirm', text: 'A recycler accepts it. The points are yours.' },
  { Art: JourneyRecycle, title: '5. Recycle', text: 'The plastic can become polyester thread.' },
];

export default function HowItWorks() {
  return (
    <section id="how" className="sec cyan">
      <div className="w stack-48">
        <h2 className="narrow">Follow your bottle from hand to thread</h2>
        <ol className="journey">
          {STEPS.map(({ Art, title, text }) => (
            <li key={title}>
              <Art />
              <div className="journey-text">
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
