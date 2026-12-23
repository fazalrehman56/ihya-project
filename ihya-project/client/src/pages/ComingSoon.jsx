import { Link, useLocation, useNavigate } from 'react-router-dom';
import useSession from '../hooks/useSession.js';
import { signOut } from '../services/api.js';
import './simple.css';

// Temporary page for screens that are built in the next steps.
export default function ComingSoon() {
  const { pathname } = useLocation();
  const user = useSession();
  const navigate = useNavigate();
  return (
    <main className="simple">
      <p className="simple-tag">Demo build in progress</p>
      <h1>This screen comes next</h1>
      <p>
        The page <b>{pathname}</b> is part of the next build step.
      </p>
      <Link className="simple-btn" to="/">
        Back to the homepage
      </Link>
      {user && (
        <button
          type="button"
          className="simple-btn simple-btn-line"
          onClick={async () => {
            await signOut();
            navigate('/signin');
          }}
        >
          Sign out ({user.email})
        </button>
      )}
    </main>
  );
}
