import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useCmsContent } from '../hooks/useCmsContent';
import { ChamferButton } from './ChamferButton';

export function ExperienceTimeline({
  kicker,
  metaRight,
  heading,
  body,
  ctaLabel,
  compact = false,
}: {
  kicker: string;
  metaRight: string;
  heading: string;
  body: string;
  ctaLabel: string;
  compact?: boolean;
}) {
  const { experience, site } = useCmsContent();
  const firstId = experience[0]?.id || 'default';
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [activeId, setActiveId] = useState<string>(firstId);

  const rulerYears = useMemo(() => {
    if (experience.length === 0) {
      return [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016];
    }
    const minY = Math.min(...experience.map((r) => r.startYear));
    const maxY = Math.max(...experience.map((r) => r.endYear));
    const span: number[] = [];
    for (let y = maxY; y >= minY; y--) {
      span.push(y);
    }
    return span;
  }, [experience]);

  const allExpanded = experience.length > 0 && experience.every((r) => openIds[r.id]);
  const anyOpen = experience.some((r) => openIds[r.id]);

  const toggleRole = (id: string) => {
    setActiveId(id);
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    if (allExpanded) {
      setOpenIds({});
    } else {
      const next: Record<string, boolean> = {};
      experience.forEach((r) => {
        next[r.id] = true;
      });
      setOpenIds(next);
    }
  };

  const activeRole = experience.find((r) => r.id === activeId) || experience[0];

  return (
    <section className="py-[var(--section-py)]">
      <div className="site-shell">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">{kicker}</span>
          <span className="mono-label text-[var(--ink-secondary)]">{metaRight}</span>
        </div>

        <div className="site-grid gap-y-12">
          {/* Left Sticky Header + Vertical Year Ruler */}
          <div className="col-span-4 sm:col-span-8 lg:col-span-4">
            <div>
              <h2
                className="font-display text-[clamp(2rem,3.4vw,3.1rem)] font-medium leading-[1.03] tracking-[-0.03em] text-[var(--ink-primary)]"
                data-spec="experience-heading"
              >
                {heading}
              </h2>
              {!compact && (
                <p className="mt-4 text-[16px] leading-[1.55] text-[var(--ink-secondary)]">{body}</p>
              )}

              <div className="mt-10 flex flex-wrap items-center gap-3">
                {site.resumeHref ? (
                  <ChamferButton
                    href={site.resumeHref}
                    external
                    variant="primary"
                    size={compact ? "lg" : "md"}
                    icon="arrow-up-right"
                  >
                    {ctaLabel}
                  </ChamferButton>
                ) : null}
                {!compact && (
                <button
                  type="button"
                  onClick={toggleAll}
                  className="cursor-pointer border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2.5 mono-label text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
                >
                  {allExpanded ? 'Collapse all' : 'Expand all'}
                </button>
                )}
              </div>

              {/* Dynamic Vertical Year Ruler */}
              {!compact && activeRole && (
                <div
                  className="mt-10 hidden border-l border-[var(--border-hairline)] pl-4 lg:block"
                  aria-label="Career year span ruler"
                >
                  <div className="flex flex-col gap-1.5">
                    {rulerYears.map((yr) => {
                      const inActiveSpan = yr >= activeRole.startYear && yr <= activeRole.endYear;
                      return (
                        <div key={yr} className="flex items-center gap-3">
                          <span
                            className={`h-[1px] transition-[background-color,border-color,color,transform] duration-200 ${
                              inActiveSpan
                                ? 'w-5 bg-[var(--ink-primary)]'
                                : 'w-2 bg-[var(--border-hairline)]'
                            }`}
                          />
                          <span
                            className={`font-mono-tabular text-[11.5px] transition-colors ${
                              inActiveSpan
                                ? 'font-medium text-[var(--ink-primary)]'
                                : 'text-[var(--ink-tertiary)]'
                            }`}
                          >
                            {yr}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Accordion Rows */}
          <div className="col-span-4 sm:col-span-8 lg:col-span-7 lg:col-start-6">
            {!compact && (
              <p className="mb-3 mono-label text-[var(--ink-tertiary)]">
                Select a role to view details
              </p>
            )}
            <div className={compact ? "" : "divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]"}>
              {experience.map((role) => {
                const isOpen = Boolean(openIds[role.id]);
                if (compact) {
                  return (
                    <div
                      key={role.id}
                      className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-[var(--border-hairline)] py-5 last:border-b"
                    >
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-[var(--ink-primary)] sm:text-2xl">
                          {role.company}
                        </h3>
                        <p className="text-[15px] text-[var(--ink-secondary)]">{role.role}</p>
                      </div>
                      <span className="mono-label shrink-0 text-[var(--ink-secondary)]">{role.period}</span>
                    </div>
                  );
                }
                return (
                  <div
                    key={role.id}
                    onMouseEnter={() => {
                      setActiveId(role.id);
                      setOpenIds({ [role.id]: true });
                    }}
                    onMouseLeave={() =>
                      setOpenIds((prev) => ({ ...prev, [role.id]: false }))
                    }
                    className={`py-1 transition-[opacity,transform] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
                      anyOpen && !isOpen ? 'opacity-25' : 'opacity-100'
                    } ${isOpen ? '-translate-y-2' : 'translate-y-0'}`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleRole(role.id)}
                      aria-expanded={isOpen}
                      aria-controls={`exp-panel-${role.id}`}
                      className="group flex w-full cursor-pointer items-start justify-between gap-4 py-5 text-left"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="mono-label text-[var(--ink-secondary)]">
                            {role.period}
                          </span>
                          {role.location && (
                            <span className="mono-label text-[var(--ink-tertiary)]">
                              · {role.location}
                            </span>
                          )}
                        </div>
                        <h3
                          className={`origin-left font-display text-xl font-medium tracking-[-0.02em] text-[var(--ink-primary)] transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] sm:text-2xl ${
                            isOpen ? 'scale-[1.08]' : 'scale-100'
                          }`}
                        >
                          {role.role}
                        </h3>
                        <p className="text-[15px] text-[var(--ink-secondary)]">{role.company}</p>
                      </div>

                      <span
                        className={`mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center border transition-[background-color,border-color,color,transform] duration-200 ${
                          isOpen
                            ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] group-hover:border-[var(--border-strong)]'
                        }`}
                        aria-hidden="true"
                      >
                        <Plus
                          className={`h-4 w-4 transition-transform duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? 'rotate-45' : 'rotate-0'
                          }`}
                        />
                      </span>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      }`}
                    >
                      <div className="min-h-0 overflow-hidden">
                      <div
                        id={`exp-panel-${role.id}`}
                        aria-hidden={!isOpen}
                        className="pb-6 pr-2 sm:pr-10"
                      >
                        <ul className="space-y-2.5 text-[15.5px] leading-[1.55] text-[var(--ink-secondary)]">
                          {role.highlights.map((hl, idx) => (
                            <li key={idx} className="flex items-start gap-3">
                              <span
                                className="mt-2.5 h-1 w-1 shrink-0 bg-[var(--ink-primary)]"
                                aria-hidden="true"
                              />
                              <span>
                                {hl.lead &&
                                  (hl.href ? (
                                    <a
                                      href={hl.href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      tabIndex={isOpen ? 0 : -1}
                                      className="editorial-link font-medium text-[var(--ink-primary)]"
                                    >
                                      {hl.lead}
                                    </a>
                                  ) : (
                                    <strong className="font-medium text-[var(--ink-primary)]">
                                      {hl.lead}
                                    </strong>
                                  ))}
                                {hl.lead ? ' ' : ''}
                                {hl.text}
                              </span>
                            </li>
                          ))}
                        </ul>

                        {role.tools && (
                          <div className="mt-4 border-t border-[var(--border-hairline)] pt-3">
                            <span className="mono-label text-[var(--ink-tertiary)]">Tools: </span>
                            <span className="mono-label text-[var(--ink-secondary)]">{role.tools}</span>
                          </div>
                        )}
                      </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
