import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, GripHorizontal, RotateCcw } from 'lucide-react';
import { SEO_META } from '../data/site';
import { useReducedMotion } from '../hooks/usePreferences';
import { SeoHead } from '../components/SeoHead';

interface UiPieceConfig {
  id: string;
  index: string;
  title: string;
  hint: string;
  /** Target box inside percentage coordinate space (0..100) */
  slot: { leftPct: number; topPct: number; widthPct: number; heightPct: number };
  /** Initial broken offset in px + deg relative to its target slot center */
  initialOffset: { x: number; y: number; rot: number };
}

const UI_PIECES: UiPieceConfig[] = [
  {
    id: 'nav',
    index: '01',
    title: 'Navigation Bar',
    hint: 'Top full-width slot',
    slot: { leftPct: 4, topPct: 8, widthPct: 92, heightPct: 16 },
    initialOffset: { x: 26, y: 88, rot: -5.5 },
  },
  {
    id: 'headline',
    index: '02',
    title: 'Hero Typography',
    hint: 'Middle-left slot',
    slot: { leftPct: 4, topPct: 30, widthPct: 54, heightPct: 28 },
    initialOffset: { x: 110, y: -38, rot: 4.5 },
  },
  {
    id: 'cta',
    index: '03',
    title: 'Primary Action',
    hint: 'Middle-right slot',
    slot: { leftPct: 62, topPct: 30, widthPct: 34, heightPct: 28 },
    initialOffset: { x: -135, y: 66, rot: -7 },
  },
  {
    id: 'grid',
    index: '04',
    title: 'Content Grid',
    hint: 'Bottom full-width slot',
    slot: { leftPct: 4, topPct: 64, widthPct: 92, heightPct: 28 },
    initialOffset: { x: -24, y: -96, rot: 3.5 },
  },
];

const SNAP_DISTANCE_PX = 54;

interface OffsetState {
  x: number;
  y: number;
  rot: number;
  snapped: boolean;
}

function getInitialPieceStates(): Record<string, OffsetState> {
  const out: Record<string, OffsetState> = {};
  for (const piece of UI_PIECES) {
    out[piece.id] = {
      x: piece.initialOffset.x,
      y: piece.initialOffset.y,
      rot: piece.initialOffset.rot,
      snapped: false,
    };
  }
  return out;
}

const POPULAR_PAGES = [
  { index: '01', label: 'Home', description: 'Overview, selected work & testimonials', to: '/' },
  {
    index: '02',
    label: 'Selected Work',
    description: '28 case studies, websites & brand systems',
    to: '/work',
  },
  {
    index: '03',
    label: 'About Mohit',
    description: '10+ years of product design, experience & book',
    to: '/about',
  },
  {
    index: '04',
    label: 'PowerPack Elements',
    description: 'Case study · WordPress product redesign',
    to: '/work/powerpack-elements',
  },
  {
    index: '05',
    label: 'Max Addons',
    description: 'Case study · Brand identity & product UI',
    to: '/work/max-addons',
  },
];

export function NotFoundPage() {
  const reducedMotion = useReducedMotion();
  const boardRef = useRef<HTMLDivElement | null>(null);

  const [pieces, setPieces] = useState<Record<string, OffsetState>>(getInitialPieceStates);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [nearSlotId, setNearSlotId] = useState<string | null>(null);

  const dragOriginRef = useRef<{
    id: string;
    pointerX: number;
    pointerY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const snappedCount = useMemo(
    () => Object.values(pieces).filter((p) => p.snapped).length,
    [pieces]
  );
  const progressPct = Math.round((snappedCount / UI_PIECES.length) * 100);
  const isComplete = progressPct === 100;

  const snapPiece = useCallback((id: string) => {
    setPieces((prev) => ({
      ...prev,
      [id]: { x: 0, y: 0, rot: 0, snapped: true },
    }));
    setNearSlotId(null);
  }, []);

  const resetBoard = useCallback(() => {
    setPieces(getInitialPieceStates());
    setDraggingId(null);
    setNearSlotId(null);
  }, []);

  const fixAll = useCallback(() => {
    setPieces(() => {
      const aligned: Record<string, OffsetState> = {};
      for (const piece of UI_PIECES) {
        aligned[piece.id] = { x: 0, y: 0, rot: 0, snapped: true };
      }
      return aligned;
    });
    setDraggingId(null);
    setNearSlotId(null);
  }, []);

  // Clamp offset inside board dimensions so cards stay reachable on 360px+
  const clampOffset = useCallback((piece: UiPieceConfig, nextX: number, nextY: number) => {
    const board = boardRef.current;
    if (!board) return { x: nextX, y: nextY };
    const w = board.clientWidth;
    const h = board.clientHeight;
    const minX = -(piece.slot.leftPct / 100) * w + 6;
    const maxX = w - ((piece.slot.leftPct + piece.slot.widthPct) / 100) * w - 6;
    const minY = -(piece.slot.topPct / 100) * h + 6;
    const maxY = h - ((piece.slot.topPct + piece.slot.heightPct) / 100) * h - 6;

    return {
      x: Math.max(Math.min(minX, 0) - 20, Math.min(Math.max(maxX, 0) + 20, nextX)),
      y: Math.max(Math.min(minY, 0) - 20, Math.min(Math.max(maxY, 0) + 20, nextY)),
    };
  }, []);

  // Keep initial offsets proportionate on narrow mobile viewports (360px)
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    if (board.clientWidth < 520) {
      setPieces((prev) => {
        const scaled: Record<string, OffsetState> = {};
        for (const piece of UI_PIECES) {
          const cur = prev[piece.id];
          if (cur.snapped) {
            scaled[piece.id] = cur;
          } else {
            const clamped = clampOffset(
              piece,
              Math.round(piece.initialOffset.x * 0.45),
              Math.round(piece.initialOffset.y * 0.55)
            );
            scaled[piece.id] = {
              x: clamped.x,
              y: clamped.y,
              rot: reducedMotion ? 0 : piece.initialOffset.rot * 0.7,
              snapped: false,
            };
          }
        }
        return scaled;
      });
    }
  }, [clampOffset, reducedMotion]);

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    piece: UiPieceConfig
  ) => {
    const state = pieces[piece.id];
    if (state.snapped) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingId(piece.id);
    dragOriginRef.current = {
      id: piece.id,
      pointerX: e.clientX,
      pointerY: e.clientY,
      startX: state.x,
      startY: state.y,
    };
  };

  const handlePointerMove = (
    e: React.PointerEvent<HTMLDivElement>,
    piece: UiPieceConfig
  ) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.id !== piece.id) return;

    const dx = e.clientX - origin.pointerX;
    const dy = e.clientY - origin.pointerY;
    const { x, y } = clampOffset(piece, origin.startX + dx, origin.startY + dy);
    const dist = Math.hypot(x, y);

    setNearSlotId(dist <= SNAP_DISTANCE_PX ? piece.id : null);
    setPieces((prev) => ({
      ...prev,
      [piece.id]: {
        x,
        y,
        rot: reducedMotion ? 0 : Math.max(-8, Math.min(8, piece.initialOffset.rot * Math.min(1, dist / 90))),
        snapped: false,
      },
    }));
  };

  const handlePointerEnd = (piece: UiPieceConfig) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.id !== piece.id) return;
    dragOriginRef.current = null;
    setDraggingId(null);

    const current = pieces[piece.id];
    if (!current) return;
    const dist = Math.hypot(current.x, current.y);
    if (dist <= SNAP_DISTANCE_PX) {
      snapPiece(piece.id);
    } else {
      setNearSlotId(null);
    }
  };

  const handlePieceKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    piece: UiPieceConfig
  ) => {
    const state = pieces[piece.id];
    if (state.snapped) return;

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      snapPiece(piece.id);
      return;
    }

    const step = e.shiftKey ? 44 : 22;
    let nx = state.x;
    let ny = state.y;

    if (e.key === 'ArrowLeft') nx -= step;
    else if (e.key === 'ArrowRight') nx += step;
    else if (e.key === 'ArrowUp') ny -= step;
    else if (e.key === 'ArrowDown') ny += step;
    else return;

    e.preventDefault();
    const clamped = clampOffset(piece, nx, ny);
    const dist = Math.hypot(clamped.x, clamped.y);
    if (dist <= SNAP_DISTANCE_PX) {
      snapPiece(piece.id);
    } else {
      setPieces((prev) => ({
        ...prev,
        [piece.id]: {
          x: clamped.x,
          y: clamped.y,
          rot: reducedMotion ? 0 : state.rot,
          snapped: false,
        },
      }));
    }
  };

  return (
    <>
      <SeoHead
        title={SEO_META.notFound.title}
        description={SEO_META.notFound.description}
        ogTitle={SEO_META.notFound.ogTitle}
        ogDescription={SEO_META.notFound.ogDescription}
        canonicalPath="/404"
        noIndex
      />

      <section className="site-shell pt-12 sm:pt-18 pb-20 sm:pb-28">
        {/* Top Metadata + Plain Accessible Home Fallback Always Reachable */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-10 border-b border-[var(--border-hairline)]">
          <p className="mono-label text-[var(--ink-tertiary)]">
            404 · HTTP Not Found
          </p>

          <Link
            to="/"
            className="editorial-link min-h-[44px] text-[13px] font-medium text-[var(--ink-primary)] hover:opacity-75 transition-opacity"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>

        {/* Single Page H1 */}
        <div className="site-grid gap-y-6 items-end mb-12 sm:mb-14">
          <div className="col-span-4 sm:col-span-8 lg:col-span-8">
            <h1 className="font-display text-[clamp(2.25rem,5.4vw,4.75rem)] font-semibold tracking-[-0.03em] leading-[1.04] text-[var(--ink-primary)] max-w-[18ch]">
              404 — This page failed the usability test.
            </h1>
          </div>

          <div className="col-span-4 sm:col-span-8 lg:col-span-4 flex flex-col lg:items-end justify-end gap-3">
            <p className="text-[14px] text-[var(--ink-secondary)] leading-relaxed lg:text-right max-w-[36ch]">
              Drag each broken UI block into its target grid slot—or focus a block and press{' '}
              <kbd className="px-1.5 py-0.5 text-[11px] font-mono-tabular border border-[var(--border-strong)] bg-[var(--bg-elevated)]">
                Enter
              </kbd>{' '}
              to snap it in place.
            </p>
          </div>
        </div>

        {/* Progress Header Strip ("Fixing UX… 0–100%") */}
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
          <div className="px-5 sm:px-7 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0 flex-1">
              <span
                aria-live="polite"
                className="mono-label text-[var(--ink-primary)] font-medium whitespace-nowrap"
              >
                {isComplete ? 'UX fixed · 100%' : `Fixing UX… ${progressPct}%`}
              </span>
              <div
                role="progressbar"
                aria-valuenow={progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Layout alignment progress"
                className="h-1.5 w-full max-w-[260px] bg-[var(--bg-surface)] overflow-hidden"
              >
                <div
                  className="h-full w-full bg-[var(--accent)] origin-left transition-transform duration-300 ease-out"
                  style={{ transform: `scaleX(${progressPct / 100})` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              {!isComplete ? (
                <button
                  type="button"
                  onClick={fixAll}
                  className="min-h-[44px] px-4 rounded-full text-xs font-medium border border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] hover:border-[var(--accent)] transition-colors whitespace-nowrap"
                >
                  Auto-align UI
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resetBoard}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full text-xs font-medium border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Break again</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Misaligned Grid Canvas */}
          <div
            ref={boardRef}
            className="relative w-full h-[420px] sm:h-[460px] overflow-hidden bg-[var(--bg-canvas)]/55 select-none touch-none"
          >
            {/* Dashed Target Grid Slots */}
            {UI_PIECES.map((piece) => {
              const state = pieces[piece.id];
              const isNear = nearSlotId === piece.id;
              return (
                <div
                  key={`slot-${piece.id}`}
                  aria-hidden="true"
                  style={{
                    left: `${piece.slot.leftPct}%`,
                    top: `${piece.slot.topPct}%`,
                    width: `${piece.slot.widthPct}%`,
                    height: `${piece.slot.heightPct}%`,
                  }}
                  className={`absolute border border-dashed transition-colors duration-200 flex items-center justify-center px-3 text-center ${
                    state.snapped
                      ? 'border-transparent'
                      : isNear
                        ? 'border-[var(--ink-primary)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-strong)]'
                  }`}
                >
                  {!state.snapped && (
                    <span className="mono-label text-[var(--ink-tertiary)]">
                      Slot {piece.index} · {piece.title}
                    </span>
                  )}
                </div>
              );
            })}

            {/* Draggable / Keyboard-Snappable UI Modules */}
            {UI_PIECES.map((piece) => {
              const state = pieces[piece.id];
              const isDragging = draggingId === piece.id;
              const transformValue = `translate3d(${state.x}px, ${state.y}px, 0) rotate(${
                reducedMotion ? 0 : state.rot
              }deg)`;

              return (
                <div
                  key={piece.id}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    state.snapped
                      ? `${piece.index} ${piece.title} aligned in place`
                      : `${piece.index} ${piece.title} misaligned. Drag to ${piece.hint}, use Arrow keys to move, or press Enter to snap into grid.`
                  }
                  onPointerDown={(e) => handlePointerDown(e, piece)}
                  onPointerMove={(e) => handlePointerMove(e, piece)}
                  onPointerUp={() => handlePointerEnd(piece)}
                  onPointerCancel={() => handlePointerEnd(piece)}
                  onKeyDown={(e) => handlePieceKeyDown(e, piece)}
                  style={{
                    left: `${piece.slot.leftPct}%`,
                    top: `${piece.slot.topPct}%`,
                    width: `${piece.slot.widthPct}%`,
                    height: `${piece.slot.heightPct}%`,
                    transform: transformValue,
                    transition: isDragging
                      ? 'none'
                      : reducedMotion
                        ? 'none'
                        : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1), border-color 200ms ease',
                  }}
                  className={`absolute z-10 p-3 sm:p-4 border flex flex-col justify-between focus-visible:z-30 ${
                    state.snapped
                      ? 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] cursor-default'
                      : isDragging
                        ? 'bg-[var(--bg-elevated)] border-[var(--ink-primary)] cursor-grabbing z-20'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-strong)] hover:border-[var(--ink-primary)] cursor-grab'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono-label text-[var(--ink-tertiary)]">/{piece.index}</span>
                    {state.snapped ? (
                      <span className="inline-flex items-center gap-1 mono-label text-[var(--available-green)]">
                        <Check className="w-3 h-3" aria-hidden="true" />
                        <span>Aligned</span>
                      </span>
                    ) : (
                      <GripHorizontal
                        className="w-4 h-4 text-[var(--ink-tertiary)]"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div>
                    <p className="font-display text-sm sm:text-base font-medium tracking-[-0.02em] text-[var(--ink-primary)] leading-tight truncate">
                      {piece.title}
                    </p>
                    <p className="text-[11px] sm:text-xs text-[var(--ink-secondary)] mt-0.5 truncate">
                      {state.snapped ? 'Snapped to grid' : piece.hint}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Completion Banner (reveals primary Back to Home CTA at 100%) */}
          <div className="px-5 sm:px-7 py-5 border-t border-[var(--border-hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--bg-elevated)]">
            <p className="text-sm text-[var(--ink-secondary)]">
              {isComplete
                ? 'All UI modules aligned — layout passed the usability test.'
                : `${snappedCount} of ${UI_PIECES.length} modules aligned cleanly.`}
            </p>

            {isComplete ? (
              <Link
                to="/"
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full text-sm font-medium bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 w-fit"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full text-sm font-medium border border-[var(--border-hairline)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 w-fit"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Back to Home</span>
              </Link>
            )}
          </div>
        </div>

        {/* Links to Popular Pages Below */}
        <div className="mt-16 sm:mt-20 pt-10 border-t border-[var(--border-hairline)]">
          <div className="flex items-center justify-between pb-6 border-b border-[var(--border-hairline)]">
            <h2 className="font-display text-lg font-medium tracking-[-0.03em] text-[var(--ink-primary)]">
              Popular pages
            </h2>
            <span className="mono-label text-[var(--ink-tertiary)]">
              /{String(POPULAR_PAGES.length).padStart(2, '0')}
            </span>
          </div>

          <ul className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
            {POPULAR_PAGES.map((page) => (
              <li key={page.to}>
                <Link
                  to={page.to}
                  className="group py-4 sm:py-5 min-h-[44px] site-grid items-center hover:bg-[var(--bg-elevated)] px-2 -mx-2 transition-colors"
                >
                  <span className="col-span-1 mono-label text-[var(--ink-tertiary)]">
                    /{page.index}
                  </span>
                  <span className="col-span-3 sm:col-span-3 lg:col-span-4 font-display text-base sm:text-lg font-medium tracking-[-0.02em] text-[var(--ink-primary)]">
                    {page.label}
                  </span>
                  <span className="hidden sm:block sm:col-span-3 lg:col-span-6 text-sm text-[var(--ink-secondary)]">
                    {page.description}
                  </span>
                  <span className="hidden sm:flex sm:col-span-1 justify-end text-[var(--ink-tertiary)] group-hover:text-[var(--ink-primary)] transition-colors">
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
