import { useEffect, useRef, useState } from 'react';

interface SmartImageProps {
  src: string;
  srcSm?: string;
  sizes?: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
  containerClassName?: string;
  aspectClassName?: string;
}

export function SmartImage({
  src,
  srcSm,
  sizes,
  alt,
  width,
  height,
  priority = false,
  className = '',
  containerClassName = '',
  aspectClassName = '',
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(priority);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [src]);

  const computedSrcSet = srcSm
    ? `${srcSm} ${Math.round(width * 0.5)}w, ${src} ${width}w`
    : undefined;
  const computedSizes =
    sizes || (srcSm ? '(max-width: 767px) 94vw, (max-width: 1279px) 48vw, 720px' : undefined);

  if (failed || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-center p-6 ${aspectClassName} ${containerClassName}`}
        style={{ aspectRatio: `${width} / ${height}` }}
        role="img"
        aria-label={alt || 'Project preview unavailable'}
      >
        <span className="mono-label text-[var(--ink-tertiary)] mb-2">preview</span>
        <span className="text-sm text-[var(--ink-secondary)] max-w-[26ch] leading-snug">
          {alt || 'Visual preview'}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-[var(--bg-surface)] ${aspectClassName} ${containerClassName}`}
      style={{ aspectRatio: aspectClassName ? undefined : `${width} / ${height}` }}
    >
      <img
        ref={imgRef}
        src={src}
        srcSet={computedSrcSet}
        sizes={computedSizes}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover transition-opacity duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[var(--bg-surface)] pointer-events-none"
        />
      )}
    </div>
  );
}
