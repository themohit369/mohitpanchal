import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronDown, LayoutGrid, List } from 'lucide-react';
import { PROJECT_GROUPS, ProjectItem } from '../data/site';
import { refreshSmoothScroll, WorkViewMode } from '../hooks/usePreferences';
import { FadeUp, ImageReveal } from './MotionPrimitives';
import { SmartImage } from './SmartImage';
import { ProjectLightbox } from './ProjectLightbox';

interface ProjectCollectionProps {
  projects: ProjectItem[];
  variant: 'home' | 'work';
  viewMode: WorkViewMode;
  onChangeViewMode: (mode: WorkViewMode) => void;
  activeGroupFilter?: ProjectItem['group'] | 'all';
}

const MOBILE_GROUP_CAPS: Record<ProjectItem['group'], number> = {
  'case-studies': 2,
  'brand-identity': 4,
  websites: 2,
  templates: 2,
};

export function ProjectCollection({
  projects,
  variant,
  viewMode,
  onChangeViewMode,
  activeGroupFilter = 'all',
}: ProjectCollectionProps) {
  const [hoveredProject, setHoveredProject] = useState<ProjectItem | null>(null);
  const [pointerY, setPointerY] = useState(0);
  const [pointerX, setPointerX] = useState(0);
  const [lightboxProject, setLightboxProject] = useState<ProjectItem | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const visibleGroups = PROJECT_GROUPS.filter((group) => {
    if (activeGroupFilter !== 'all' && group.id !== activeGroupFilter) return false;
    return projects.some((p) => p.group === group.id);
  });

  const lightboxList = projects.filter((p) => !p.href);
  const currentLightboxIndex = lightboxProject
    ? lightboxList.findIndex((p) => p.id === lightboxProject.id)
    : -1;

  const handleRowPointerMove = (e: React.MouseEvent, project: ProjectItem) => {
    setHoveredProject(project);
    setPointerX(e.clientX);
    setPointerY(e.clientY);
  };

  const toggleGroupExpand = (groupId: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
    window.setTimeout(() => refreshSmoothScroll(), 60);
  };

  return (
    <div>
      {/* Minimal Layout View Toggle Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-7 sm:pb-6 sm:mb-10 border-b border-[var(--border-hairline)]">
        <p className="text-[13px] text-[var(--ink-tertiary)] font-mono-tabular">
          /{variant === 'home' ? '01 — 19' : `01 — ${String(projects.length).padStart(2, '0')}`}
          <span className="font-sans ml-3 text-[var(--ink-secondary)]">
            {variant === 'home' ? 'Product, UI/UX + Brand Design' : 'All selected projects'}
          </span>
        </p>

        <div
          role="group"
          aria-label="Project layout view"
          className="inline-flex items-center rounded-full bg-[var(--bg-elevated)] border border-[var(--border-hairline)] p-1 gap-0.5"
        >
          <button
            type="button"
            onClick={() => onChangeViewMode('grid')}
            aria-pressed={viewMode === 'grid'}
            aria-label="Grid view"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'grid'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" strokeWidth={1.7} aria-hidden="true" />
            <span>Grid</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeViewMode('list')}
            aria-pressed={viewMode === 'list'}
            aria-label="List view"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'list'
                ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <List className="w-3.5 h-3.5" strokeWidth={1.7} aria-hidden="true" />
            <span>List</span>
          </button>
        </div>
      </div>

      {/* Project Groups Aligned to Shared 12-Col Grid */}
      <div className="space-y-12 sm:space-y-28">
        {visibleGroups.map((group) => {
          const groupProjects = projects.filter((p) => p.group === group.id);
          const isCaseStudies = group.id === 'case-studies';
          const isBrand = group.id === 'brand-identity';
          const rangeLabel = variant === 'home' ? group.homeRange : group.workRange;
          const subtitleLabel = variant === 'home' ? group.homeSubtitle : group.workSubtitle;

          const mobileCap =
            variant === 'work' && activeGroupFilter !== 'all'
              ? groupProjects.length
              : MOBILE_GROUP_CAPS[group.id];
          const hasMobileOverflow = viewMode === 'grid' && groupProjects.length > mobileCap;
          const isExpanded = Boolean(expandedGroups[group.id]);

          const colSpanClass = isBrand
            ? 'col-span-2 sm:col-span-4 lg:col-span-3'
            : 'col-span-4 sm:col-span-4 lg:col-span-6';

          const sizes = isBrand
            ? '(max-width: 639px) 46vw, (max-width: 1023px) 46vw, 24vw'
            : '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 48vw';

          return (
            <section key={group.id} aria-labelledby={`group-${group.id}`}>
              {/* Group Section Header */}
              <FadeUp className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 mb-6 sm:pb-5 sm:mb-8 border-b border-[var(--border-hairline)]">
                <div className="flex items-baseline justify-between sm:justify-start gap-3">
                  <h2
                    id={`group-${group.id}`}
                    className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)]"
                  >
                    {variant === 'home' ? group.homeTitle : group.workTitle}
                  </h2>
                  <span className="font-mono-tabular text-xs text-[var(--ink-tertiary)] whitespace-nowrap shrink-0">
                    {rangeLabel}
                  </span>
                </div>
                <p className="text-[13px] text-[var(--ink-secondary)]">{subtitleLabel}</p>
              </FadeUp>

              {viewMode === 'grid' ? (
                <>
                  <div className="site-grid gap-y-7 sm:gap-y-14">
                    {groupProjects.map((project, idx) => {
                      const hiddenOnMobile = hasMobileOverflow && !isExpanded && idx >= mobileCap;

                      const cardInner = (
                        <>
                          <ImageReveal
                            parallax={isCaseStudies}
                            delay={(idx % 4) * 0.05}
                            className="p-1.5 sm:p-2 bg-[var(--bg-elevated)] border border-[var(--border-hairline)] group-hover:border-[var(--border-strong)] transition-colors duration-200"
                          >
                            <SmartImage
                              src={project.image}
                              srcSm={project.imageSm}
                              sizes={sizes}
                              alt={project.alt}
                              width={project.width}
                              height={project.height}
                              aspectClassName={isBrand ? 'aspect-[4/3]' : 'aspect-[16/11]'}
                              className="transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                            />
                          </ImageReveal>

                          <div className={`${isBrand ? 'pt-2.5 sm:pt-4' : 'pt-3 sm:pt-4'} flex items-start justify-between gap-3`}>
                            <div className="min-w-0">
                              <div className="flex items-baseline gap-2">
                                {project.year && (
                                  <span className="mono-label text-[var(--ink-tertiary)]">
                                    {project.year}
                                  </span>
                                )}
                                <h3
                                  className={`font-display font-semibold tracking-[-0.03em] text-[var(--ink-primary)] transition-colors ${
                                    isBrand ? 'text-[15px] sm:text-[19px] leading-snug' : 'text-lg sm:text-[19px]'
                                  }`}
                                >
                                  {project.title}
                                </h3>
                              </div>
                              <p
                                className={`mt-0.5 sm:mt-1 text-[var(--ink-secondary)] ${
                                  isBrand ? 'text-[12px] sm:text-[13px] line-clamp-1' : 'text-[13px]'
                                }`}
                              >
                                {project.category}
                              </p>
                            </div>

                            {project.href ? (
                              <span
                                aria-hidden="true"
                                className="mt-1 text-[var(--ink-tertiary)] group-hover:text-[var(--ink-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                              >
                                <ArrowUpRight className="w-4 h-4" strokeWidth={1.6} />
                              </span>
                            ) : (
                              <span className="mono-label text-[var(--ink-tertiary)] mt-1 shrink-0 hidden sm:inline">
                                {project.index}
                              </span>
                            )}
                          </div>
                        </>
                      );

                      return (
                        <article
                          key={project.id}
                          className={`group ${colSpanClass} ${hiddenOnMobile ? 'hidden sm:block' : ''}`}
                        >
                          {project.href ? (
                            <Link to={project.href} className="block focus-visible:outline-offset-4">
                              {cardInner}
                            </Link>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setLightboxProject(project)}
                              className="block w-full text-left focus-visible:outline-offset-4"
                            >
                              {cardInner}
                            </button>
                          )}
                        </article>
                      );
                    })}
                  </div>

                  {hasMobileOverflow && (
                    <div className="mt-6 sm:hidden flex justify-start">
                      <button
                        type="button"
                        onClick={() => toggleGroupExpand(group.id)}
                        aria-expanded={isExpanded}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--ink-primary)] transition-colors"
                      >
                        <span>
                          {isExpanded
                            ? 'Show less'
                            : `Show all ${groupProjects.length} (+${groupProjects.length - mobileCap})`}
                        </span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                /* Editorial List View with Desktop Hover Image-Follow Preview */
                <div
                  className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]"
                  onMouseLeave={() => setHoveredProject(null)}
                >
                  {groupProjects.map((project) => {
                    const rowContent = (
                      <div className="py-3.5 sm:py-6 px-2 -mx-2 site-grid items-center hover:bg-[var(--bg-elevated)] transition-colors duration-150">
                        <span className="col-span-1 mono-label text-[var(--ink-tertiary)]">
                          /{project.index}
                        </span>
                        <h3 className="col-span-3 sm:col-span-4 lg:col-span-5 font-display text-[16px] sm:text-xl font-semibold tracking-[-0.03em] text-[var(--ink-primary)] transition-colors">
                          {project.title}
                        </h3>
                        <p className="col-span-3 col-start-2 sm:col-span-3 sm:col-start-auto lg:col-span-4 text-[13px] sm:text-[14px] text-[var(--ink-secondary)]">
                          {project.category}
                        </p>
                        <div className="hidden lg:flex lg:col-span-2 items-center justify-end gap-2 mono-label text-[var(--ink-tertiary)]">
                          <span>{project.year || (project.href ? 'Case study' : 'Preview')}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 group-hover:text-[var(--ink-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                        </div>
                      </div>
                    );

                    return (
                      <article
                        key={project.id}
                        className="group"
                        onMouseMove={(e) => handleRowPointerMove(e, project)}
                      >
                        {project.href ? (
                          <Link to={project.href} className="block">
                            {rowContent}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setLightboxProject(project)}
                            className="block w-full text-left"
                          >
                            {rowContent}
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Floating Hover Image Preview for Desktop List View (minimal border, no heavy shadow) */}
      {viewMode === 'list' && hoveredProject && (
        <div
          aria-hidden="true"
          className="hidden lg:block fixed z-40 pointer-events-none w-[320px] aspect-[16/11] border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden transition-opacity duration-150"
          style={{
            transform: `translate3d(${Math.min(pointerX + 28, window.innerWidth - 356)}px, ${Math.max(88, Math.min(pointerY - 100, window.innerHeight - 240))}px, 0)`,
            top: 0,
            left: 0,
          }}
        >
          <img
            src={hoveredProject.imageSm || hoveredProject.image}
            alt=""
            width={hoveredProject.width}
            height={hoveredProject.height}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Lightbox Viewer */}
      <ProjectLightbox
        project={lightboxProject}
        onClose={() => setLightboxProject(null)}
        hasNav={lightboxList.length > 1}
        onPrev={() => {
          if (currentLightboxIndex < 0) return;
          const prevIdx = (currentLightboxIndex - 1 + lightboxList.length) % lightboxList.length;
          setLightboxProject(lightboxList[prevIdx]);
        }}
        onNext={() => {
          if (currentLightboxIndex < 0) return;
          const nextIdx = (currentLightboxIndex + 1) % lightboxList.length;
          setLightboxProject(lightboxList[nextIdx]);
        }}
      />
    </div>
  );
}
