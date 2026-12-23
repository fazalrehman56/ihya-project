import { Link, Navigate } from 'react-router-dom';
import { AppScreen } from '../../components/app/AppShell.jsx';
import useSession from '../../hooks/useSession.js';
import './auth.css';
import usePageTitle from '../../hooks/usePageTitle.js';

// 20 small bottles around the big one. Every fourth is dark green.
const RING = Array.from({ length: 20 }, (_, i) => {
  const angle = 90 + i * 18;
  const rad = (angle * Math.PI) / 180;
  return { angle, cx: 195 + 158 * Math.sin(rad), cy: 190 - 158 * Math.cos(rad), dark: i % 4 === 0 };
});

export default function Welcome() {
  usePageTitle("Welcome: IHYA");
  const user = useSession();
  if (user) return <Navigate to={user.home} replace />;
  return (
    <AppScreen className="welcome">
      <div className="auth-top">
        <div className="auth-brand">
          IHYA <span lang="ur">احیا</span>
        </div>
        <Link className="skip" to="/">
          Skip
        </Link>
      </div>
      <svg className="welcome-art" role="img" aria-label="A plastic bottle circled by small bottles" viewBox="0 0 390 390">
        <circle cx="195" cy="190" r="128" fill="#E8F0D0" />
        {RING.map((b, i) => (
          <use
            key={i}
            href="#mini"
            x={(b.cx - 9).toFixed(1)}
            y={(b.cy - 12).toFixed(1)}
            width="18"
            height="24.3"
            color={b.dark ? '#012D1D' : '#D3DC6B'}
            transform={`rotate(${b.angle} ${b.cx.toFixed(1)} ${b.cy.toFixed(1)})`}
          />
        ))}
        <use href="#bot" x="146" y="42" width="98" height="288" transform="rotate(10 195 190)" />
      </svg>
      <div className="welcome-copy">
        <h1>
          Drop a bottle.
          <br />
          Earn points.
        </h1>
        <p className="muted">Return empty bottles on campus and get canteen discounts.</p>
      </div>
      <div className="bottom-actions">
        <Link className="a-btn" to="/signin?mode=signup">
          Get started
        </Link>
        <Link className="text-link" to="/signin">
          I already have an account
        </Link>
      </div>
    </AppScreen>
  );
}
