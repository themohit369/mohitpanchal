import { useState } from 'react';
import { ProjectGroup } from '../data/projects';
import { seoConfig } from '../data/site';
import { useCmsContent } from '../hooks/useCmsContent';
import { useSeoHead } from '../hooks/usePortfolioState';
import { RevealLines } from '../components/Reveal';
import { ProjectCollection } from '../components/ProjectCollection';
import { ChamferButton } from '../components/ChamferButton';

type FilterId = 'all' | ProjectGroup['id'];

export function WorkPage() {
  const [filter, setFilter] = useState<FilterId>('all');
  const { projects, projectGroups } = useCmsContent();

  useSeoHead({
    title: seoConfig.work.title,
    description: seoConfig.work.description,
    path: '/work',
    ogTitle: seoConfig.work.ogTitle,
    ogDescription: seoConfig.work.ogDescription,
  });

  const filteredItems =
    filter === 'all' ? projects : projects.filter((p) => p.group === filter);

  const filterTabs: { id: FilterId; label: string; count: number }[] = [
    { id: 'all', label: 'All Projects', count: projects.length },
    ...projectGroups.map((g) => ({
      id: g.id as FilterId,
      label: g.workTitle,
      count: projects.filter((p) => p.group === g.id).length,
    })),
  ];

  return (
    <div className="animate-mp-route py-12 sm:py-16">
      <div className="site-shell">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">
            /01 — Archive (01 — {String(projects.length).padStart(2, '0')})
          </span>
          <span className="mono-label text-[var(--ink-secondary)]">
            Case Studies · Brand Systems · Websites · Templates
          </span>
        </div>

        <RevealLines
          as="h1"
          lines={['Selected Work.']}
          className="font-display text-[clamp(2.6rem,5.8vw,5.2rem)] font-medium leading-[0.96] tracking-[-0.036em] text-[var(--ink-primary)]"
          dataSpec="work-page-heading"
        />

        <p className="mt-5 max-w-2xl text-[17px] leading-[1.55] text-[var(--ink-secondary)]">
          Product design case studies, brand identity systems, icon libraries, websites, and UI
          templates built across startups and WordPress product teams.
        </p>

        {/* Category Filters */}
        <div
          role="tablist"
          aria-label="Filter projects by discipline"
          className="mt-8 mb-10 flex flex-wrap gap-2"
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`inline-flex cursor-pointer items-center gap-2 border px-3.5 py-2 mono-label transition-colors ${
                  active
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="opacity-70">({tab.count})</span>
              </button>
            );
          })}
        </div>

        <ProjectCollection items={filteredItems} variant="work" activeGroupFilter={filter} />

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-8">
          <p className="mono-label text-[var(--ink-secondary)]">
            Looking for deeper process breakdowns?
          </p>
          <div className="flex flex-wrap gap-3">
            <ChamferButton to="/work/powerpack-elements" variant="secondary" size="md">
              PowerPack Elements
            </ChamferButton>
            <ChamferButton to="/work/max-addons" variant="secondary" size="md">
              Max Addons
            </ChamferButton>
          </div>
        </div>
      </div>
    </div>
  );
}
