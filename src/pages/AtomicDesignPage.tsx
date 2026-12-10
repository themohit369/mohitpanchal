import { useState } from 'react';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import {
  atomicChapters,
  atomicMapping,
  atomicPrinciples,
  atomicStages,
} from '../data/atomicDesign';
import { useSeoHead } from '../hooks/usePortfolioState';
import { RevealLines } from '../components/Reveal';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ChamferButton } from '../components/ChamferButton';

export function AtomicDesignPage() {
  const [stageId, setStageId] = useState(atomicStages[0].id);

  useSeoHead({
    title: 'Atomic Design — Interactive Study Guide & Systems Architecture | Mohit Panchal',
    description:
      'Interactive study guide to Brad Frost’s Atomic Design: the five stages from atoms to pages, chapter summaries, and practitioner principles curated by Mohit Panchal.',
    path: '/atomic-design',
  });

  const activeStage = atomicStages.find((s) => s.id === stageId) || atomicStages[0];

  return (
    <div className="animate-mp-route py-12 sm:py-16">
      <div className="site-shell">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Atomic Design' }]} />

        {/* Top bar — same pattern as Laws of UX */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">/07 · Atomic Design</span>
          <span className="mono-label text-[var(--ink-secondary)]">
            5 Stages · 5 Chapters · 5 Principles
          </span>
        </div>

        {/* Hero — same pattern as Laws of UX: title + subtitle left, PDF button right */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <RevealLines
              as="h1"
              lines={['Atomic Design', 'Methodology & Manual']}
              className="font-display text-[clamp(2.5rem,5.5vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.035em] text-[var(--ink-primary)]"
            />
            <p className="mt-4 max-w-2xl text-[16px] leading-[1.55] text-[var(--ink-secondary)] sm:text-[17px]">
              Crafting modular, living design systems from the atomic level up — not as isolated
              canvas pages, but as hierarchical user interface ecosystems.
            </p>
          </div>

          <ChamferButton
            href="/atomic-design.pdf"
            external
            variant="secondary"
            size="md"
            icon="download"
          >
            Download PDF Guide
          </ChamferButton>
        </div>

        {/* Attribution card */}
        <div className="mt-10 rounded-lg border border-[var(--border-hairline)] bg-white p-5 shadow-[0_1px_2px_rgba(33,34,36,0.06)] sm:p-6 dark:bg-[var(--bg-elevated)] dark:shadow-none">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[var(--accent)] text-[var(--accent-fg)]">
                <BookOpen className="h-5 w-5" />
              </span>
              <div>
                <p className="mono-label text-[var(--ink-tertiary)]">
                  Foundational Attribution &amp; Credits
                </p>
                <h2 className="mt-1 font-display text-[19px] font-medium leading-[1.2] tracking-[-0.01em] text-[var(--ink-primary)]">
                  Original Work by Brad Frost (2016)
                </h2>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <ChamferButton
                href="https://atomicdesign.bradfrost.com/"
                external
                variant="secondary"
                size="sm"
                icon="arrow-up-right"
              >
                Read Original Book Free
              </ChamferButton>
              <ChamferButton
                href="https://bradfrost.com/"
                external
                variant="secondary"
                size="sm"
                icon="arrow-up-right"
              >
                bradfrost.com
              </ChamferButton>
            </div>
          </div>
          <p className="mt-4 border-t border-[var(--border-hairline)] pt-4 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
            All core methodology, chemical terminology, and structural principles originate from
            Brad Frost&rsquo;s book &ldquo;Atomic Design&rdquo;. This guide is an editorial study
            guide and interactive systems translation curated by Mohit Panchal for product
            designers, front-end engineers, and design system practitioners.
          </p>
          <p className="mt-4 mono-label text-[var(--ink-secondary)]">
            License: Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0) ·
            Curator: Mohit Panchal · 10+ Years UI/UX Craft
          </p>
        </div>

        {/* Interactive Experience — The 5 Atomic Stages */}
        <section className="mt-12 sm:mt-14">
          <p className="mono-label text-[var(--ink-tertiary)]">Interactive Experience</p>
          <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] font-medium leading-[1.05] tracking-[-0.03em] text-[var(--ink-primary)]">
            The 5 Atomic Stages in Living Color
          </h2>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-[1.55] text-[var(--ink-secondary)]">
            Step through Atoms, Molecules, Organisms, Templates, and Pages to witness a modern
            interface assemble itself from foundational design tokens into production
            deliverables.
          </p>

          <p className="mt-8 mono-label text-[var(--ink-primary)]">
            Interactive Architecture Simulator
          </p>

          {/* Stage selector */}
          <div className="mt-4 flex flex-wrap gap-2">
            {atomicStages.map((stage) => (
              <button
                key={stage.id}
                type="button"
                onClick={() => setStageId(stage.id)}
                className={`cursor-pointer border px-3.5 py-2 mono-label transition-colors ${
                  stageId === stage.id
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Stage {stage.index} · {stage.name}
              </button>
            ))}
          </div>

          {/* Active stage detail */}
          <div className="mt-6 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8">
            <p className="mono-label text-[var(--ink-tertiary)]">
              The 5 Atomic Stages in Action
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
              <span className="mono-label text-[var(--ink-tertiary)]">
                Stage {activeStage.index} · {activeStage.kicker}
              </span>
              <span className="mono-label text-[var(--ink-secondary)]">{activeStage.name}</span>
            </div>

            <h3 className="mt-5 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-medium leading-[1.03] tracking-[-0.03em] text-[var(--ink-primary)]">
              {activeStage.name}
            </h3>
            <p className="mt-3 text-[17px] font-medium leading-[1.45] text-[var(--ink-primary)]">
              {activeStage.definition}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="border-t border-[var(--border-hairline)] pt-4">
                <p className="mono-label text-[var(--ink-primary)]">Chemistry Analogy</p>
                <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]">
                  {activeStage.chemistry}
                </p>
              </div>
              <div className="border-t border-[var(--border-hairline)] pt-4">
                <p className="mono-label text-[var(--ink-primary)]">UI Definition</p>
                <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]">
                  {activeStage.uiDefinition}
                </p>
              </div>
              <div className="border-t border-[var(--border-hairline)] pt-4">
                <p className="mono-label text-[var(--ink-primary)]">
                  Mohit&rsquo;s Systems Lens
                </p>
                <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]">
                  {activeStage.lens}
                </p>
              </div>
              <div className="border-t border-[var(--border-hairline)] pt-4">
                <p className="mono-label text-[var(--ink-primary)]">Key Principle</p>
                <p className="mt-2 text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]">
                  {activeStage.principle}
                </p>
              </div>
            </div>

            {/* Live render output — token swatches + primitive button (Atoms) */}
            {activeStage.id === 'atoms' && (
              <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
                <p className="mono-label text-[var(--ink-tertiary)]">
                  Live Render Output · Interactive Component Preview
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-5">
                  <span className="inline-flex items-center gap-2 font-mono-tabular text-[12.5px] text-[var(--ink-secondary)]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-4 rounded-sm border border-[var(--border-hairline)]"
                      style={{ backgroundColor: '#b2ffe1' }}
                    />
                    var(--accent) #b2ffe1
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono-tabular text-[12.5px] text-[var(--ink-secondary)]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-4 rounded-sm border border-[var(--border-hairline)]"
                      style={{ backgroundColor: '#212224' }}
                    />
                    var(--ink-primary) #212224
                  </span>
                  <span className="inline-flex items-center gap-2 font-mono-tabular text-[12.5px] text-[var(--ink-secondary)]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-4 rounded-sm border border-[var(--border-hairline)]"
                      style={{ backgroundColor: '#d2d5d9' }}
                    />
                    var(--bg-canvas) #d2d5d9
                  </span>
                  <span className="inline-flex items-center bg-[var(--accent)] px-3 py-1.5 font-mono-tabular text-[12px] text-[var(--accent-fg)]">
                    Button Atom
                  </span>
                </div>
              </div>
            )}

            {/* Real-world examples */}
            <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
              <p className="mono-label text-[var(--ink-tertiary)]">Real-world Examples</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {activeStage.examples.map((ex) => (
                  <div
                    key={ex.title}
                    className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-display text-[15.5px] font-medium text-[var(--ink-primary)]">
                        {ex.title}
                      </p>
                      <span className="shrink-0 mono-label text-[var(--ink-tertiary)]">
                        {ex.tag}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[var(--ink-secondary)]">
                      {ex.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Code */}
            <div className="mt-6 border-t border-[var(--border-hairline)] pt-5">
              <p className="mono-label text-[var(--ink-tertiary)]">
                {activeStage.code.lang === 'css' ? 'CSS Tokens' : 'Code'} — {activeStage.name}
              </p>
              <pre className="mt-3 overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 font-mono-tabular text-[12.5px] leading-[1.6] text-[var(--ink-primary)]">
                {activeStage.code.code}
              </pre>
            </div>
          </div>
        </section>

        {/* Practitioner Principles */}
        <section className="mt-12 sm:mt-14">
          <p className="mono-label text-[var(--ink-tertiary)]">Practical Product Thinking</p>
          <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] font-medium leading-[1.05] tracking-[-0.03em] text-[var(--ink-primary)]">
            Hamare Tarike Se: Why Page-Based Design Fails in SaaS
          </h2>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-[1.55] text-[var(--ink-secondary)]">
            Over 10+ years of designing complex software products, WordPress plugin suites, and
            enterprise design systems, one rule has proven absolute: users do not experience pages
            in isolation; they experience a continuous, living ecosystem of design tokens and
            stateful patterns.
          </p>
          <div className="mt-8 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
            {atomicPrinciples.map((p) => (
              <div key={p.index} className="grid grid-cols-[auto_1fr] gap-4 py-5 sm:gap-8">
                <span className="mono-label pt-1 text-[var(--ink-tertiary)]">{p.index}</span>
                <div>
                  <h3 className="font-display text-[clamp(1.2rem,2vw,1.5rem)] font-medium leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)]">
                    {p.title}
                  </h3>
                  <p className="mt-2 max-w-3xl text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                    {p.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* System Translation — mapping table */}
        <section className="mt-12 sm:mt-14">
          <p className="mono-label text-[var(--ink-tertiary)]">System Translation</p>
          <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] font-medium leading-[1.05] tracking-[-0.03em] text-[var(--ink-primary)]">
            Mapping Atomic Hierarchy to Modern React &amp; Figma
          </h2>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-[1.55] text-[var(--ink-secondary)]">
            How Brad Frost&rsquo;s 2016 chemical taxonomy translates into contemporary 2026
            production workflows.
          </p>
          <div className="mt-6 overflow-x-auto border border-[var(--border-hairline)]">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
                  <th className="px-4 py-3 mono-label text-[var(--ink-primary)]">Atomic Level</th>
                  <th className="px-4 py-3 mono-label text-[var(--ink-primary)]">
                    Figma Counterpart
                  </th>
                  <th className="px-4 py-3 mono-label text-[var(--ink-primary)]">
                    React / Tailwind Counterpart
                  </th>
                  <th className="px-4 py-3 mono-label text-[var(--ink-primary)]">
                    Portfolio Example
                  </th>
                </tr>
              </thead>
              <tbody>
                {atomicMapping.map((row) => (
                  <tr
                    key={row.level}
                    className="border-b border-[var(--border-hairline)] last:border-b-0"
                  >
                    <td className="px-4 py-3.5 font-display text-[15px] font-medium text-[var(--ink-primary)]">
                      {row.level}
                    </td>
                    <td className="px-4 py-3.5 text-[14px] leading-[1.5] text-[var(--ink-secondary)]">
                      {row.figma}
                    </td>
                    <td className="px-4 py-3.5 text-[14px] leading-[1.5] text-[var(--ink-secondary)]">
                      {row.react}
                    </td>
                    <td className="px-4 py-3.5 text-[14px] leading-[1.5] text-[var(--ink-secondary)]">
                      {row.example}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Book chapters */}
        <section className="mt-12 sm:mt-14">
          <p className="mono-label text-[var(--ink-tertiary)]">Complete Literary Guide</p>
          <h2 className="mt-2 font-display text-[clamp(1.6rem,3vw,2.25rem)] font-medium leading-[1.05] tracking-[-0.03em] text-[var(--ink-primary)]">
            Brad Frost&rsquo;s Book: Chapter Summaries &amp; Architectural Notes
          </h2>
          <p className="mt-3 max-w-2xl text-[15.5px] leading-[1.55] text-[var(--ink-secondary)]">
            A comprehensive distillation of the five book chapters published on
            atomicdesign.bradfrost.com.
          </p>
          <div className="mt-6 space-y-5">
            {atomicChapters.map((chapter) => (
              <article
                key={chapter.number}
                className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-7"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-[clamp(1.3rem,2.5vw,1.75rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink-primary)]">
                    Chapter {chapter.number} · {chapter.title}
                  </h3>
                  <span className="mono-label text-[var(--ink-tertiary)]">
                    {chapter.number} / 05
                  </span>
                </div>
                <p className="mt-3 max-w-3xl text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                  {chapter.summary}
                </p>
                <p className="mt-5 mono-label text-[var(--ink-primary)]">
                  Core Concepts from Brad Frost
                </p>
                <ul className="mt-2 space-y-1.5">
                  {chapter.concepts.map((concept) => (
                    <li
                      key={concept}
                      className="flex gap-2 text-[14.5px] leading-[1.55] text-[var(--ink-secondary)]"
                    >
                      <span aria-hidden="true" className="text-[var(--ink-tertiary)]">›</span>
                      <span>{concept}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
                  <p className="mono-label text-[var(--ink-primary)]">
                    Mohit&rsquo;s Production Commentary
                  </p>
                  <p className="mt-2 max-w-3xl text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]">
                    {chapter.commentary}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="https://atomicdesign.bradfrost.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link inline-flex items-center gap-1.5 mono-label text-[var(--ink-primary)]"
            >
              <span>Read the original book free</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://bradfrost.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="editorial-link inline-flex items-center gap-1.5 mono-label text-[var(--ink-primary)]"
            >
              <span>bradfrost.com</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
