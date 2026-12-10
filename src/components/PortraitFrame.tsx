import React, { useState } from 'react';
import { useCmsContent } from '../hooks/useCmsContent';
import { useIstClock, usePortfolioState } from '../hooks/usePortfolioState';
import { formatUtcLabel } from '../lib/timezone';

export function PortraitFrame({
  aspectClass = 'aspect-[4/4.3]',
  priority = true,
  heroEffect = false,
}: {
  aspectClass?: string;
  priority?: boolean;
  // Pascal-style hero treatment: diagonal (parallelogram) clip + halftone
  // dot dissolve at the edges, face stays clean. Hero only — About stays plain.
  heroEffect?: boolean;
}) {
  const { site } = useCmsContent();
  const istTime = useIstClock(site.coordinates.timezone);
  const { wcag } = usePortfolioState();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoomed, setZoomed] = useState(false);
  const [hovered, setHovered] = useState(false);

  const portraitImg = site.homeCopy.aboutTeaser.image;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (wcag.reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * -10, y: ny * -10 });
  };

  const resetPointer = () => {
    setHovered(false);
    setOffset({ x: 0, y: 0 });
  };

  const activeScale = wcag.reducedMotion ? 1 : zoomed ? 1.07 : hovered ? 1.035 : 1;
  const transformStyle = wcag.reducedMotion
    ? undefined
    : {
        transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0) scale(${activeScale})`,
        transition: hovered
          ? 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)'
          : 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)',
      };

  return (
    <div className="w-full">
      <div
        role="button"
        tabIndex={0}
        aria-pressed={zoomed}
        aria-label="Toggle portrait crop framing"
        onClick={() => setZoomed((z) => !z)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setZoomed((z) => !z);
          }
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetPointer}
        style={
          heroEffect
            ? { clipPath: 'polygon(5% 0, 100% 0, 95% 100%, 0 100%)' }
            : undefined
        }
        className={`chamfer-card group relative w-full cursor-pointer overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)] select-none ${aspectClass}`}
      >
        <img
          src={portraitImg.src}
          srcSet={`${portraitImg.srcSm} 640w, ${portraitImg.src} 960w`}
          sizes="(max-width: 1023px) 92vw, 40vw"
          alt={portraitImg.alt}
          width={portraitImg.width}
          height={portraitImg.height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          style={transformStyle}
          className="h-full w-full object-cover object-top will-change-transform"
        />

        {/* Pascal-style halftone: fine dot grid, dense at the edges, fading to
            clear over the centre of the face so it stays readable. */}
        {heroEffect && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(0, 0, 0, 0.55) 1px, transparent 1.2px)',
              backgroundSize: '4px 4px',
              WebkitMaskImage:
                'radial-gradient(ellipse 65% 58% at 50% 40%, transparent 52%, black 88%)',
              maskImage:
                'radial-gradient(ellipse 65% 58% at 50% 40%, transparent 52%, black 88%)',
            }}
          />
        )}

        {/* Subtle corner frame hairline cue */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 border border-[var(--border-hairline)] bg-[var(--glass-bg)] px-2 py-0.5 mono-label text-[11px] text-[var(--ink-primary)] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
        >
          {zoomed ? 'Reset frame' : 'Crop closer'}
        </div>
      </div>

      {/* Mono Info Line: City, Coordinates, Live IST Clock */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5 mono-label text-[var(--ink-secondary)]">
        <span>
          {site.coordinates.city} · {site.coordinates.lat}, {site.coordinates.lon}
        </span>
        <span className="font-mono-tabular text-[var(--ink-primary)]" aria-live="off">
          {istTime} {formatUtcLabel(site.coordinates.timezone, site.coordinates.utcLabel)}
        </span>
      </div>
    </div>
  );
}
