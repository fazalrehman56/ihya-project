import { Link } from 'react-router-dom';
import { getSessionNow } from '../../services/api.js';
import CapButton from './CapButton.jsx';
import Marquee from './Marquee.jsx';

const NAV = [
  ['#problem', 'The problem'],
  ['#how', 'How it works'],
  ['#rewards', 'Rewards'],
  ['#impact', 'Impact'],
  ['#partners', 'Partners'],
  ['#faq', 'FAQ'],
];

export default function Hero() {
  const user = getSessionNow();
  return (
    <div className="hero">
      <header className="w hero-header">
        <a className="wordmark" href="#top">
          IHYA <span lang="ur">احیا</span>
        </a>
        <nav className="hero-nav" aria-label="Sections">
          {NAV.map(([href, label]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
        {user ? (
          <Link className="btn btn-sm btn-line" to={user.home}>
            Open app
          </Link>
        ) : (
          <Link className="btn btn-sm btn-line" to="/signin">
            Sign in
          </Link>
        )}
      </header>

      <div id="top" className="hero-stage">
        <h1 className="visually-hidden">Drop a bottle. Earn points.</h1>
        <Marquee className="hero-words" words={['Drop a bottle', 'Earn points']} />
        <div className="hero-bottle">
          <div className="hero-tilt">
            <img
              src="/home/bottle.webp"
              width="2000"
              height="1125"
              alt="An empty IHYA bottle floating in the sky with pink thread looped around it"
              fetchPriority="high"
            />
          </div>
        </div>
      </div>

      <p className="w hero-sub hero-ui">
        <span>Return empty PET bottles on campus, get canteen rewards, and see where they go.</span>
      </p>
      <div className="w hero-foot hero-ui">
        <CapButton />
        <a className="scroll-down" href="#problem">
          Scroll down
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="19" />
            <path d="M20 12v16m-6-6 6 6 6-6" />
          </svg>
        </a>
      </div>
    </div>
  );
}
