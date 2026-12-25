import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * All homepage motion. Elements opt in with data attributes:
 *   data-lines    heading that rises line by line
 *   data-type     short text that types itself in
 *   data-marquee  moving words that speed up while scrolling
 *   data-grow     bar that grows from the left
 *   data-magnet   moves slightly towards the mouse
 * Nothing here runs when the visitor asks for reduced motion.
 */
export default function useHomeMotion(rootRef) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    const mm = gsap.matchMedia(root);

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const all = (selector) => gsap.utils.toArray(root.querySelectorAll(selector));
      const cleanups = [];

      /* Smooth scrolling */
      const lenis = new Lenis({ anchors: true });
      const raf = (time) => lenis.raf(time * 1000);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      cleanups.push(() => {
        gsap.ticker.remove(raf);
        lenis.destroy();
      });

      /* Moving words */
      const loops = all('[data-marquee]').map((track) =>
        gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration: 42, ease: 'none', repeat: -1 }),
      );
      let boost = 0;
      lenis.on('scroll', ({ velocity }) => {
        boost = Math.min(9, Math.abs(velocity) * 0.22);
      });
      const speed = () => {
        boost *= 0.94;
        loops.forEach((loop) => loop.timeScale(1 + boost));
      };
      gsap.ticker.add(speed);
      cleanups.push(() => gsap.ticker.remove(speed));

      /* Hero: the bottle sinks and turns while the next section slides over it */
      gsap
        .timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=100%', scrub: 0.6 },
        })
        .to('.hero-bottle', { yPercent: 16, rotation: 9, scale: 1.12 }, 0)
        .to('.hero-words', { yPercent: -70 }, 0)
        .to('.hero-ui', { autoAlpha: 0, duration: 0.45 }, 0);
      gsap.from('.hero-bottle img', { yPercent: -110, rotation: -14, duration: 1.7, ease: 'power3.out' });
      gsap.from('.hero-words', { autoAlpha: 0, duration: 1.2, delay: 0.3 });

      /* Headings and typed text */
      all('[data-lines]').forEach((el) => {
        SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (split) =>
            gsap.from(split.lines, {
              yPercent: 110,
              duration: 1.1,
              ease: 'power4.out',
              stagger: 0.12,
              scrollTrigger: { trigger: el, start: 'top 84%', once: true },
            }),
        });
      });
      all('[data-type]').forEach((el) => {
        SplitText.create(el, {
          type: 'words,chars',
          autoSplit: true,
          onSplit: (split) =>
            gsap.from(split.chars, {
              autoAlpha: 0,
              duration: 0.01,
              stagger: { amount: Math.min(1.8, split.chars.length * 0.012) },
              scrollTrigger: { trigger: el, start: 'top 86%', once: true },
            }),
        });
      });

      /* The blue panel opens sideways, the bin rises in front of it */
      gsap.fromTo(
        '.panel-bg',
        { clipPath: 'inset(0% 72% 0% 0% round 24px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 24px)',
          ease: 'none',
          scrollTrigger: { trigger: '.panel', start: 'top 88%', end: 'top 35%', scrub: 0.5 },
        },
      );
      gsap.fromTo(
        '.panel-pic img',
        { yPercent: 16, rotation: 3 },
        {
          yPercent: -5,
          rotation: -1.5,
          ease: 'none',
          scrollTrigger: { trigger: '.panel', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        },
      );

      /* Bars */
      all('[data-grow]').forEach((el) => {
        gsap.from(el, {
          scaleX: 0,
          transformOrigin: '0 50%',
          duration: 1.3,
          delay: Number(el.dataset.grow) || 0,
          ease: 'power3.inOut',
          scrollTrigger: { trigger: el.parentElement, start: 'top 86%', once: true },
        });
      });

      /* Step cards come in as a staircase and line up */
      all('.step').forEach((el, i) => {
        gsap.from(el, {
          x: () => window.innerWidth * (0.06 + i * 0.11),
          ease: 'none',
          scrollTrigger: {
            trigger: '.step-list',
            start: 'top 95%',
            end: 'top 28%',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      });

      /* Photos drift inside their frames */
      all('[data-drift] img').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -7, scale: 1.16 },
          {
            yPercent: 7,
            scale: 1.16,
            ease: 'none',
            scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      });

      gsap.from('.voucher', {
        rotation: 7,
        y: 140,
        ease: 'none',
        scrollTrigger: { trigger: '.voucher', start: 'top bottom', end: 'top 45%', scrub: 0.6 },
      });
      gsap.from('.ticks .on', {
        scaleX: 0,
        transformOrigin: '0 50%',
        duration: 0.3,
        stagger: 0.13,
        scrollTrigger: { trigger: '.ticks', start: 'top 85%', once: true },
      });
      gsap.fromTo(
        '.stamps',
        { '--line-fill': 0 },
        {
          '--line-fill': 1,
          ease: 'none',
          scrollTrigger: { trigger: '.stamps', start: 'top 75%', end: 'bottom 55%', scrub: 0.4 },
        },
      );

      /* Page height can change when the demo data arrives */
      let timer;
      let height = 0;
      const watcher = new ResizeObserver(() => {
        const next = Math.round(root.getBoundingClientRect().height);
        if (Math.abs(next - height) < 4) return;
        height = next;
        clearTimeout(timer);
        timer = setTimeout(() => ScrollTrigger.refresh(), 200);
      });
      watcher.observe(root);
      cleanups.push(() => {
        clearTimeout(timer);
        watcher.disconnect();
      });

      return () => cleanups.forEach((fn) => fn());
    });

    /* Mouse only: tilt, magnets and the round cursor */
    mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const dot = root.querySelector('.cursor');
      const xTo = gsap.quickTo(dot, 'x', { duration: 0.35, ease: 'power3' });
      const yTo = gsap.quickTo(dot, 'y', { duration: 0.35, ease: 'power3' });
      const tiltX = gsap.quickTo('.hero-tilt', 'x', { duration: 1.1, ease: 'power3' });
      const tiltY = gsap.quickTo('.hero-tilt', 'y', { duration: 1.1, ease: 'power3' });
      const tiltR = gsap.quickTo('.hero-tilt', 'rotation', { duration: 1.1, ease: 'power3' });
      const magnets = [...root.querySelectorAll('[data-magnet]')].map((el) => ({
        el,
        x: gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' }),
      }));

      const move = (e) => {
        xTo(e.clientX);
        yTo(e.clientY);
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        tiltX(nx * 46);
        tiltY(ny * 26);
        tiltR(nx * 5);
        magnets.forEach(({ el, x, y }) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          const near = Math.hypot(dx, dy) < r.width * 0.85;
          x(near ? dx * 0.22 : 0);
          y(near ? dy * 0.22 : 0);
        });
        dot.classList.add('is-on');
        dot.classList.toggle('is-link', Boolean(e.target.closest?.('a, button, summary, .step')));
      };
      const leave = () => dot.classList.remove('is-on');

      /* The cursor stretches while the page is moving */
      let last = window.scrollY;
      let stretch = 0;
      const pull = () => {
        const now = window.scrollY;
        stretch += (Math.min(1, Math.abs(now - last) / 45) - stretch) * 0.18;
        last = now;
        dot.style.setProperty('--stretch', stretch.toFixed(3));
      };
      window.addEventListener('pointermove', move);
      document.documentElement.addEventListener('pointerleave', leave);
      gsap.ticker.add(pull);
      return () => {
        window.removeEventListener('pointermove', move);
        document.documentElement.removeEventListener('pointerleave', leave);
        gsap.ticker.remove(pull);
      };
    });

    return () => mm.revert();
  }, [rootRef]);
}
