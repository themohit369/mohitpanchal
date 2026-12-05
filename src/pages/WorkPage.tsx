import { useState } from 'react';
import { PROJECT_GROUPS, ProjectItem, PROJECTS_DATA, SEO_META, SITE_CONFIG } from '../data/site';
import { WorkViewMode } from '../hooks/usePreferences';
import { getWebsiteSchema, SeoHead } from '../components/SeoHead';
import { FadeUp, TextReveal } from '../components/MotionPrimitives';
import { ProjectCollection } from '../components/ProjectCollection';

interface WorkPageProps {
  viewMode: WorkViewMode;
  onChangeViewMode: (mode: WorkViewMode) => void;
}

export function WorkPage({ viewMode, onChangeViewMode }: WorkPageProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectItem['group'] | 'all'>('all');

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: SEO_META.work.ogTitle,
    description: SEO_META.work.description,
    url: `${SITE_CONFIG.siteUrl}/work`,
  };

  return (
    <>
      <SeoHead
        title={SEO_META.work.title}
        description={SEO_META.work.description}
        ogTitle={SEO_META.work.ogTitle}
        ogDescription={SEO_META.work.ogDescription}
        canonicalPath="/work"
        jsonLd={[getWebsiteSchema(), collectionSchema]}
      />

      <div className="site-shell pt-12 sm:pt-16 lg:pt-20 pb-12">
        <header className="pb-10 sm:pb-14">
          <p className="font-mono-tabular text-xs text-[var(--ink-tertiary)] mb-4">
            <span className="text-[var(--accent-mark)]">/</span>Product Design &amp; UI/UX
          </p>
          <h1 className="font-display text-[clamp(2.65rem,6.4vw,5.75rem)] font-semibold tracking-[-0.03em] leading-[1.05] text-[var(--ink-primary)]">
            <TextReveal hero>Selected Work</TextReveal>
          </h1>

          {/* Interactive Category Filter Pills */}
          <FadeUp delay={0.12} hero className="mt-8 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              aria-pressed={activeFilter === 'all'}
              className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                activeFilter === 'all'
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)]'
              }`}
            >
              All ({PROJECTS_DATA.length})
            </button>

            {PROJECT_GROUPS.map((group) => {
              const count = PROJECTS_DATA.filter((p) => p.group === group.id).length;
              const active = activeFilter === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveFilter(group.id)}
                  aria-pressed={active}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {group.workTitle} ({count})
                </button>
              );
            })}
          </FadeUp>
        </header>

        <ProjectCollection
          projects={PROJECTS_DATA}
          variant="work"
          viewMode={viewMode}
          onChangeViewMode={onChangeViewMode}
          activeGroupFilter={activeFilter}
        />
      </div>
    </>
  );
}
