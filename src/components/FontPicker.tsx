import { useEffect, useRef, useState } from 'react';

// Locally hosted custom fonts (not on Google Fonts) — shown first in the
// picker. Each must have an @font-face rule in index.css pointing at a file
// in public/fonts. Add new custom fonts here when a file is installed.
export const CUSTOM_FONTS: string[] = ['APK Avionica', 'Dx Neuegrid', 'Funnel Display', 'Zodiak', 'Google Sans Flex', 'Satoshi', 'Geist Mono', 'SF Mono'];

// Every font option is local (public/fonts) or system (SF Mono) —
// Google Fonts were removed entirely on 2026-12-23.
export const LOCAL_FONTS: string[] = [...CUSTOM_FONTS];

/**
 * Searchable picker over the local font options only.
 * Same look as the dashboard's text inputs; typing filters the list,
 * clicking a name picks it.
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
  options,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  options?: string[];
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
  const sections: { label: string; fonts: string[] }[] = [
    { label: 'Local fonts', fonts: (options || CUSTOM_FONTS).filter(match) },
  ].filter((s) => s.fonts.length > 0);
  const shown = sections.flatMap((s) => s.fonts);
  const filtered = shown;

  // Local fonts render in their own face via @font-face — no fetching.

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
              : `Local fonts — ${filtered.length} options`}
          </div>
          {(() => {
            let idx = -1;
            return sections.map((section) => (
              <div key={section.label}>
                <div className="sticky top-0 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-1 mono-label text-[var(--ink-secondary)]">
                  {section.label}
                  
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
