import { Reveal } from './Reveal';
import { servicesData } from '../data/site';

/* Services — numbered rows, same visual language as the footer link list. */
export function ServicesSection() {
  return (
    <section id="services" className="border-t border-[var(--border-hairline)] py-[var(--section-py)]">
      <div className="site-shell">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="mono-label text-[var(--ink-tertiary)]">/02 · Services</span>
            <h2 className="mt-2 font-display text-[clamp(2rem,3.4vw,3.1rem)] font-medium leading-[1.03] tracking-[-0.03em] text-[var(--ink-primary)]">
              What I can do for you
            </h2>
          </div>
          <span className="mono-label text-[var(--ink-secondary)]">Remote · Worldwide</span>
        </div>
        <div className="site-grid gap-y-6">
          {servicesData.map((s, i) => (
            <Reveal key={s.title} delay={i * 50} className="col-span-4 sm:col-span-4 lg:col-span-4">
              <div className="rounded-card flex h-full flex-col border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 transition-colors duration-150 hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]">
                <span className="font-mono-tabular text-[12px] text-[var(--ink-tertiary)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-8 font-display text-xl font-medium tracking-[-0.02em] text-[var(--ink-primary)] sm:text-2xl">
                  {s.title}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                  {s.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
