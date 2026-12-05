import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { ProjectItem } from '../data/site';
import { SmartImage } from './SmartImage';

interface ProjectLightboxProps {
  project: ProjectItem | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  hasNav: boolean;
}

export function ProjectLightbox({
  project,
  onClose,
  onPrev,
  onNext,
  hasNav,
}: ProjectLightboxProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (hasNav && e.key === 'ArrowLeft') onPrev();
      if (hasNav && e.key === 'ArrowRight') onNext();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose, onPrev, onNext, hasNav]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} preview`}
      onClick={onClose}
      className="fixed inset-0 z-[95] bg-[var(--bg-canvas)]/96 backdrop-blur-md flex flex-col justify-between p-5 sm:p-8 lg:p-12 animate-mp-fade"
    >
          {/* Top Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-[1360px] w-full mx-auto flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]"
          >
            <div className="flex items-baseline gap-3 min-w-0">
              <span className="mono-label text-[var(--ink-tertiary)]">({project.index})</span>
              <h2 className="font-display text-lg sm:text-xl font-medium tracking-[-0.03em] text-[var(--ink-primary)] truncate">
                {project.title}
              </h2>
              <span className="hidden sm:inline text-sm text-[var(--ink-secondary)]">
                · {project.category}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="w-11 h-11 rounded-full inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] transition-colors shrink-0"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Center Media */}
          <div
            key={project.id}
            onClick={(e) => e.stopPropagation()}
            className="max-w-[1100px] w-full mx-auto my-6 flex-1 min-h-0 flex items-center justify-center animate-mp-scale"
          >
            <div className="w-full max-h-[72vh] overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
              <SmartImage
                src={project.image}
                srcSm={project.imageSm}
                sizes="92vw"
                alt={project.alt}
                width={project.width}
                height={project.height}
                priority
                className="max-h-[72vh] w-full object-contain bg-[var(--bg-surface)]"
              />
            </div>
          </div>

          {/* Bottom Controls */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-[1360px] w-full mx-auto flex items-center justify-between pt-4 border-t border-[var(--border-hairline)] text-sm text-[var(--ink-secondary)]"
          >
            <span className="sm:hidden">{project.category}</span>
            <span className="hidden sm:inline">{project.alt}</span>

            {hasNav && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onPrev}
                  aria-label="Previous project"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  aria-label="Next project"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:bg-[var(--bg-surface)] transition-colors"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
    </div>
  );
}
