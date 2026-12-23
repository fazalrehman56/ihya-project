import { Link } from 'react-router-dom';
import './simple.css';

export default function NotFound() {
  return (
    <main className="simple">
      <h1>We could not find this page</h1>
      <p>The link may be old or mistyped.</p>
      <Link className="simple-btn" to="/">
        Go to the homepage
      </Link>
    </main>
  );
}
