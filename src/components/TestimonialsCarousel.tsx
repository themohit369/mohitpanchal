import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCmsContent } from '../hooks/useCmsContent';

export function TestimonialsCarousel() {
  const { testimonials, site } = useCmsContent();
  const [activeIdx, setActiveIdx] = useState(0);

  if (testimonials.length === 0) return null;

  const safeIdx = activeIdx >= testimonials.length ? 0 : activeIdx;
  const current = testimonials[safeIdx];

  const prev = () =>
    setActiveIdx((i) => (i - 1 + testimonials.length) % testimonials.length);
  const next = () => setActiveIdx((i) => (i + 1) % testimonials.length);

  return (
    <section className="py-[var(--section-py)]">
      <div className="site-shell">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">
            {site.homeCopy.testimonialsSection.kicker}
          </span>
          <span className="mono-label text-[var(--ink-secondary)]">
            {site.homeCopy.testimonialsSection.metaRight}
          </span>
        </div>

        <div className="site-grid gap-y-10">
          {/* Left column: Heading + Controls */}
          <div className="col-span-4 flex flex-col justify-between gap-8 sm:col-span-8 lg:col-span-4">
            <div>
              <h2
                className="font-display text-[clamp(2rem,3.4vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--ink-primary)]"
                data-spec="testimonials-heading"
              >
                {site.homeCopy.testimonialsSection.heading}
              </h2>
              <p className="mt-4 font-mono-tabular text-[13px] text-[var(--ink-secondary)]">
                {current.index} — {String(testimonials.length).padStart(2, '0')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous testimonial"
                className="rounded-arrow inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next testimonial"
                className="rounded-arrow inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right column: Fixed-height Grid Stack so switching quotes causes 0px layout shift */}
          <div className="col-span-4 sm:col-span-8 lg:col-span-7 lg:col-start-6">
            <div className="rounded-card border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-10">
              <span
                aria-hidden="true"
                className="block font-display text-5xl leading-none text-[var(--ink-tertiary)] select-none"
              >
                “
              </span>

              {/* All slides share grid cell (col-start-1 row-start-1) -> container height stays locked to the tallest testimonial */}
              <div className="mt-3 grid">
                {testimonials.map((item, i) => {
                  const isActive = i === safeIdx;
                  return (
                    <div
                      key={item.id}
                      aria-hidden={!isActive}
                      className={`col-start-1 row-start-1 flex flex-col justify-between transition-opacity duration-200 ${
                        isActive
                          ? 'visible opacity-100'
                          : 'invisible pointer-events-none select-none opacity-0'
                      }`}
                    >
                      <blockquote className="text-[clamp(1.15rem,2vw,1.55rem)] leading-[1.45] tracking-[-0.015em] text-[var(--ink-primary)]">
                        {item.quote}
                      </blockquote>

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={item.avatar}
                            alt={item.alt}
                            width={48}
                            height={48}
                            loading="lazy"
                            decoding="async"
                            className="h-12 w-12 shrink-0 rounded-lg border border-[var(--border-hairline)] object-cover"
                          />
                          <div>
                            <p className="font-display text-[16px] font-medium text-[var(--ink-primary)]">
                              {item.name}
                            </p>
                            <p className="mono-label text-[var(--ink-secondary)]">
                              {item.role} · {item.company}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Direct selector bar */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {testimonials.map((t, i) => {
                const active = i === safeIdx;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    aria-pressed={active}
                    className={`min-h-11 cursor-pointer border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span className="block font-mono-tabular text-[11px] opacity-75">{t.index}</span>
                    <span className="block truncate text-[13px] font-medium">{t.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
