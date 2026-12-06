import { useState } from 'react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { EXPERIENCE_DATA } from '../data/site';
import { useReducedMotion } from '../hooks/usePreferences';
import { HtmlComment } from './HtmlComment';

export function ExperienceAccordion({
  defaultExpandedFirst = false,
}: {
  defaultExpandedFirst?: boolean;
}) {
  const reduced = useReducedMotion();
  const [openIds, setOpenIds] = useState<string[]>(
    defaultExpandedFirst ? [EXPERIENCE_DATA[0].id] : []
  );

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allOpen = openIds.length === EXPERIENCE_DATA.length;

  const toggleAll = () => {
    setOpenIds(allOpen ? [] : EXPERIENCE_DATA.map((item) => item.id));
  };

  return (
    <div>
      <div className="flex items-center justify-between pb-4 border-b border-[var(--border-hairline)] text-xs text-[var(--ink-tertiary)]">
        <span>Select a role to view details</span>
        <button
          type="button"
          onClick={toggleAll}
          className="editorial-link text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
        >
          {allOpen ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      <div className="divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)]">
        {EXPERIENCE_DATA.map((item) => {
          const isOpen = openIds.includes(item.id);
          const panelId = `exp-panel-${item.id}`;

          return (
            <article key={item.id} className="group">
              {item.conflictNote && <HtmlComment text={item.conflictNote} />}

              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="w-full text-left py-6 sm:py-7 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline hover:bg-[var(--bg-surface)]/60 px-2 -mx-2 transition-colors duration-200 rounded-sm"
              >
                <div className="md:col-span-5">
                  <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)] group-hover:text-[var(--accent)] transition-colors">
                    {item.company}
                  </h3>
                </div>

                <div className="md:col-span-4 flex flex-wrap items-center gap-x-2 text-[15px] text-[var(--ink-secondary)]">
                  <span>{item.role}</span>
                  {item.location && (
                    <>
                      <span aria-hidden="true" className="text-[var(--ink-tertiary)]">
                        ·
                      </span>
                      <span className="text-[var(--ink-tertiary)]">{item.location}</span>
                    </>
                  )}
                </div>

                <div className="md:col-span-3 flex items-center justify-between md:justify-end gap-4 mt-1 md:mt-0">
                  <span className="font-mono-tabular text-[13px] text-[var(--ink-tertiary)] whitespace-nowrap">
                    {item.period}
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 inline-flex items-center justify-center border border-[var(--border-hairline)] text-[var(--ink-secondary)] group-hover:border-[var(--border-strong)] group-hover:text-[var(--ink-primary)] transition-colors shrink-0"
                  >
                    {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                  </span>
                </div>
              </button>

              <div
                id={panelId}
                inert={!isOpen || undefined}
                className={`grid transition-[grid-template-rows,opacity] ${
                  reduced ? 'duration-0' : 'duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]'
                } ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
              >
                <div className="overflow-hidden">
                  <div className="pb-8 pt-1 md:pl-[41.666%] pr-2 sm:pr-6">
                      <ul className="space-y-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                        {item.highlights.map((bullet, idx) => (
                          <li key={idx} className="flex gap-3">
                            <span
                              aria-hidden="true"
                              className="text-[var(--ink-tertiary)] select-none mt-0.5"
                            >
                              —
                            </span>
                            <span>
                              {bullet.lead && (
                                <strong className="font-medium text-[var(--ink-primary)]">
                                  {bullet.href ? (
                                    <a
                                      href={bullet.href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-0.5 hover:opacity-75 transition-opacity underline underline-offset-4 decoration-[var(--border-strong)]"
                                    >
                                      {bullet.lead}
                                      <ArrowUpRight className="w-3.5 h-3.5 inline" aria-hidden="true" />
                                    </a>
                                  ) : (
                                    bullet.lead
                                  )}
                                </strong>
                              )}{' '}
                              {bullet.text}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {item.tools && (
                        <p className="mt-5 pt-4 border-t border-[var(--border-hairline)] text-[13px] text-[var(--ink-tertiary)]">
                          <span className="text-[var(--ink-secondary)] font-medium">Tools: </span>
                          {item.tools}
                        </p>
                      )}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
