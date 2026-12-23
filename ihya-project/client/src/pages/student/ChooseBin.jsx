import { Link } from 'react-router-dom';
import { AppScreen, ErrorCard, Loading, TopBar } from '../../components/app/AppShell.jsx';
import { ChevronIcon } from '../../components/app/Icons.jsx';
import useApiData from '../../hooks/useApiData.js';
import { getBins } from '../../services/api.js';
import './student.css';
import usePageTitle from '../../hooks/usePageTitle.js';

// The scan button opens this page. A real phone would scan the QR code on the bin;
// in the demo you choose the bin instead. Each bin's QR code links to /drop/<bin id>.
export default function ChooseBin() {
  usePageTitle("Choose a bin: IHYA");
  const bins = useApiData(getBins);
  return (
    <AppScreen nav>
      <TopBar back="/app" backLabel="Back to home" title="Scan a bin" sub="Or choose the bin in front of you" />
      <p className="muted small-15 note">
        Scan the QR code on the bin with your phone camera. In this demo, you can also choose the bin below.
      </p>
      {bins.loading && <Loading blocks={[260]} />}
      {bins.error && <ErrorCard error={bins.error} onRetry={bins.reload} />}
      {bins.data && (
        <div className="card list-card">
          <h2>IHYA bins</h2>
          {bins.data.map((b) => (
            <Link key={b.id} className="list-row" to={`/drop/${b.id}`}>
              <span className="list-main">
                <span className="list-title">{b.name}</span>
                <span className="muted small">{b.location}</span>
              </span>
              <ChevronIcon />
            </Link>
          ))}
        </div>
      )}
    </AppScreen>
  );
}
