import React, { useEffect, useRef, useState } from 'react';
import { usePortfolioState } from '../hooks/usePortfolioState';
import { gsap, SMOOTH_EASE } from '../lib/motion';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'header' | 'footer';
}

/**
 * GSAP ScrollTrigger reveal: blur-fade + rise, once, smooth expo settle.
 * Lenis drives ScrollTrigger via gsap.ticker in usePortfolioState.
 */
export function Reveal({
  children,
  delay = 0,
  y = 16,
  className = '',
  as: Tag = 'div',
}: RevealProps) {
  const { wcag } = usePortfolioState();
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (wcag.reducedMotion) return;
    const el = ref.current;
    if (!el) return;
    // Refresh / return within the session: above-fold content stays put
    // (no replay = no "double refresh" feel). Below-fold still reveals.
    const visited = sessionStorage.getItem('mp-visited') === '1';
    const inView = el.getBoundingClientRect().top < window.innerHeight;
    if (visited && inView) return;
    // First visit: intro loader covers ~1.5s, so hero reveals wait for it
    // instead of animating unseen behind the loader then appearing again.
    const introWait =
      !visited && inView && sessionStorage.getItem('mp-intro-seen') !== '1' ? 1.55 : 0;
    const tween = gsap.fromTo(
      el,
      { opacity: 0, y, filter: 'blur(6px)' },
      {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
        duration: 0.72,
        delay: introWait + delay / 1000,
        ease: SMOOTH_EASE,
        clearProps: 'filter,willChange',
        scrollTrigger: {
          trigger: el,
          start: 'top 92%',
          once: true,
        },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(el, { clearProps: 'opacity,transform,filter' });
    };
  }, [wcag.reducedMotion, delay, y]);

  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}

interface RevealLinesProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: 'h1' | 'h2' | 'h3';
  dataSpec?: string;
}

/** GSAP hero headline timeline: masked lines rise with stagger. */
export function RevealLines({
  lines,
  className = '',
  lineClassName = '',
  as: Tag = 'h1',
  dataSpec,
}: RevealLinesProps) {
  const { wcag } = usePortfolioState();
  const ref = useRef<HTMLElement | null>(null);
  const [settled, setSettled] = useState(wcag.reducedMotion);

  useEffect(() => {
    if (wcag.reducedMotion) {
      setSettled(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    // Refresh within session: headline stable, no replay.
    if (sessionStorage.getItem('mp-visited') === '1') {
      setSettled(true);
      return;
    }
    const targets = el.querySelectorAll('[data-reveal-line]');
    const introWait = sessionStorage.getItem('mp-intro-seen') !== '1' ? 1.55 : 0;
    const tl = gsap.timeline({
      delay: introWait,
      defaults: { ease: SMOOTH_EASE },
      onComplete: () => setSettled(true),
    });
    tl.fromTo(
      targets,
      { yPercent: 108, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.07 },
    );
    return () => {
      tl.kill();
      gsap.set(targets, { clearProps: 'opacity,transform' });
    };
  }, [wcag.reducedMotion]);

  return (
    <Tag ref={ref as never} className={className} data-spec={dataSpec}>
      {lines.map((line, i) => (
        <span
          key={line + i}
          className={`block py-[0.12em] -my-[0.12em] px-[0.04em] -mx-[0.04em] ${
            settled ? 'overflow-visible' : 'overflow-hidden'
          }`}
        >
          <span data-reveal-line className={`block ${lineClassName}`}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
