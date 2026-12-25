import { useId } from 'react';
import { Link } from 'react-router-dom';
import { getSessionNow } from '../../services/api.js';

// The ridged edge of a bottle cap, seen from above.
const RIDGES = 44;
const EDGE = Array.from({ length: RIDGES * 4 }, (_, i) => {
  const angle = (i / (RIDGES * 4)) * Math.PI * 2;
  const r = i % 4 < 2 ? 98 : 93.5;
  return `${(100 + r * Math.cos(angle)).toFixed(2)},${(100 + r * Math.sin(angle)).toFixed(2)}`;
}).join(' ');

export default function CapButton({ className = '' }) {
  const id = useId();
  const user = getSessionNow();
  return (
    <Link
      className={`cap ${className}`}
      data-magnet=""
      to={user ? user.home : '/signin?mode=signup'}
      aria-label={user ? 'Open app' : 'Start earning'}
    >
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <polygon points={EDGE} className="cap-edge" />
        <circle cx="100" cy="100" r="84" className="cap-top" />
        <g className="cap-text">
          <path id={id} d="M100 100m-62 0a62 62 0 1 1 124 0a62 62 0 1 1 -124 0" fill="none" />
          <text>
            <textPath href={`#${id}`} textLength="380" lengthAdjust="spacing">
              Start earning • Start earning •
            </textPath>
          </text>
        </g>
        <path d="M76 100h48m-19-19 19 19-19 19" className="cap-arrow" />
      </svg>
    </Link>
  );
}
