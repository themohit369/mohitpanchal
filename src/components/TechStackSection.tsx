import { useState } from 'react';
import {
  ArrowUpRight,
  Blocks,
  Code2,
  Compass,
  Figma,
  Layers,
  PenTool,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useCmsContent } from '../hooks/useCmsContent';
import { ChamferButton } from './ChamferButton';

function getToolGlyph(name: string, groupIndex: string) {
  const lower = name.toLowerCase();
  if (lower.includes('figma')) return Figma;
  if (lower.includes('photoshop') || lower.includes('illustrator') || lower.includes('xd')) {
    return PenTool;
  }
  if (lower.includes('react') || lower.includes('html') || lower.includes('css')) return Code2;
  if (lower.includes('ai')) return Sparkles;
  if (lower.includes('design system')) return Layers;
  if (lower.includes('accessibility') || lower.includes('wcag')) return Compass;
  if (groupIndex === '02') return Blocks;
  return Wrench;
}

function getHostname(href?: string): string | null {
  if (!href) return null;
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return null;
  }
}

export function TechStackSection() {
  const { about } = useCmsContent();
  const groups = about.toolsStackData;
  const [selectedGroup, setSelectedGroup] = useState<string>('all');

  const visibleGroups =
    selectedGroup === 'all' ? groups : groups.filter((g) => g.index === selectedGroup);

  const totalTools = groups.reduce((acc, g) => acc + g.tools.length, 0);

  return (
    <section
      id="tech-stack"
      className="border-t border-[var(--border-hairline)] py-[var(--section-py)]"
    >
      <div className="site-shell">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">03 · Tech Stack</span>
          <span className="font-mono-tabular text-[12px] tracking-[0.03em] text-[var(--ink-secondary)]">
            {String(groups.length).padStart(2, '0')} Disciplines ·{' '}
            {String(totalTools).padStart(2, '0')} Tools
          </span>
        </div>

        <div className="site-grid gap-y-12">
          {/* Left sticky intro & discipline filter */}
          <div className="col-span-4 sm:col-span-8 lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <h2
                className="font-display text-[clamp(2rem,3.4vw,3.1rem)] font-medium leading-[1.03] tracking-[-0.03em] text-[var(--ink-primary)]"
                data-spec="tech-stack-heading"
              >
                Tools &amp; systems I design and build with.
              </h2>

              <p className="mt-4 text-[16px] leading-[1.55] text-[var(--ink-secondary)]">
                From component libraries in Figma and visual craft in Adobe Creative Suite to
                front-end prototyping in React and AI-assisted workflows.
              </p>

              {/* Interactive discipline filter tabs */}
              <div
                role="tablist"
                aria-label="Filter tech stack by discipline"
                className="mt-7 flex flex-wrap gap-2"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedGroup === 'all'}
                  onClick={() => setSelectedGroup('all')}
                  className={`cursor-pointer whitespace-nowrap shrink-0 border px-3 py-2 mono-label transition-colors duration-150 ${
                    selectedGroup === 'all'
                      ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  All ({String(totalTools).padStart(2, '0')})
                </button>
                {groups.map((group) => {
                  const active = selectedGroup === group.index;
                  return (
                    <button
                      key={group.index}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedGroup(group.index)}
                      className={`cursor-pointer whitespace-nowrap shrink-0 border px-3 py-2 mono-label transition-colors duration-150 ${
                        active
                          ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {group.index} · {group.name}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8">
                <ChamferButton to="/work" variant="secondary" size="md" icon="arrow-right">
                  See them in action
                </ChamferButton>
              </div>
            </div>
          </div>

          {/* Right structured stack groups */}
          <div
            className="col-span-4 space-y-10 sm:col-span-8 lg:col-span-7 lg:col-start-6"
            data-spec="tech-stack-grid"
          >
            {visibleGroups.map((group) => (
              <div key={group.index} className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-[var(--border-hairline)] pb-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono-tabular text-[12px] text-[var(--ink-tertiary)]">
                      {group.index}
                    </span>
                    <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-[var(--ink-primary)] sm:text-2xl">
                      {group.name}
                    </h3>
                  </div>
                  <span className="font-mono-tabular text-[12px] text-[var(--ink-tertiary)]">
                    {String(group.tools.length).padStart(2, '0')} tools
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {group.tools.map((tool, tIdx) => {
                    const Icon = getToolGlyph(tool.name, group.index);
                    const host = getHostname(tool.href);
                    const itemNumber = `${group.index}.${String(tIdx + 1).padStart(2, '0')}`;

                    const inner = (
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-primary)] transition-colors duration-150 group-hover:border-[var(--ink-primary)] group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-fg)]">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                                {itemNumber}
                              </span>
                              {host && (
                                <span className="truncate font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                                  · {host}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate font-display text-[17px] font-medium tracking-[-0.015em] text-[var(--ink-primary)]">
                              {tool.name}
                            </p>
                          </div>
                        </div>

                        {tool.href && (
                          <ArrowUpRight
                            className="mt-1 h-4 w-4 shrink-0 text-[var(--ink-tertiary)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink-primary)]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    );

                    if (tool.href) {
                      return (
                        <a
                          key={tool.name}
                          href={tool.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="chamfer-card group block border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
                        >
                          {inner}
                        </a>
                      );
                    }

                    return (
                      <div
                        key={tool.name}
                        className="chamfer-card group border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 transition-colors duration-150 hover:border-[var(--border-strong)]"
                      >
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Quiet unboxed typographic metadata summary of Core Capabilities */}
            {about.aboutCopy.skills.length > 0 && (
              <div className="border-t border-[var(--border-hairline)] pt-6">
                <span className="mono-label text-[var(--ink-tertiary)]">Core Capabilities</span>
                <p className="mt-2.5 text-[15px] leading-[1.65] text-[var(--ink-secondary)]">
                  {about.aboutCopy.skills.join(' · ')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
