import { useState } from 'react';

interface ResponsiveImageProps {
  src: string;
  srcSm?: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export function ResponsiveImage({
  src,
  srcSm,
  alt,
  width,
  height,
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false,
  className = '',
  imgClassName = '',
}: ResponsiveImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const srcSet = srcSm ? `${srcSm} 640w, ${src} ${width}w` : undefined;

  return (
    <div
      className={`relative overflow-hidden bg-[var(--bg-surface)] ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {!failed ? (
        <img
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            loaded || priority ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-4 text-center">
          <span className="mono-label text-[var(--ink-tertiary)]">{alt}</span>
        </div>
      )}
    </div>
  );
}
