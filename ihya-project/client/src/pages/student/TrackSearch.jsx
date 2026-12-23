import { NotFoundTrail } from './TrackPage.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';

/** /track with no ID: just the search box. */
export default function TrackSearch() {
  usePageTitle("Track a drop: IHYA");
  return <NotFoundTrail />;
}
