import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import usePageTitle from '../../hooks/usePageTitle.js';
import useApiData from '../../hooks/useApiData.js';
import { dropLinkFor, getBin } from '../../services/api.js';
import './print.css';

/**
 * A clean A4 sign for one bin: logo, bin name, a large QR code and one line.
 * The QR opens this bin's drop page on whatever address the site runs.
 * Only the white sheet is printed; the buttons above it are hidden in print.
 */
export default function PrintQr() {
  const { binId } = useParams();
  const { data: bin, error, loading } = useApiData(() => getBin(binId), [binId]);
  const [svg, setSvg] = useState(null);
  const [qrError, setQrError] = useState(null);
  usePageTitle(bin ? `QR for ${bin.name}: IHYA` : 'Print QR: IHYA');

  const link = dropLinkFor(binId);
  useEffect(() => {
    if (!bin) return undefined;
    let alive = true;
    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toString(link, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#012D1D', light: '#FFFFFF' } }),
      )
      .then((s) => alive && setSvg(s))
      .catch(() => alive && setQrError('The QR code could not be made. Refresh the page and try again.'));
    return () => {
      alive = false;
    };
  }, [bin, link]);

  return (
    <div className="print-page">
      <div className="print-tools">
        <Link to="/admin" className="print-btn print-btn-line">
          Back to admin
        </Link>
        <button type="button" className="print-btn" onClick={() => window.print()} disabled={!svg}>
          Print
        </button>
      </div>

      {loading && (
        <p className="print-status" role="status">
          Loading…
        </p>
      )}
      {error && (
        <div className="print-status" role="alert">
          <p>{error.message}</p>
        </div>
      )}
      {qrError && (
        <p className="print-status" role="alert">
          {qrError}
        </p>
      )}

      {bin && (
        <article className="a4" aria-label={`QR sign for ${bin.name}`}>
          <div className="a4-logo">
            IHYA <span lang="ur">احیا</span>
          </div>
          <h1 className="a4-bin">{bin.name}</h1>
          <div className="a4-qr">
            {svg ? (
              <div
                className="a4-qr-code"
                role="img"
                aria-label={`QR code. It opens the drop page for ${bin.name}.`}
                data-link={link}
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            ) : (
              <div className="a4-qr-wait" aria-hidden="true" />
            )}
          </div>
          <p className="a4-line">Scan. Drop. Earn points.</p>
        </article>
      )}
    </div>
  );
}
