import React, { useEffect, useRef, useState } from 'react';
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
  warp = false,
  objectPosition = '50% 0%',
  imgTransform,
}: {
  aspectClass?: string;
  priority?: boolean;
  image?: PortraitImage;
  bgColor?: string;
  hideMeta?: boolean;
  warp?: boolean;
  objectPosition?: string;
  imgTransform?: string;
}) {
  const { site } = useCmsContent();
  const istTime = useIstClock(site.coordinates.timezone);
  const { wcag } = usePortfolioState();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [zoomed, setZoomed] = useState(false);
  const [hovered, setHovered] = useState(false);

  const portraitImg = image ?? site.homeCopy.aboutTeaser.image;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hoverRef = useRef(false);
  const [warpReady, setWarpReady] = useState(false);
  useEffect(() => { hoverRef.current = hovered; }, [hovered]);
  useEffect(() => {
    if (!warp || wcag.reducedMotion) return;
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d'); if (!ctx) return;
    const img = new Image(); img.crossOrigin = 'anonymous';
    let raf = 0, running = true, amp = 0, last = 0;
    const mix = (a:number,b:number,l:number)=>a+(b-a)*l;
    const upDown = (v:number)=>Math.sin(v)*0.5+0.5;
    const render = (ms:number) => {
      if (!running) return;
      raf = requestAnimationFrame(render);
      if (ms - last < 33) return; last = ms;
      const rect = canvas.getBoundingClientRect();
      const W = Math.min(720, Math.max(2, Math.round(rect.width)));
      const H = Math.round(W * rect.height / Math.max(1, rect.width));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      // object-cover, object-top crop
      const scale = Math.max(W / img.width, H / img.height);
      const sw = W / scale, sh = H / scale;
      const sx = (img.width - sw) / 2, sy = 0;
      const target = hoverRef.current ? 14 : 5; // src px, gentle; hover stronger
      amp += (target - amp) * 0.06;
      const t = ms * 0.001, t1 = t * 0.7, t2 = t * 0.26;
      const step = 2;
      for (let y = 0; y < H; y += step) {
        const v = y / H;
        const off = (Math.sin((v + 0.5) * mix(3, 12, upDown(t1))) + Math.sin((v + 0.5) * mix(3, 12, upDown(t2)))) * 0.5 * amp;
        const srcY = Math.max(0, Math.min(img.height - 1, sy + (y / H) * sh + off));
        ctx.drawImage(img, sx, srcY, sw, Math.max(1, sh / H * step), 0, y, W, step + 1);
      }
      setWarpReady(true);
    };
    img.onload = () => { raf = requestAnimationFrame(render); };
    img.src = portraitImg.src;
    const onVis = () => { running = !document.hidden; if (running) raf = requestAnimationFrame(render); else cancelAnimationFrame(raf); };
    document.addEventListener('visibilitychange', onVis);
    return () => { running = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', onVis); };
  }, [warp, wcag.reducedMotion, portraitImg.src]);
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
            style={{ objectPosition, transform: imgTransform, transformOrigin: '70% 20%' }}
            className="h-full w-full object-cover"
          />
          {warp && !wcag.reducedMotion && (
            <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${warpReady ? 'opacity-100' : 'opacity-0'}`} />
          )}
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
