import React from 'react';
import { Link } from 'react-router-dom';

type Variant = 'primary' | 'secondary' | 'subtle';
type Size = 'sm' | 'md' | 'lg';

interface ChamferButtonProps {
  children: React.ReactNode;
  variant?: Variant;
  size?: Size;
  href?: string;
  to?: string;
  external?: boolean;
  download?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  icon?: 'arrow-right' | 'arrow-up-right' | 'download' | 'lock' | 'none';
  ariaLabel?: string;
  disabled?: boolean;
  dataSpec?: string;
}

/* Geist button sizes: small 32px, medium 40px, large 48px */
const SIZE_CLASSES: Record<Size, string> = {
  sm: 'h-8 px-3 text-[13px]',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-5 text-sm',
};

function ActionGlyph({ kind }: { kind: NonNullable<ChamferButtonProps['icon']> }) {
  if (kind === 'none') return null;
  if (kind === 'lock') {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="arrow-pass-icon shrink-0"
      >
        <path
          d="M5 7V5a3 3 0 0 1 6 0v2M3.5 7h9v6h-9z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
      </svg>
    );
  }
  if (kind === 'download') {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="arrow-pass-icon shrink-0"
      >
        <path
          d="M8 2.5v8m0 0L4.75 7.25M8 10.5l3.25-3.25M3 13.25h10"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
      </svg>
    );
  }
  if (kind === 'arrow-right') {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        className="arrow-pass-icon shrink-0"
      >
        <path
          d="M3 8h10m0 0L9.25 4.25M13 8l-3.75 3.75"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
      </svg>
    );
  }
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="arrow-pass-icon shrink-0"
    >
      <path
        d="M4.5 11.5L11.5 4.5M11.5 4.5H5.75M11.5 4.5v5.75"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function ChamferButton({
  children,
  variant = 'primary',
  size = 'md',
  href,
  to,
  external,
  download,
  onClick,
  type = 'button',
  className = '',
  icon = 'arrow-up-right',
  ariaLabel,
  disabled,
  dataSpec,
}: ChamferButtonProps) {
  const showArrowChip = icon !== 'none'; // glyph sits inside the same button block
  // Reserve a stable width so a late font swap cannot grow/shrink the
  // button on refresh (hero buttons visibly jumped). Estimate from the
  // label length at the button's font size + padding + glyph; the real
  // text can still expand the button if it is genuinely wider.
  const labelText = typeof children === 'string' ? children : '';
  const charWidth = size === 'sm' ? 6.9 : 7.45;
  const chromeWidth = (size === 'sm' ? 24 : size === 'md' ? 32 : 40) + (showArrowChip ? 22 : 0);
  const reservedMinWidth = labelText
    ? Math.ceil(labelText.length * charWidth + chromeWidth)
    : undefined;

  /* One single block: label + glyph together on one rounded surface.
     Geist colors: primary = black fill + white text; secondary = white + hairline.
     Colors come from the Vault Tab 01 button controls (--btn-* vars); each
     falls back to the theme token, so an empty control keeps the live look.
     Hover text defaults to the normal text color; the border color is
     transparent when its Border switch is off, so toggling it never shifts
     layout. */
  const bodySurface =
    variant === 'primary'
      ? 'bg-[var(--btn-primary-bg,var(--accent))] text-[var(--btn-primary-text,var(--accent-fg))] border border-[var(--btn-primary-border,transparent)] group-hover/btn:bg-[var(--btn-primary-hover,var(--accent-hover))] group-hover/btn:border-[var(--btn-primary-border-hover,transparent)] group-hover/btn:text-[var(--btn-primary-hover-text,var(--btn-primary-text,var(--accent-fg)))]'
      : variant === 'secondary'
        ? 'bg-[var(--btn-secondary-bg,var(--bg-elevated))] text-[var(--btn-secondary-text,var(--ink-primary))] border border-[var(--btn-secondary-border,var(--border-hairline))] group-hover/btn:bg-[var(--btn-secondary-hover,var(--bg-surface-hover))] group-hover/btn:border-[var(--btn-secondary-border-hover,var(--border-strong))] group-hover/btn:text-[var(--btn-secondary-hover-text,var(--btn-secondary-text,var(--ink-primary)))]'
        : 'bg-[var(--bg-surface-hover)] text-[var(--btn-subtle-text,var(--ink-primary))] border border-[var(--btn-subtle-border,var(--border-hairline))] group-hover/btn:border-[var(--btn-subtle-border-hover,var(--border-strong))] group-hover/btn:bg-[var(--btn-subtle-hover-bg,#ebebeb)] group-hover/btn:text-[var(--btn-subtle-hover-text,var(--btn-subtle-text,var(--ink-primary)))]';

  const inner = (
    <span
      style={reservedMinWidth ? { minWidth: reservedMinWidth } : undefined}
      className={`rounded-btn inline-flex items-center justify-center gap-2 whitespace-nowrap font-sans font-medium tracking-normal transition-[background-color,color,transform] duration-150 active:scale-[0.98] ${SIZE_CLASSES[size]} ${bodySurface}`}
    >
      <span className="whitespace-nowrap">{children}</span>
      {showArrowChip && (
        <span className="inline-flex items-center justify-center overflow-hidden" aria-hidden="true">
          <ActionGlyph kind={icon} />
        </span>
      )}
    </span>
  );

  const wrapperClass = `group-btn group/btn inline-flex items-center select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] disabled:opacity-50 disabled:pointer-events-none ${className}`;

  if (to) {
    return (
      <Link to={to} onClick={onClick} aria-label={ariaLabel} className={wrapperClass} data-spec={dataSpec}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        download={download}
        aria-label={ariaLabel}
        className={wrapperClass}
        data-spec={dataSpec}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      className={wrapperClass}
      data-spec={dataSpec}
    >
      {inner}
    </button>
  );
}

interface EditorialLinkProps {
  children: React.ReactNode;
  to?: string;
  href?: string;
  external?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
  ariaLabel?: string;
}

export function EditorialLink({
  children,
  to,
  href,
  external,
  onClick,
  className = '',
  ariaLabel,
}: EditorialLinkProps) {
  const classes = `editorial-link text-[var(--link-color,var(--ink-primary))] transition-colors duration-200 hover:text-[var(--link-hover,var(--ink-secondary))] ${className}`;

  if (to) {
    return (
      <Link to={to} onClick={onClick} aria-label={ariaLabel} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      onClick={onClick}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      aria-label={ariaLabel}
      className={classes}
    >
      {children}
    </a>
  );
}
