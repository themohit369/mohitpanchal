import { useEffect, useState } from 'react';

/** Duo Studio-style intro: blank off-white stage, then huge condensed
 *  uppercase letters rise from behind line masks, staggered left to
 *  right. "Mohit" cycles colour every 0.1s. No counter, no bar. */
export function IntroLoader() {
  const [percent, setPercent] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(
    () => typeof window !== 'undefined' && sessionStorage.getItem('mp-intro-seen') === '1',
  );

  useEffect(() => {
    const start = performance.now();
    const tick = window.setInterval(() => {
      const p = Math.min(100, Math.round(((performance.now() - start) / 1500) * 100));
      setPercent(p);
      if (p >= 100) window.clearInterval(tick);
    }, 30);
    const leave = window.setTimeout(() => setLeaving(true), 1500);
    const done = window.setTimeout(() => {
      sessionStorage.setItem('mp-intro-seen', '1');
      setGone(true);
    }, 1900);
    return () => {
      window.clearInterval(tick);
      window.clearTimeout(leave);
      window.clearTimeout(done);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 intro-loader-bg transition-opacity duration-400 ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <p className="intro-loader-text text-center uppercase">
        <span className="block overflow-hidden whitespace-nowrap pb-[0.08em] -mb-[0.08em]">
          {"Hey, I'm ".split('').map((ch, i) => (
            <span key={i} className="intro-letter inline-block" style={{ animationDelay: `${80 + i * 25}ms` }}>
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
          {'Mohit.'.split('').map((ch, i) => (
            <span
              key={i}
              className="intro-letter inline-block"
              style={{ animationDelay: `${300 + i * 25}ms` }}
            >
              {ch}
            </span>
          ))}
        </span>
      </p>
      <div className="flex flex-col items-center gap-3">
        <div className="h-[2px] w-40 overflow-hidden bg-black/10 dark:bg-white/15">
          <div
            className="h-full bg-current transition-[width] duration-100 ease-linear"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="font-mono-tabular text-xs tracking-[0.25em] opacity-50">
          {percent}%
        </p>
      </div>
    </div>
  );
}
