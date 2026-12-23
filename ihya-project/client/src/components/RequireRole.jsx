import { Navigate, useLocation } from 'react-router-dom';
import useSession from '../hooks/useSession.js';

/**
 * Shows the page only to the right role.
 * Not signed in: go to sign in, then come back here.
 * Wrong role: go to your own home page.
 * (The api.js functions check the role again. Hiding a page is not enough.)
 */
export default function RequireRole({ role, children }) {
  const user = useSession();
  const location = useLocation();
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/signin?next=${next}`} replace />;
  }
  const roles = Array.isArray(role) ? role : [role];
  if (!roles.includes(user.role)) return <Navigate to={user.home} replace />;
  return children;
}
