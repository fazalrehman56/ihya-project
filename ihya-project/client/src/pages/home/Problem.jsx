import { BinScene } from '../../components/art/HomeArt.jsx';

export default function Problem() {
  return (
    <section className="sec">
      <div className="w split">
        <div className="split-art">
          <BinScene />
        </div>
        <div className="split-copy">
          <h2>The bin was full. Or it wasn’t there.</h2>
          <p className="lead">
            Most people don’t want to litter. They just can’t find a good place for an empty bottle, and nobody tells
            them what happened to it. By some estimates, that bottle can last up to 450 years.
          </p>
        </div>
      </div>
    </section>
  );
}
