import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Opens each new page at the top, unless the link points to a #section. */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}
