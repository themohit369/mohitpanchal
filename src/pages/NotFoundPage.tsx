import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { notFoundModules, popularPagesData, seoConfig } from '../data/site';
import { useSeoHead } from '../hooks/usePortfolioState';
import { RevealLines } from '../components/Reveal';
import { ChamferButton } from '../components/ChamferButton';

export function NotFoundPage() {
  useSeoHead({
    title: seoConfig.notFound.title,
    description: seoConfig.notFound.description,
    path: '/404',
    ogTitle: seoConfig.notFound.ogTitle,
    ogDescription: seoConfig.notFound.ogDescription,
    robots: 'noindex, follow',
  });

  const [snappedIds, setSnappedIds] = useState<string[]>([]);
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const allSolved = snappedIds.length === notFoundModules.length;

  const snapModule = (id: string) => {
    setSnappedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setSelectedModuleId(null);
    setDraggedId(null);
  };

  const resetLayout = () => {
    setSnappedIds([]);
    setSelectedModuleId(null);
    setDraggedId(null);
  };

  const handleSlotDrop = (slotId: string, e: React.DragEvent) => {
    e.preventDefault();
    const incomingId = e.dataTransfer.getData('text/plain') || draggedId;
    if (incomingId === slotId) {
      snapModule(slotId);
    }
    setDraggedId(null);
  };

  return (
    <div className="animate-mp-route py-12 sm:py-16">
      <div className="site-shell">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">/ Error 404 · Usability Test</span>
          <span className="mono-label text-[var(--ink-secondary)]">
            {snappedIds.length} / {notFoundModules.length} modules aligned
          </span>
        </div>

        <RevealLines
          as="h1"
          lines={['404 — This page failed', 'the usability test.']}
          className="font-display text-[clamp(2.3rem,5vw,4.4rem)] font-medium leading-[0.98] tracking-[-0.035em] text-[var(--ink-primary)]"
          dataSpec="404-heading"
        />

        <p className="mt-5 max-w-2xl text-[17px] leading-[1.55] text-[var(--ink-secondary)]">
          Drag or click each misplaced UI component into its matching grid slot below to recover the
          wireframe layout, or jump straight back to a working page.
        </p>

        {/* Interactive Wireframe Recovery Canvas */}
        <div className="site-grid mt-10 gap-y-8">
          {/* Left: Target Grid Wireframe */}
          <div className="col-span-4 sm:col-span-8 lg:col-span-7">
            <div className="relative h-[360px] w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] sm:h-[400px]">
              {notFoundModules.map((mod) => {
                const isSnapped = snappedIds.includes(mod.id);
                return (
                  <div
                    key={mod.id}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleSlotDrop(mod.id, e)}
                    onClick={() => {
                      if (selectedModuleId === mod.id) snapModule(mod.id);
                    }}
                    style={{
                      left: `${mod.slot.leftPct}%`,
                      top: `${mod.slot.topPct}%`,
                      width: `${mod.slot.widthPct}%`,
                      height: `${mod.slot.heightPct}%`,
                    }}
                    className={`absolute flex flex-col items-center justify-center border p-2 text-center transition-all ${
                      isSnapped
                        ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                        : selectedModuleId === mod.id
                          ? 'cursor-pointer border-dashed border-[var(--ink-primary)] bg-[var(--inspect-blue)]/40 text-[var(--ink-primary)]'
                          : 'border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)]/60 text-[var(--ink-tertiary)]'
                    }`}
                  >
                    <span className="font-mono-tabular text-[11px]">{mod.index}</span>
                    <span className="font-display text-[15px] font-medium">{mod.title}</span>
                    <span className="hidden mono-label text-[11px] opacity-75 sm:block">
                      {isSnapped ? 'Aligned ✓' : mod.hint}
                    </span>
                  </div>
                );
              })}
            </div>

            {allSolved && (
              <div className="animate-mp-fade mt-4 flex flex-wrap items-center justify-between gap-4 border border-[var(--available-green)] bg-[var(--available-green)]/10 p-4">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[var(--available-green)]" />
                  <span className="mono-label text-[var(--ink-primary)]">
                    Grid restored — usability test passed.
                  </span>
                </div>
                <div className="flex gap-2">
                  <ChamferButton to="/" variant="primary" size="sm">
                    Return Home
                  </ChamferButton>
                  <button
                    type="button"
                    onClick={resetLayout}
                    className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-3 py-1.5 mono-label"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: Draggable / Click-to-place Misplaced Modules */}
          <div className="col-span-4 space-y-6 sm:col-span-8 lg:col-span-5">
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                <span className="mono-label text-[var(--ink-primary)]">Misplaced Modules</span>
                <button
                  type="button"
                  onClick={resetLayout}
                  className="cursor-pointer mono-label text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)]"
                >
                  Reset
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {notFoundModules.map((mod) => {
                  const isSnapped = snappedIds.includes(mod.id);
                  const isSelected = selectedModuleId === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      draggable={!isSnapped}
                      disabled={isSnapped}
                      onDragStart={(e) => {
                        setDraggedId(mod.id);
                        e.dataTransfer.setData('text/plain', mod.id);
                      }}
                      onClick={() => setSelectedModuleId(mod.id)}
                      className={`flex cursor-grab items-center justify-between border px-4 py-3 text-left transition-colors active:cursor-grabbing ${
                        isSnapped
                          ? 'border-[var(--border-hairline)] opacity-40'
                          : isSelected
                            ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-hover)]'
                      }`}
                    >
                      <div>
                        <span className="block font-mono-tabular text-[11px] opacity-70">
                          {mod.index} · {mod.hint}
                        </span>
                        <span className="font-display text-[17px] font-medium">{mod.title}</span>
                      </div>
                      <span className="mono-label">
                        {isSnapped ? 'Placed' : isSelected ? 'Tap target →' : 'Drag / Select'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Popular Pages Directory */}
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
              <p className="mb-3 mono-label text-[var(--ink-tertiary)]">Popular Pages</p>
              <div className="divide-y divide-[var(--border-hairline)]">
                {popularPagesData.map((p) => (
                  <Link
                    key={p.to}
                    to={p.to}
                    className="group flex items-center justify-between py-2.5 transition-colors hover:text-[var(--ink-secondary)]"
                  >
                    <div>
                      <span className="mr-2 font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                        {p.index}
                      </span>
                      <span className="font-medium text-[var(--ink-primary)]">{p.label}</span>
                    </div>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-tertiary)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
