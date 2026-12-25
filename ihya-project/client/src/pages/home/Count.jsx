import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/** A number that counts up once when it is first seen. */
export default function Count({ value, prefix = '', suffix = '' }) {
  const ref = useRef(null);
  const text = (n) => `${prefix}${Math.round(n).toLocaleString('en-US')}${suffix}`;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!value || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const n = { now: 0 };
    el.textContent = text(0);
    const tween = gsap.to(n, {
      now: value,
      duration: 1.6,
      ease: 'power3.out',
      onUpdate: () => {
        el.textContent = text(n.now);
      },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      el.textContent = text(value);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span ref={ref} className="tabular">
      {text(value)}
    </span>
  );
}
