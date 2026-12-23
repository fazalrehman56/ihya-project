// Ring of ten bottles: one filled for every 10 points toward the next voucher.
const COUNT = 10;
const R = 116;

export default function BottleRing({ filled, children }) {
  return (
    <div className="ring">
      <svg role="img" aria-label={`${filled} of ten bottles filled`} viewBox="0 0 300 300">
        <circle cx="150" cy="150" r="78" fill="#E8F0D0" />
        {Array.from({ length: COUNT }, (_, i) => {
          const angle = (i * 360) / COUNT;
          const rad = (angle * Math.PI) / 180;
          const cx = 150 + R * Math.sin(rad);
          const cy = 150 - R * Math.cos(rad);
          return (
            <use
              key={i}
              href="#mini"
              x={(cx - 17).toFixed(1)}
              y={(cy - 23).toFixed(1)}
              width="34"
              height="45.9"
              color={i < filled ? '#012D1D' : '#D5DCD6'}
              className={i < filled ? 'ring-on' : undefined}
              transform={`rotate(${angle} ${cx.toFixed(1)} ${cy.toFixed(1)})`}
            />
          );
        })}
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}
