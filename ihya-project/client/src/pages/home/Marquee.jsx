/** Giant moving words. The two halves are the same, so the loop has no jump. */
export default function Marquee({ words, className = '' }) {
  return (
    <div className={`marquee ${className}`} aria-hidden="true">
      <div className="marquee-track" data-marquee="">
        {[0, 1, 2, 3].map((n) => (
          <span key={n}>
            {words.map((word) => (
              <span key={word}>{word}</span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
