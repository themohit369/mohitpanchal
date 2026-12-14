import { useState } from 'react';
import {
  ArrowRight,
  Atom,
  CheckCircle2,
  Code2,
  Copy,
  ExternalLink,
  Layers,
  Layout,
  Search,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AtomicStage, atomicStages } from '../data/atomicDesign';
import { usePortfolioState } from '../hooks/usePortfolioState';

export function AtomicAssembler() {
  const [activeStageId, setActiveStageId] = useState<AtomicStage['id']>('atoms');
  const { showToast } = usePortfolioState();
  const currentStage = atomicStages.find((s) => s.id === activeStageId) || atomicStages[0];

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code).then(() => {
      showToast('Copied code snippet to clipboard');
    }).catch(() => {
      showToast('Unable to copy to clipboard');
    });
  };

  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8">
      {/* Stage Selector Tabs */}
      <div className="border-b border-[var(--border-hairline)] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="mono-label text-[var(--ink-tertiary)]">Interactive Architecture Simulator</span>
            <h3 className="font-display text-2xl font-medium tracking-tight text-[var(--ink-primary)]">
              The 5 Atomic Stages in Action
            </h3>
          </div>
          <span className="mono-label text-[var(--accent-fg)] bg-[var(--accent)] px-2.5 py-1 font-medium">
            Stage {currentStage.index} · {currentStage.name}
          </span>
        </div>

        {/* 5 Stage Navigation Buttons */}
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {atomicStages.map((stage) => {
            const active = stage.id === activeStageId;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStageId(stage.id)}
                className={`flex cursor-pointer flex-col p-3 text-left transition-colors ${
                  active
                    ? 'border border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)] shadow-sm'
                    : 'border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span className="font-mono-tabular text-[11px] opacity-75">{stage.index}</span>
                <span className="mt-1 font-display text-[15px] font-medium tracking-tight">{stage.name}</span>
                <span className="text-[11px] mono-label opacity-70 truncate">{stage.kicker}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Live Visualization & Details */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Left Explanation Column */}
        <div className="lg:col-span-5 space-y-5">
          <div>
            <span className="mono-label uppercase text-[var(--ink-tertiary)]">{currentStage.kicker}</span>
            <h4 className="mt-1 font-display text-2xl font-medium text-[var(--ink-primary)]">
              {currentStage.name}
            </h4>
            <p className="mt-2 text-[15px] leading-[1.55] text-[var(--ink-secondary)]">
              {currentStage.tagline}
            </p>
          </div>

          <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2">
            <span className="mono-label text-[var(--ink-tertiary)] block">Chemistry Analogy:</span>
            <p className="text-[13.5px] leading-[1.5] text-[var(--ink-primary)]">
              {currentStage.chemistryMetaphor}
            </p>
          </div>

          <div className="space-y-2">
            <span className="mono-label text-[var(--ink-tertiary)] block">Mohit’s Systems Lens:</span>
            <p className="text-[14px] leading-[1.55] text-[var(--ink-secondary)]">
              {currentStage.mohitPerspective}
            </p>
          </div>

          <div className="border-t border-[var(--border-hairline)] pt-4">
            <span className="mono-label text-[var(--ink-primary)] font-medium block">Key Principle:</span>
            <p className="mt-1 text-[13.5px] text-[var(--ink-primary)] font-medium">
              {currentStage.keyTakeaway}
            </p>
          </div>
        </div>

        {/* Right Live Interactive Visual Simulator */}
        <div className="lg:col-span-7 space-y-6">
          <div className="border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <span className="mono-label text-[var(--ink-tertiary)]">Live Render Output</span>
              <span className="mono-label text-[11px] text-[var(--ink-secondary)]">Interactive Component Preview</span>
            </div>

            {/* STAGE 1: ATOMS */}
            {activeStageId === 'atoms' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 text-center">
                    <span className="h-6 w-6 mx-auto block rounded-md bg-[#b2ffe1] border border-black/20" />
                    <span className="mt-2 block mono-label text-[11px]">var(--accent)</span>
                    <span className="font-mono-tabular text-[10px] text-[var(--ink-tertiary)]">#b2ffe1</span>
                  </div>
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 text-center">
                    <span className="h-6 w-6 mx-auto block rounded-md bg-[#212224]" />
                    <span className="mt-2 block mono-label text-[11px]">var(--ink-primary)</span>
                    <span className="font-mono-tabular text-[10px] text-[var(--ink-tertiary)]">#212224</span>
                  </div>
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 text-center">
                    <span className="h-6 w-6 mx-auto block rounded-md bg-[#d2d5d9] border border-black/20" />
                    <span className="mt-2 block mono-label text-[11px]">var(--bg-canvas)</span>
                    <span className="font-mono-tabular text-[10px] text-[var(--ink-tertiary)]">#d2d5d9</span>
                  </div>
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3 text-center">
                    <Atom className="h-6 w-6 mx-auto text-[var(--ink-primary)]" />
                    <span className="mt-2 block mono-label text-[11px]">SVG Glyph Atom</span>
                    <span className="font-mono-tabular text-[10px] text-[var(--ink-tertiary)]">&lt;svg&gt;</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    className="chamfer-btn bg-[var(--accent)] px-4 py-2 font-mono text-[12px] font-medium text-[var(--accent-fg)]"
                  >
                    Primary Button Atom
                  </button>
                  <button
                    type="button"
                    className="border border-[var(--border-strong)] bg-transparent px-4 py-2 font-mono text-[12px] text-[var(--ink-primary)]"
                  >
                    Secondary Button Atom
                  </button>
                  <input
                    type="text"
                    readOnly
                    value="Input text atom..."
                    className="border border-[var(--border-strong)] bg-transparent px-3 py-1.5 font-mono text-[12px] text-[var(--ink-secondary)] w-40"
                  />
                </div>
              </div>
            )}

            {/* STAGE 2: MOLECULES */}
            {activeStageId === 'molecules' && (
              <div className="space-y-5">
                <p className="text-[13.5px] text-[var(--ink-secondary)]">
                  Atoms bonded together into single-purpose interactive units:
                </p>

                {/* Search Form Molecule */}
                <div className="border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4">
                  <span className="mono-label text-[11px] text-[var(--ink-tertiary)] block mb-2">
                    Search Molecule: [Search Icon Atom] + [Input Atom] + [Action Button Atom]
                  </span>
                  <div className="flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1.5">
                    <Search className="h-4 w-4 text-[var(--ink-secondary)] ml-2" />
                    <input
                      type="text"
                      placeholder="Search design systems, tokens, components..."
                      className="w-full bg-transparent px-2 py-1 text-[13px] text-[var(--ink-primary)] outline-none"
                    />
                    <button
                      type="button"
                      className="chamfer-btn bg-[var(--accent)] px-4 py-1.5 font-mono text-[12px] font-medium text-[var(--accent-fg)]"
                    >
                      Find
                    </button>
                  </div>
                </div>

                {/* Metric Badge Molecule */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[var(--available-green)]" />
                    <span className="font-mono-tabular text-[13px] font-medium text-[var(--ink-primary)]">
                      100% WCAG AA Passing
                    </span>
                  </div>
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2 flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[var(--ink-primary)]" />
                    <span className="font-mono-tabular text-[13px] text-[var(--ink-secondary)]">
                      28 Living Components
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 3: ORGANISMS */}
            {activeStageId === 'organisms' && (
              <div className="space-y-4">
                <span className="mono-label text-[11px] text-[var(--ink-tertiary)] block">
                  Organism: Complete Standalone Header Section
                </span>
                <div className="border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-3">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 bg-[var(--ink-primary)] text-[var(--bg-canvas)] flex items-center justify-center font-mono text-xs font-bold">
                        MP
                      </div>
                      <span className="font-display font-medium text-[15px]">Mohit Panchal</span>
                    </div>

                    <div className="flex items-center gap-4 text-[12px] mono-label text-[var(--ink-secondary)]">
                      <span className="text-[var(--ink-primary)] font-medium">Work</span>
                      <span>About</span>
                      <span>Tech Stack</span>
                      <span>Laws of UX</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="border border-[var(--border-hairline)] px-2.5 py-1 text-[11px] mono-label">
                        Theme: Dark
                      </span>
                      <button
                        type="button"
                        className="chamfer-btn bg-[var(--accent)] px-3 py-1 text-[11px] font-mono text-[var(--accent-fg)] font-medium"
                      >
                        Contact
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-[12px] text-[var(--ink-tertiary)] mono-label">
                    <span>Organism Status: Assembled from 4 distinct molecules &amp; 8 atoms</span>
                    <span className="text-[var(--available-green)]">✓ Fully Responsive</span>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 4: TEMPLATES */}
            {activeStageId === 'templates' && (
              <div className="space-y-3">
                <span className="mono-label text-[11px] text-[var(--ink-tertiary)] block">
                  Template Wireframe: Structural Layout Skeleton with Slot Architecture
                </span>
                <div className="border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4 space-y-3 font-mono text-[11px]">
                  <div className="border border-dashed border-[var(--ink-tertiary)] p-2 text-center text-[var(--ink-secondary)]">
                    [SLOT: Global Navigation Organism]
                  </div>
                  <div className="grid grid-cols-12 gap-3">
                    <div className="col-span-8 border border-dashed border-[var(--ink-tertiary)] p-6 space-y-2">
                      <div className="h-4 w-1/3 bg-[var(--border-hairline)]" />
                      <div className="h-8 w-4/5 bg-[var(--border-hairline)]" />
                      <div className="h-3 w-full bg-[var(--border-hairline)] mt-3" />
                      <div className="h-3 w-2/3 bg-[var(--border-hairline)]" />
                      <p className="mt-4 text-[10px] text-[var(--ink-tertiary)]">[SLOT: Hero Copy &amp; CTAs]</p>
                    </div>
                    <div className="col-span-4 border border-dashed border-[var(--ink-tertiary)] p-6 flex flex-col items-center justify-center text-center">
                      <Layout className="h-8 w-8 text-[var(--ink-tertiary)] mb-2" />
                      <span className="text-[10px] text-[var(--ink-tertiary)]">[SLOT: Media Showcase]</span>
                    </div>
                  </div>
                  <div className="border border-dashed border-[var(--ink-tertiary)] p-3 text-center text-[var(--ink-secondary)]">
                    [SLOT: Multi-Column Project Matrix Organism]
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 5: PAGES */}
            {activeStageId === 'pages' && (
              <div className="space-y-3">
                <span className="mono-label text-[11px] text-[var(--ink-tertiary)] block">
                  Production Page: Real Content, Real Copy, High-Fidelity Validation
                </span>
                <div className="border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2 text-[12px] mono-label">
                    <span>PowerPack Elements Case Study Page</span>
                    <span className="text-[var(--available-green)]">● Live Production</span>
                  </div>

                  <div>
                    <span className="mono-label text-[var(--ink-tertiary)]">Case Study · Product Design</span>
                    <h5 className="font-display text-xl font-medium text-[var(--ink-primary)] mt-1">
                      WordPress Addons Suite Redesign (2.6M+ Users)
                    </h5>
                    <p className="mt-2 text-[13.5px] leading-[1.5] text-[var(--ink-secondary)]">
                      Redesigned core plugin interface, widget catalog, and responsive visual design system, resulting in a 34% increase in user retention.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <span className="bg-[var(--accent)] text-[var(--accent-fg)] px-3 py-1 font-mono text-xs font-medium">
                      2.6M+ Downloads
                    </span>
                    <span className="border border-[var(--border-hairline)] px-3 py-1 font-mono text-xs text-[var(--ink-secondary)]">
                      WordPress / Elementor
                    </span>
                    <span className="border border-[var(--border-hairline)] px-3 py-1 font-mono text-xs text-[var(--ink-secondary)]">
                      UI/UX Design
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Code & Token Viewer for Current Stage */}
          <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-2 mb-3">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-[var(--ink-secondary)]" />
                <span className="mono-label text-[11px] text-[var(--ink-primary)]">
                  {currentStage.tokensOrCode.caption}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyCode(currentStage.tokensOrCode.code)}
                className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2 py-0.5 mono-label text-[10.5px] hover:border-[var(--border-strong)]"
              >
                <Copy className="h-3 w-3" />
                <span>Copy Code</span>
              </button>
            </div>
            <pre className="font-mono text-[12px] leading-[1.5] text-[var(--ink-primary)] whitespace-pre-wrap break-words">
              <code className="whitespace-pre-wrap break-words">{currentStage.tokensOrCode.code}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
