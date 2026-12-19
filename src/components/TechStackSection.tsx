import { useState } from 'react';
import {
  ArrowUpRight,
  Blocks,
  Compass,
  Layers,
  Wrench,
} from 'lucide-react';
import { useCmsContent } from '../hooks/useCmsContent';
import { ChamferButton } from './ChamferButton';
import { BrandIcon } from './BrandIcons';

/**
 * Tool icon — the ORIGINAL brand logo in vector form (Simple Icons SVG
 * paths, plus the Oxygen Builder and SeedProd marks the user supplied as
 * SVG, rendered with fill=currentColor) for every brand that has one.
 * Tools that are not brands (Design Systems, WCAG Accessibility) keep a
 * plain Lucide glyph as before.
 */
function ToolIcon({
  name,
  groupIndex,
  className,
}: {
  name: string;
  groupIndex: string;
  className?: string;
}) {
  const lower = name.toLowerCase();

  let slug: string | null = null;
  if (lower.includes('figma')) slug = 'figma';
  else if (lower.includes('photoshop')) slug = 'adobephotoshop';
  else if (lower.includes('illustrator')) slug = 'adobeillustrator';
  else if (lower.includes('xd')) slug = 'adobexd';
  else if (lower.includes('creative suite') || lower.includes('creative cloud'))
    slug = 'adobecreativecloud';
  else if (lower.includes('canva')) slug = 'canva';
  else if (lower.includes('react')) slug = 'react';
  else if (lower.includes('html') || lower.includes('css')) slug = 'html5';
  else if (lower.includes('elementor')) slug = 'elementor';
  else if (lower.includes('bricks')) slug = 'bricks';
  else if (lower.includes('oxygen')) slug = 'oxygenbuilder';
  else if (lower.includes('seedprod')) slug = 'seedprod';
  else if (lower.includes('claude')) slug = 'claude';
  else if (lower.includes('gemini')) slug = 'googlegemini';
  else if (lower.includes('chatgpt') || lower.includes('openai')) slug = 'openai';
  else if (lower.includes('muse')) slug = 'muse';
  else if (lower.includes('ai studio') || lower.includes('google ai')) slug = 'aistudio';
  else if (lower.includes('slack')) slug = 'slack';
  else if (lower.includes('asana')) slug = 'asana';
  else if (lower.includes('sketch')) slug = 'sketch';
  else if (lower.includes('vs code') || lower.includes('vscode')) slug = 'vscode';
  else if (lower.includes('antigravity')) slug = 'antigravity';

  if (slug) return <BrandIcon slug={slug} className={className} />;

  if (lower.includes('design system'))
    return <Layers className={className} aria-hidden="true" />;
  if (lower.includes('accessibility') || lower.includes('wcag'))
    return <Compass className={className} aria-hidden="true" />;
  if (groupIndex === '02') return <Blocks className={className} aria-hidden="true" />;
  return <Wrench className={className} aria-hidden="true" />;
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
          <span className="mono-label text-[var(--ink-secondary)]">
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
                  <span className="mono-label text-[var(--ink-tertiary)]">
                    {String(group.tools.length).padStart(2, '0')} tools
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {group.tools.map((tool, tIdx) => {
                    const host = getHostname(tool.href);
                    const itemNumber = `${group.index}.${String(tIdx + 1).padStart(2, '0')}`;

                    const inner = (
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="ts-tool-meta font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                                {itemNumber}
                              </span>
                              {host && (
                                <span className="ts-tool-meta truncate font-mono-tabular text-[11px] text-[var(--ink-tertiary)]">
                                  · {host}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 truncate font-display text-[17px] font-medium tracking-[-0.015em] text-[var(--ink-primary)]">
                              {tool.name}
                            </p>
                          </div>
                        </div>

                        <span className="relative mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center text-[var(--ink-tertiary)]">
                          <span
                            className={
                              tool.href
                                ? 'absolute inset-0 inline-flex items-center justify-center transition-opacity duration-150 group-hover:opacity-0'
                                : 'absolute inset-0 inline-flex items-center justify-center transition-colors duration-150 group-hover:text-[var(--ink-primary)]'
                            }
                          >
                            <ToolIcon
                              name={tool.name}
                              groupIndex={group.index}
                              className="h-4 w-4"
                            />
                          </span>
                          {tool.href && (
                            <ArrowUpRight
                              className="absolute inset-0 h-4 w-4 text-[var(--ink-primary)] opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </div>
                    );

                    if (tool.href) {
                      return (
                        <a
                          key={tool.name}
                          href={tool.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-card group block border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
                        >
                          {inner}
                        </a>
                      );
                    }

                    return (
                      <div
                        key={tool.name}
                        className="rounded-card group border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 transition-colors duration-150 hover:border-[var(--border-strong)]"
                      >
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

          </div>
        </div>
      </div>
    </section>
  );
}
