import React, { useState } from 'react';
import { useCmsContent } from '../hooks/useCmsContent';
import { useIstClock, usePortfolioState } from '../hooks/usePortfolioState';
import { formatUtcLabel } from '../lib/timezone';

export interface PortraitImage {
  src: string;
  srcSm: string;
  alt: string;
  width: number;
  height: number;
}

export function PortraitFrame({
  aspectClass = 'aspect-[4/4.3]',
  priority = true,
  // Hero passes nothing (uses the hero portrait); the About page passes its
  // own portrait so the two are independent — changing the hero photo must
  // never change the About photo.
  image,
  bgColor,
  hideMeta = false,
}: {
  aspectClass?: string;
  priority?: boolean;
  image?: PortraitImage;
  bgColor?: string;
  hideMeta?: boolean;
}) {
  const { site } = useCmsContent();
  const istTime = useIstClock(site.coordinates.timezone);
  const { wcag } = usePortfolioState();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoomed, setZoomed] = useState(false);
  const [hovered, setHovered] = useState(false);

  const portraitImg = image ?? site.homeCopy.aboutTeaser.image;
  const frameBg = bgColor ?? site.homeCopy.aboutTeaser.imageBg;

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
        style={frameBg ? { backgroundColor: frameBg } : undefined}
        className={`rounded-card group relative w-full cursor-pointer overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)] select-none ${aspectClass}`}
      >
        <div style={transformStyle} className="absolute inset-0 will-change-transform">
          <img
            src={portraitImg.src}
            srcSet={portraitImg.srcSm ? `${portraitImg.srcSm} 640w, ${portraitImg.src} ${portraitImg.width}w` : undefined}
            sizes="(max-width: 1023px) 92vw, 40vw"
            alt={portraitImg.alt}
            width={portraitImg.width}
            height={portraitImg.height}
            loading={priority ? 'eager' : 'lazy'}
            decoding={priority ? 'sync' : 'async'}
            fetchPriority={priority ? 'high' : 'auto'}
            className="h-full w-full object-cover object-top"
          />
        </div>

        {/* Subtle corner frame hairline cue */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 border border-[var(--border-hairline)] bg-[var(--glass-bg)] px-2 py-0.5 mono-label text-[11px] text-[var(--ink-primary)] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
        >
          {zoomed ? 'Reset frame' : 'Crop closer'}
        </div>
      </div>

      {/* Mono Info Line: City, Coordinates, Live IST Clock */}
      {!hideMeta && (
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2.5 mono-label text-[var(--ink-secondary)]">
        <span>
          {site.coordinates.city} · {site.coordinates.lat}, {site.coordinates.lon}
        </span>
        <span className="font-mono-tabular text-[var(--ink-primary)]" aria-live="off">
          {istTime} {formatUtcLabel(site.coordinates.timezone, site.coordinates.utcLabel)}
        </span>
      </div>
      )}
    </div>
  );
}
