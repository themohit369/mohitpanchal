import { Link } from 'react-router-dom';

export type BreadcrumbItem = { label: string; href?: string };

/** Small breadcrumb trail for the extra/guide pages (Laws of UX, Atomic Design, Resume). */
export function Breadcrumbs({
  items,
  className = '',
}: {
  items: BreadcrumbItem[];
  className?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className={`mb-4 ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5 mono-label text-[var(--ink-tertiary)]">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link
                to={item.href}
                className="transition-colors hover:text-[var(--ink-primary)]"
              >
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-[var(--ink-primary)]">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
