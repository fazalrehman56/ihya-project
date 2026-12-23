import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getNotifications, subscribe } from '../../services/api.js';
import { CloseIcon } from './Icons.jsx';

const SHOW_MS = 7000;
const KIND = { accepted: 'Points confirmed', rejected: 'Bag rejected', processed: 'Recycled', collected: 'Collected' };

/**
 * Shows a short message when one of the student's bags changes while the app is open,
 * for example when a recycler in another tab accepts or rejects it.
 */
export default function StudentToasts() {
  const [toasts, setToasts] = useState([]);
  const known = useRef(null); // ids we have already seen

  useEffect(() => {
    let alive = true;
    async function check() {
      let items;
      try {
        items = await getNotifications();
      } catch {
        return; // signed out, for example
      }
      if (!alive) return;
      if (known.current === null) {
        known.current = new Set(items.map((n) => n.id));
        return;
      }
      const fresh = items.filter((n) => !known.current.has(n.id));
      fresh.forEach((n) => known.current.add(n.id));
      if (!fresh.length) return;
      setToasts((t) => [...fresh.map((n) => ({ ...n, key: `${n.id}-${Date.now()}` })), ...t].slice(0, 3));
      fresh.forEach((n) =>
        setTimeout(() => alive && setToasts((t) => t.filter((x) => x.id !== n.id)), SHOW_MS),
      );
    }
    check();
    const off = subscribe(check);
    return () => {
      alive = false;
      off();
    };
  }, []);

  if (!toasts.length) return null;
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((n) => (
        <div key={n.key} className={`toast toast-${n.status}`} role="status">
          <span className="toast-text">
            <span className="toast-kind">{KIND[n.status]}</span>
            {n.text}{' '}
            <Link to={`/track/${n.dropId}`} state={{ from: '/app/drops' }}>
              See trail
            </Link>
          </span>
          <button type="button" aria-label="Close" onClick={() => setToasts((t) => t.filter((x) => x.key !== n.key))}>
            <CloseIcon />
          </button>
        </div>
      ))}
    </div>
  );
}
