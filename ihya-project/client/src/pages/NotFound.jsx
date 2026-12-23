import { Link } from 'react-router-dom';
import usePageTitle from '../hooks/usePageTitle.js';
import useSession from '../hooks/useSession.js';
import './simple.css';

export default function NotFound() {
  usePageTitle('Page not found: IHYA');
  const user = useSession();
  return (
    <main className="simple">
      <p className="simple-tag">Error 404</p>
      <h1>Page not found</h1>
      <p>We could not find this page. The link may be old or mistyped.</p>
      <div className="simple-actions">
        <Link className="simple-btn" to="/">
          Go to the homepage
        </Link>
        {user && (
          <Link className="simple-btn simple-btn-line" to={user.home}>
            Open my {user.role === 'student' ? 'app' : 'work'} page
          </Link>
        )}
      </div>
    </main>
  );
}
