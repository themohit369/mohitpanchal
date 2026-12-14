import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid, List, Lock, Maximize2, X } from 'lucide-react';
import { ProjectGroup, ProjectItem } from '../data/projects';
import { useCmsContent } from '../hooks/useCmsContent';
import { usePortfolioState } from '../hooks/usePortfolioState';
import { ResponsiveImage } from './ResponsiveImage';
import { ChamferButton } from './ChamferButton';

interface ProjectCollectionProps {
  items: ProjectItem[];
  variant: 'home' | 'work';
  activeGroupFilter?: ProjectGroup['id'] | 'all';
}

const HOME_INITIAL_LIMIT = 4;

export function ProjectCollection({
  items,
  variant,
  activeGroupFilter = 'all',
}: ProjectCollectionProps) {
  const navigate = useNavigate();
  const { projectGroups } = useCmsContent();
  const { viewMode, setViewMode, wcag, setScrollLocked } = usePortfolioState();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [lightboxItem, setLightboxItem] = useState<ProjectItem | null>(null);

  // Password Protection state
  const [passwordItem, setPasswordItem] = useState<ProjectItem | null>(null);
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState(false);
  const [unlockedIds, setUnlockedIds] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    if (typeof window !== 'undefined') {
      try {
        for (let i = 0; i < sessionStorage.length; i++) {
          const key = sessionStorage.key(i);
          if (key && key.startsWith('mp_unlocked_')) {
            map[key.replace('mp_unlocked_', '')] = true;
          }
        }
      } catch {}
    }
    return map;
  });

  const isItemLocked = (item: ProjectItem) => {
    return Boolean(item.password && item.password.trim().length > 0 && !unlockedIds[item.id]);
  };

  const handleItemClick = (item: ProjectItem, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (isItemLocked(item)) {
      setPasswordItem(item);
      setPassInput('');
      setPassError(false);
      return;
    }
    if (item.href) {
      navigate(item.href);
    } else {
      setLightboxItem(item);
    }
  };

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordItem) return;
    if (passInput.trim() === passwordItem.password?.trim()) {
      try {
        sessionStorage.setItem(`mp_unlocked_${passwordItem.id}`, '1');
      } catch {}
      setUnlockedIds((prev) => ({ ...prev, [passwordItem.id]: true }));
      const target = passwordItem;
      setPasswordItem(null);
      setPassInput('');
      setPassError(false);
      if (target.href) {
        navigate(target.href);
      } else {
        setLightboxItem(target);
      }
    } else {
      setPassError(true);
    }
  };

  // Desktop eased cursor preview for list rows
  const [hoveredItem, setHoveredItem] = useState<ProjectItem | null>(null);
  const previewWrapRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: 0, y: 0 });
  const currentPos = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (wcag.reducedMotion || !hoveredItem) {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = () => {
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * 0.16;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * 0.16;
      if (previewWrapRef.current) {
        previewWrapRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0)`;
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [hoveredItem, wcag.reducedMotion]);

  const handleRowPointerEnter = (item: ProjectItem, e: React.MouseEvent) => {
    if (wcag.reducedMotion) {
      setHoveredItem(item);
      return;
    }
    const px = Math.min(e.clientX + 24, window.innerWidth - 360);
    const py = Math.max(16, Math.min(e.clientY - 110, window.innerHeight - 270));
    targetPos.current = { x: px, y: py };
    if (!hoveredItem) {
      currentPos.current = { x: px, y: py };
    }
    setHoveredItem(item);
  };

  const handleRowPointerMove = (e: React.MouseEvent) => {
    if (wcag.reducedMotion) return;
    targetPos.current = {
      x: Math.min(e.clientX + 24, window.innerWidth - 360),
      y: Math.max(16, Math.min(e.clientY - 110, window.innerHeight - 270)),
    };
  };

  // Lightbox scroll lock & keyboard navigation
  const lightboxableItems = items;
  useEffect(() => {
    if (!lightboxItem) {
      setScrollLocked(false);
      return;
    }
    setScrollLocked(true);
    setHoveredItem(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
      } else if (e.key === 'ArrowRight') {
        const idx = lightboxableItems.findIndex((i) => i.id === lightboxItem.id);
        if (idx >= 0) {
          setLightboxItem(lightboxableItems[(idx + 1) % lightboxableItems.length]);
        }
      } else if (e.key === 'ArrowLeft') {
        const idx = lightboxableItems.findIndex((i) => i.id === lightboxItem.id);
        if (idx >= 0) {
          setLightboxItem(
            lightboxableItems[(idx - 1 + lightboxableItems.length) % lightboxableItems.length]
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      setScrollLocked(false);
    };
  }, [lightboxItem, lightboxableItems, setScrollLocked]);

  const toggleGroupExpand = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const visibleGroups = projectGroups.filter(
    (g) => activeGroupFilter === 'all' || g.id === activeGroupFilter
  );

  const navigateLightbox = (dir: 1 | -1) => {
    if (!lightboxItem) return;
    const idx = lightboxableItems.findIndex((i) => i.id === lightboxItem.id);
    if (idx < 0) return;
    const nextIdx = (idx + dir + lightboxableItems.length) % lightboxableItems.length;
    setLightboxItem(lightboxableItems[nextIdx]);
  };

  return (
    <div className="relative">
      {/* Toolbar: Grid / List Toggle */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <p className="mono-label text-[var(--ink-secondary)]">
          {items.length} projects · {viewMode === 'list' ? 'Editorial List' : 'Visual Grid'}
        </p>

        <div
          role="group"
          aria-label="Project layout view"
          className="inline-flex rounded-[calc(var(--radius-btn,6px)+2px)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-0.5"
        >
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 mono-label transition-colors ${
              viewMode === 'list'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-pressed={viewMode === 'grid'}
            className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 mono-label transition-colors ${
              viewMode === 'grid'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Grid</span>
          </button>
        </div>
      </div>

      {/* Groups */}
      <div className="space-y-16">
        {visibleGroups.map((group) => {
          const groupItems = items.filter((item) => item.group === group.id);
          if (groupItems.length === 0) return null;

          const isExpanded = Boolean(expandedGroups[group.id]);
          const shouldCap = variant === 'home' && groupItems.length > HOME_INITIAL_LIMIT && !isExpanded;
          const visibleItems = shouldCap ? groupItems.slice(0, HOME_INITIAL_LIMIT) : groupItems;
          const hiddenCount = groupItems.length - visibleItems.length;

          const title = variant === 'home' ? group.homeTitle : group.workTitle;
          const range = variant === 'home' ? group.homeRange : group.workRange;
          const subtitle = variant === 'home' ? group.homeSubtitle : group.workSubtitle;

          return (
            <section key={group.id} aria-labelledby={`group-heading-${group.id}`}>
              {/* Group Header */}
              <div className="mb-6 flex flex-col justify-between gap-2 border-b border-[var(--border-hairline)] pb-4 sm:flex-row sm:items-end">
                <div>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <h3
                      id={`group-heading-${group.id}`}
                      className="font-display text-2xl font-medium tracking-[-0.025em] text-[var(--ink-primary)] sm:text-3xl"
                      data-spec={`group-title-${group.id}`}
                    >
                      {title}
                    </h3>
                    <span className="mono-label text-[var(--ink-tertiary)]">{range}</span>
                  </div>
                  <p className="mt-1 mono-label text-[var(--ink-secondary)]">{subtitle}</p>
                </div>

                {variant === 'home' && groupItems.length > HOME_INITIAL_LIMIT && (
                  <button
                    type="button"
                    onClick={() => toggleGroupExpand(group.id)}
                    aria-expanded={isExpanded}
                    className="self-start cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1.5 mono-label text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] sm:self-auto"
                  >
                    {isExpanded ? `Show fewer` : `Show all ${groupItems.length} (+${hiddenCount})`}
                  </button>
                )}
              </div>

              {/* LIST VIEW — Pascal .proj__row style with cursor-following desktop preview */}
              {viewMode === 'list' ? (
                <div className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
                  {visibleItems.map((item) => {
                    const isLocked = isItemLocked(item);
                    const rowInner = (
                      <div className="grid grid-cols-1 items-center gap-4 py-5 transition-colors duration-200 group-hover/row:bg-[var(--bg-surface)]/70 sm:px-3 lg:grid-cols-12">
                        {/* Mobile/Tablet inline thumbnail */}
                        <div className="flex items-center gap-4 lg:col-span-5">
                          <span className="w-7 shrink-0 font-mono-tabular text-[12px] text-[var(--ink-tertiary)]">
                            {item.index}
                          </span>
                          <div className="h-14 w-20 shrink-0 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)] lg:hidden">
                            <img
                              src={item.imageSm}
                              alt=""
                              width={item.width}
                              height={item.height}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-display text-xl font-medium tracking-[-0.02em] text-[var(--ink-primary)] transition-transform duration-200 group-hover/row:translate-x-1 sm:text-2xl">
                                {item.title}
                              </h4>
                              {item.password && (
                                <span
                                  className="inline-flex items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-1.5 py-0.5 mono-label text-[10.5px] text-[var(--ink-secondary)]"
                                  title="Passcode protected case study"
                                >
                                  <Lock className="h-2.5 w-2.5 text-[var(--accent)]" />
                                  <span>{isLocked ? 'Protected' : 'Unlocked'}</span>
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[14px] text-[var(--ink-secondary)]">
                              {item.summary}
                            </p>
                          </div>
                        </div>

                        <div className="pl-11 lg:col-span-4 lg:pl-0">
                          <span className="mono-label text-[var(--ink-secondary)]">
                            {item.category.replace(/\s*·\s*/g, ' / ')}
                            {item.year ? ` · ${item.year}` : ''}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pl-11 lg:col-span-3 lg:justify-end lg:pl-0">
                          <span className="inline-flex items-center gap-1.5 mono-label text-[var(--ink-primary)]">
                            <span>{isLocked ? 'Enter Passcode' : item.href ? 'View Case Study' : 'Preview'}</span>
                            {isLocked ? (
                              <Lock className="h-3.5 w-3.5 text-[var(--accent)]" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5" />
                            )}
                          </span>
                        </div>
                      </div>
                    );

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(e) => handleItemClick(item, e)}
                        onMouseEnter={(e) => handleRowPointerEnter(item, e)}
                        onMouseMove={handleRowPointerMove}
                        onMouseLeave={() => setHoveredItem(null)}
                        className="group/row block w-full cursor-pointer text-left focus-visible:outline-2"
                      >
                        {rowInner}
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* GRID VIEW — Chamfered editorial cards */
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2">
                  {visibleItems.map((item) => {
                    const isLocked = isItemLocked(item);
                    const cardInner = (
                      <article className="group/card flex h-full flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 transition-colors duration-200 hover:border-[var(--border-strong)]">
                        <div>
                          <div className="mb-3 flex items-center justify-between gap-2 mono-label text-[var(--ink-tertiary)]">
                            <span className="flex items-center gap-1.5">
                              <span>{item.index}</span>
                              {item.password && (
                                <span className="inline-flex items-center gap-0.5 border border-[var(--border-hairline)] px-1 py-0.5 mono-label text-[10px] text-[var(--ink-secondary)]">
                                  <Lock className="h-2.5 w-2.5 text-[var(--accent)]" />
                                  <span>{isLocked ? 'Locked' : 'Unlocked'}</span>
                                </span>
                              )}
                            </span>
                            <span>
                              {item.category}
                              {item.year ? ` · ${item.year}` : ''}
                            </span>
                          </div>
                          <div className="chamfer-card overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                            <ResponsiveImage
                              src={item.image}
                              srcSm={item.imageSm}
                              alt={item.alt}
                              width={item.width}
                              height={item.height}
                              imgClassName={
                                wcag.reducedMotion
                                  ? 'object-cover'
                                  : 'object-cover transition-transform duration-500 group-hover/card:scale-[1.03]'
                              }
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex items-start justify-between gap-4 border-t border-[var(--border-hairline)] pt-3.5">
                          <div>
                            <h4 className="font-display text-xl font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
                              {item.title}
                            </h4>
                            <p className="mt-1 text-[14.5px] leading-[1.45] text-[var(--ink-secondary)]">
                              {item.summary}
                            </p>
                          </div>
                          <span
                            className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[var(--border-hairline)] text-[var(--ink-primary)] transition-colors group-hover/card:bg-[var(--accent)] group-hover/card:text-[var(--accent-fg)]"
                            aria-hidden="true"
                          >
                            {isLocked ? (
                              <Lock className="h-3.5 w-3.5" />
                            ) : item.href ? (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            ) : (
                              <Maximize2 className="h-3.5 w-3.5" />
                            )}
                          </span>
                        </div>
                      </article>
                    );

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={(e) => handleItemClick(item, e)}
                        className="block h-full w-full cursor-pointer text-left"
                      >
                        {cardInner}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Desktop floating pointer preview image (Pascal list interaction, motion-respecting).
          Portalled to body — same transform trap as the lightbox below. */}
      {viewMode === 'list' &&
        hoveredItem &&
        !wcag.reducedMotion &&
        createPortal(
          <div
            ref={previewWrapRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-40 hidden w-[320px] lg:block"
        >
          <div className="chamfer-card overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2 shadow-2xl">
            <img
              src={hoveredItem.imageSm}
              alt=""
              width={hoveredItem.width}
              height={hoveredItem.height}
              className="aspect-[16/11] w-full object-cover"
            />
            <div className="mt-1.5 flex items-center justify-between px-1 mono-label text-[11px] text-[var(--ink-secondary)]">
              <span>{hoveredItem.index}</span>
              <span className="truncate">{hoveredItem.title}</span>
            </div>
          </div>
          </div>,
          document.body
        )}

      {/* Project Lightbox Modal — portalled to body: the page's route
          animation leaves a transform on the wrapper, which traps a fixed
          overlay inside the full page height, so it centers in the whole
          page instead of the viewport. */}
      {lightboxItem &&
        createPortal(
          <div
            role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onWheel={(e) => e.stopPropagation()}
          className="animate-mp-fade fixed inset-0 z-[100] flex items-center justify-center overflow-hidden overscroll-none touch-none bg-black/75 p-4 backdrop-blur-sm sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-5 py-3.5">
              <div className="flex items-baseline gap-3">
                <span className="mono-label text-[var(--ink-tertiary)]">{lightboxItem.index}</span>
                <h3 className="font-display text-lg font-medium sm:text-xl">{lightboxItem.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close preview"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 items-center justify-center overflow-hidden bg-[var(--bg-surface)] p-4 sm:p-6">
              <img
                src={lightboxItem.image}
                alt={lightboxItem.alt}
                width={lightboxItem.width}
                height={lightboxItem.height}
                className="mx-auto max-h-[64vh] max-w-full w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] px-5 py-4">
              <div>
                <p className="mono-label text-[var(--ink-tertiary)]">{lightboxItem.category}</p>
                <p className="mt-0.5 text-[15px] text-[var(--ink-secondary)]">
                  {lightboxItem.summary}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {lightboxItem.href && (
                  <ChamferButton to={lightboxItem.href} variant="primary" size="sm">
                    Open case study
                  </ChamferButton>
                )}
                <button
                  type="button"
                  onClick={() => navigateLightbox(-1)}
                  aria-label="Previous project"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateLightbox(1)}
                  aria-label="Next project"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
          </div>,
          document.body
        )}

      {/* Password Protection Modal — portalled to body, same trap as the lightbox. */}
      {passwordItem &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Password Required"
          className="animate-mp-fade fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setPasswordItem(null)}
        >
          <div
            className="chamfer-card w-full max-w-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8 text-[var(--ink-primary)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center border border-[var(--border-hairline)] bg-[var(--accent)] text-[var(--accent-fg)]">
                  <Lock className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-medium">Protected Case Study</h3>
                  <p className="mono-label text-[11px] text-[var(--ink-tertiary)]">
                    {passwordItem.index} · {passwordItem.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPasswordItem(null)}
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-[14px] leading-[1.5] text-[var(--ink-secondary)]">
              This case study is password-protected by Mohit Panchal. Please enter the access passcode to view the deliverables.
            </p>

            <form onSubmit={handleUnlockSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block mono-label text-[var(--ink-primary)] mb-1.5">
                  Access Passphrase
                </label>
                <input
                  type="password"
                  autoFocus
                  value={passInput}
                  onChange={(e) => {
                    setPassInput(e.target.value);
                    if (passError) setPassError(false);
                  }}
                  placeholder="Enter project password..."
                  className={`w-full border bg-[var(--bg-canvas)] px-3.5 py-2.5 font-mono-tabular text-[14px] text-[var(--ink-primary)] outline-none ${
                    passError
                      ? 'border-[var(--redline)]'
                      : 'border-[var(--border-strong)] focus:border-[var(--accent)]'
                  }`}
                />
                {passError && (
                  <p className="mt-2 text-[12.5px] text-[var(--redline)]">
                    Incorrect password. Please try again or contact Mohit for access.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordItem(null)}
                  className="cursor-pointer border border-[var(--border-hairline)] px-4 py-2 mono-label text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="chamfer-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent)] px-5 py-2 mono-label font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Unlock Case Study</span>
                </button>
              </div>
            </form>
          </div>
          </div>,
          document.body
        )}
    </div>
  );
}
