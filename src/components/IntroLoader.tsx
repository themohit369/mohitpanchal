import { useEffect, useState } from 'react';

const MOHIT_COLORS = [
  '#d72424', '#006bff', '#17a34a', '#f5a623',
  '#7928ca', '#ff0080', '#00b8a9', '#171717',
];

/** Intro loader: "Hey, I'm Mohit." — Mohit cycles colour every 0.1s.
 *  Normal timing: shows briefly on first load, then fades out. */
export function IntroLoader() {
  const [colorIdx, setColorIdx] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const cycle = window.setInterval(
      () => setColorIdx((i) => (i + 1) % MOHIT_COLORS.length),
      100,
    );
    const leave = window.setTimeout(() => setLeaving(true), 1100);
    const done = window.setTimeout(() => setGone(true), 1500);
    return () => {
      window.clearInterval(cycle);
      window.clearTimeout(leave);
      window.clearTimeout(done);
    };
  }, []);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[200] flex items-center justify-center bg-[var(--bg-canvas)] transition-opacity duration-400 ${
        leaving ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <p className="font-display text-4xl font-medium tracking-[-0.02em] text-[var(--ink-primary)] sm:text-5xl">
        Hey, I&rsquo;m{' '}
        <span style={{ color: MOHIT_COLORS[colorIdx] }}>Mohit.</span>
      </p>
    </div>
  );
}
