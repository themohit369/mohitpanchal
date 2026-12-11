import { useEffect, useRef, useState } from 'react';
import { GOOGLE_FONTS } from '../data/googleFonts';

// Locally hosted custom fonts (not on Google Fonts) — shown first in the
// picker. Each must have an @font-face rule in index.css pointing at a file
// in public/fonts. Add new custom fonts here when a file is installed.
export const CUSTOM_FONTS: string[] = ['APK Avionica', 'Baunk', 'Miratrix', 'Dx Neuegrid Free Personal Use'];

// Free Awwwards-style fonts (Fontshare, free for commercial use) — also
// locally hosted in public/fonts with @font-face rules in index.css.
// Shown as their own group in the picker, between Custom and Google Fonts.
export const AWWWARDS_FONTS: string[] = [
  'Clash Display',
  'Satoshi',
  'General Sans',
  'Cabinet Grotesk',
  'Gambarino',
  'Boska',
  'Sentient',
  'Tanker',
  'Melodrama',
  'Gambetta',
];

// Every font that lives in public/fonts (never fetch these from Google Fonts).
export const LOCAL_FONTS: string[] = [...CUSTOM_FONTS, ...AWWWARDS_FONTS];

/**
 * Searchable picker over the full Google Fonts catalog.
 * Same look as the dashboard's text inputs; typing filters the list,
 * clicking a name picks it. Any name can still be typed freely
 * (system fonts like SF Mono, or fonts not in the catalog).
 *
 * Scrolling notes:
 * - mousedown inside the list is prevented from stealing focus, so the
 *   list stays open while the scrollbar is dragged.
 * - overscroll-contain stops the page behind from scrolling when the
 *   list hits its top/bottom edge.
 * - ArrowUp/ArrowDown move through options, Enter picks, Escape closes.
 */
export function FontPicker({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [activeIndex, setActiveIndex] = useState(-1);
  const closeTimer = useRef<number | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const needle = query.trim().toLowerCase();
  const match = (f: string) => needle === '' || f.toLowerCase().includes(needle);
  // Grouped by source so it is always clear which font is Custom, which is
  // a free Awwwards (Fontshare) font, and which is a Google Font.
  const sections: { label: string; fonts: string[] }[] = [
    { label: 'Custom', fonts: CUSTOM_FONTS.filter(match) },
    { label: 'Awwwards', fonts: AWWWARDS_FONTS.filter(match) },
    { label: 'Google Fonts', fonts: GOOGLE_FONTS.filter(match) },
  ].filter((s) => s.fonts.length > 0);
  const shown = sections.flatMap((s) => s.fonts);
  const filtered = shown;

  // Live preview: load the top results' font files so each option renders
  // in its own font. Only the first 20 of the current filter (plus the
  // selected value) are fetched; the rest fall back to the dashboard font
  // until they enter the top 20. Local fonts are already loaded via
  // @font-face, so they are left out of the Google Fonts request.
  useEffect(() => {
    const names = Array.from(new Set([value, ...shown.slice(0, 20)].filter(Boolean))).filter(
      (n) => !LOCAL_FONTS.includes(n),
    );
    if (names.length === 0) return;
    const href = `https://fonts.googleapis.com/css2?${names
      .map((n) => `family=${encodeURIComponent(n).replace(/%20/g, '+')}`)
      .join('&')}&display=swap`;
    let link = document.querySelector<HTMLLinkElement>('#fontpicker-preview');
    if (!link) {
      link = document.createElement('link');
      link.id = 'fontpicker-preview';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    if (link.href !== href) link.href = href;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needle, value]);

  useEffect(() => {
    setActiveIndex(-1);
  }, [needle]);

  useEffect(() => {
    if (activeIndex >= 0) {
      optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex]);

  const pick = (font: string) => {
    setQuery(font);
    onChange(font);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, shown.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      if (open && activeIndex >= 0 && shown[activeIndex]) {
        e.preventDefault();
        pick(shown[activeIndex]);
      } else {
        setOpen(false);
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          closeTimer.current = window.setTimeout(() => setOpen(false), 150);
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        style={{ fontFamily: value ? `'${value}', sans-serif` : undefined }}
        className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
      />
      {open && (
        <div
          data-lenis-prevent
          onMouseDown={(e) => e.preventDefault()}
          className="mp-thin-scroll absolute right-0 left-0 z-30 mt-1 max-h-64 overflow-y-auto overscroll-contain border border-[var(--border-strong)] bg-[var(--bg-canvas)] shadow-lg"
        >
          <div className="border-b border-[var(--border-hairline)] px-3 py-1.5 mono-label text-[var(--ink-tertiary)]">
            {filtered.length === 0
              ? 'No match — press Enter to keep what you typed'
              : `Custom · Awwwards · Google Fonts — ${filtered.length.toLocaleString('en-IN')} total, scroll for all`}
          </div>
          {(() => {
            let idx = -1;
            return sections.map((section) => (
              <div key={section.label}>
                <div className="sticky top-0 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1 mono-label text-[var(--ink-secondary)]">
                  {section.label}
                  {section.label === 'Awwwards' ? ' — free (Fontshare)' : ''}
                  {section.label === 'Custom' ? ' — your fonts' : ''}
                </div>
                {section.fonts.map((font) => {
                  idx += 1;
                  const i = idx;
                  return (
                    <button
                      key={font}
                      ref={(el) => {
                        optionRefs.current[i] = el;
                      }}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        pick(font);
                      }}
                      style={{ fontFamily: `'${font}', sans-serif` }}
                      className={`block w-full cursor-pointer px-3 py-1.5 text-left text-[13.5px] ${
                        font === value
                          ? 'bg-[var(--accent)] font-medium text-[var(--accent-fg)]'
                          : i === activeIndex
                            ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                            : 'text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {font}
                    </button>
                  );
                })}
              </div>
            ));
          })()}
        </div>
      )}
    </div>
  );
}
