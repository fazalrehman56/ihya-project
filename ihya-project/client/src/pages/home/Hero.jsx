import { Link } from 'react-router-dom';
import { HeroBottle } from '../../components/art/HomeArt.jsx';
import { getSessionNow } from '../../services/api.js';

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
          <Link className="btn btn-sm btn-line-cream" to={user.home}>
            Open app
          </Link>
        ) : (
          <Link className="btn btn-sm btn-line-cream" to="/signin">
            Sign in
          </Link>
        )}
      </header>
      <div id="top" className="w hero-body">
        <div className="hero-copy">
          <h1>
            Drop a bottle.
            <br />
            Earn points.
          </h1>
          <p className="hero-sub">Return empty PET bottles on campus, get canteen rewards, and see where they go.</p>
          <div className="hero-actions">
            <Link className="btn btn-pink" to={user ? user.home : '/signin?mode=signup'}>
              Start earning
            </Link>
            <a className="btn btn-line-cream" href="#how">
              See how it works
            </a>
          </div>
        </div>
        <div className="hero-art-wrap">
          <HeroBottle />
        </div>
      </div>
    </div>
  );
}
