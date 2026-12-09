import { ArrowUpRight } from 'lucide-react';
import { useCmsContent } from '../hooks/useCmsContent';

export function ToolsStack() {
  const { about } = useCmsContent();
  return (
    <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
      {about.toolsStackData.map((group) => (
        <div
          key={group.index}
          className="grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-start"
        >
          <div className="flex items-baseline gap-4 sm:col-span-4">
            <span className="font-mono-tabular text-[12px] text-[var(--ink-tertiary)]">
              {group.index}
            </span>
            <h4 className="font-display text-lg font-medium tracking-[-0.015em] text-[var(--ink-primary)]">
              {group.name}
            </h4>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2.5 sm:col-span-8">
            {group.tools.map((tool) =>
              tool.href ? (
                <a
                  key={tool.name}
                  href={tool.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link inline-flex items-center gap-1 text-[15px] text-[var(--ink-primary)]"
                >
                  <span>{tool.name}</span>
                  <ArrowUpRight className="h-3 w-3 text-[var(--ink-tertiary)]" />
                </a>
              ) : (
                <span key={tool.name} className="text-[15px] text-[var(--ink-secondary)]">
                  {tool.name}
                </span>
              )
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
