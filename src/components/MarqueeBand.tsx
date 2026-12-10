import { useEffect, useRef } from 'react';
import { usePortfolioState } from '../hooks/usePortfolioState';

interface MarqueeBandProps {
  text: string;
  separator?: string;
  repeatCount?: number;
  className?: string;
  href?: string;
  ariaLabel?: string;
  baseSpeedPx?: number;
  hoverSpeedPx?: number;
}

export function MarqueeBand({
  text,
  separator = '•',
  repeatCount = 6,
  className = '',
  href,
  ariaLabel,
  baseSpeedPx = 68,
  hoverSpeedPx = 16,
}: MarqueeBandProps) {
  const { wcag } = usePortfolioState();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const halfRef = useRef<HTMLDivElement | null>(null);
  const hoveredRef = useRef(false);

  useEffect(() => {
    const track = trackRef.current;
    const half = halfRef.current;
    if (!track || !half) return;

    if (wcag.reducedMotion) {
      track.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let offset = 0;
    let currentSpeed = hoveredRef.current ? hoverSpeedPx : baseSpeedPx;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const targetSpeed = hoveredRef.current ? hoverSpeedPx : baseSpeedPx;
      // Frame-rate independent smooth exponential deceleration/acceleration on hover
      const blend = 1 - Math.exp(-dt * 5.5);
      currentSpeed += (targetSpeed - currentSpeed) * blend;

      const halfWidth = half.offsetWidth;
      if (halfWidth > 0) {
        offset = (offset + currentSpeed * dt) % halfWidth;
        track.style.transform = `translate3d(-${offset.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [wcag.reducedMotion, baseSpeedPx, hoverSpeedPx]);

  const items = Array.from({ length: repeatCount });

  const innerTrack = (
    <div ref={trackRef} className="flex w-max items-center will-change-transform">
      {/* Half A */}
      <div ref={halfRef} className="flex shrink-0 items-center gap-8 pr-8">
        {items.map((_, idx) => (
          <span key={`a-${idx}`} className="inline-flex shrink-0 items-center gap-8">
            <span className="font-display text-[clamp(2rem,4.8vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.035em] whitespace-nowrap text-[var(--ink-primary)]">
              {text}
            </span>
            <span className="mono-label text-[var(--ink-tertiary)]">{separator}</span>
          </span>
        ))}
      </div>

      {/* Exact Duplicate Half B */}
      <div className="flex shrink-0 items-center gap-8 pr-8" aria-hidden="true">
        {items.map((_, idx) => (
          <span key={`b-${idx}`} className="inline-flex shrink-0 items-center gap-8">
            <span className="font-display text-[clamp(2rem,4.8vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.035em] whitespace-nowrap text-[var(--ink-primary)]">
              {text}
            </span>
            <span className="mono-label text-[var(--ink-tertiary)]">{separator}</span>
          </span>
        ))}
      </div>
    </div>
  );

  const sharedProps = {
    onMouseEnter: () => {
      hoveredRef.current = true;
    },
    onMouseLeave: () => {
      hoveredRef.current = false;
    },
  };

  if (href) {
    return (
      <a
        href={href}
        aria-label={ariaLabel || text}
        {...sharedProps}
        className={`marquee-host block overflow-hidden border-b border-[var(--border-hairline)] py-6 text-[var(--ink-primary)] transition-colors duration-300 select-none hover:bg-[var(--bg-surface)] ${className}`}
      >
        {innerTrack}
      </a>
    );
  }

  return (
    <div
      {...sharedProps}
      className={`marquee-host overflow-hidden border-y border-[var(--border-hairline)] py-6 text-[var(--ink-primary)] transition-colors duration-300 select-none hover:bg-[var(--bg-elevated)]/60 ${className}`}
      aria-hidden="true"
    >
      {innerTrack}
    </div>
  );
}
