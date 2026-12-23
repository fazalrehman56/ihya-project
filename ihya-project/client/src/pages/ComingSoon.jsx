import { Link, useLocation } from 'react-router-dom';
import './simple.css';

// Temporary page for screens that are built in the next steps.
export default function ComingSoon() {
  const { pathname } = useLocation();
  return (
    <main className="simple">
      <p className="simple-tag">Demo build, step 2</p>
      <h1>This screen comes next</h1>
      <p>
        The page <b>{pathname}</b> is part of the next build step.
      </p>
      <Link className="simple-btn" to="/">
        Back to the homepage
      </Link>
    </main>
  );
}
