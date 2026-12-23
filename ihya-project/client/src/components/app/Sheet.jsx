import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons.jsx';

/** A panel that slides up from the bottom. Closes with Escape or the backdrop. */
export default function Sheet({ title, onClose, children }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement;
    panel.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') close.current();
      if (e.key !== 'Tab' || !panel.current) return;
      // Keep keyboard focus inside the panel while it is open.
      const items = [...panel.current.querySelectorAll('button, a[href], input, textarea, select')].filter((el) => !el.disabled);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, []); // runs once: focus moves in on open and back out on close

  return (
    <div className="sheet-wrap">
      <button type="button" className="sheet-backdrop" aria-label="Close" onClick={onClose} tabIndex={-1} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={panel}>
        <div className="sheet-head">
          <h2>{title}</h2>
          <button type="button" className="round-btn round-btn-grey" aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
