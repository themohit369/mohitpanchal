import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { usePortfolioState } from '../hooks/usePortfolioState';

interface SpacingSides {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

interface RedlineConnector {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  pillX: number;
  pillY: number;
}

interface HoveredSpec {
  left: number;
  top: number;
  width: number;
  height: number;
  parentRect: { left: number; top: number; width: number; height: number } | null;
  padding: SpacingSides;
  margin: SpacingSides;
  connectors: RedlineConnector[];
  badgeLeft: number;
  badgeTop: number;
  tagLabel: string;
  specLine: string;
  boxLine: string;
  swatchColor: string;
  hexText: string;
}

function rgbToHex(rgb: string): string {
  const match = rgb.match(/[\d.]+/g);
  if (!match || match.length < 3) return '#212224';
  const [r, g, b] = match.slice(0, 3).map((n) => Math.min(255, Math.max(0, Math.round(Number(n)))));
  const hex =
    '#' +
    [r, g, b]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  if (match.length > 3 && Number(match[3]) < 1) {
    return `${hex} · ${Math.round(Number(match[3]) * 100)}%`;
  }
  return hex;
}

function resolveColorTokenName(hex: string): string {
  if (hex.startsWith('#212224')) return 'Ink';
  if (hex.startsWith('#5B5B5B')) return 'Text';
  if (hex.startsWith('#46484B')) return 'Ink soft';
  if (hex.startsWith('#DADADA')) return 'Background';
  if (hex.startsWith('#AEFFE0')) return 'Mint';
  if (hex.startsWith('#E5E5E5')) return 'Surface';
  if (hex.startsWith('#0A0A0A')) return 'OLED Canvas';
  return 'Color';
}

function formatSpacingCompact(s: SpacingSides): string {
  const { top, right, bottom, left } = s;
  if (top === 0 && right === 0 && bottom === 0 && left === 0) return '0';
  if (top === right && right === bottom && bottom === left) return `${top}px`;
  if (top === bottom && left === right) return `${top}px ${right}px`;
  return `${top}/${right}/${bottom}/${left}px`;
}

function pxNum(raw: string): number {
  const v = parseFloat(raw);
  return Number.isFinite(v) ? Math.round(v) : 0;
}

const INSPECT_SELECTOR =
  '[data-spec], h1, h2, h3, h4, p, blockquote, a, button, li, img';

export function InspectOverlay() {
  const { inspectMode, toggleInspectMode } = usePortfolioState();
  const { pathname } = useLocation();
  const [hovered, setHovered] = useState<HoveredSpec | null>(null);

  useEffect(() => {
    setHovered(null);
    if (!inspectMode) return;

    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggleInspectMode();
      }
    };

    let rafId = 0;

    const inspectAtPointer = (x: number, y: number, rawTarget: EventTarget | null) => {
      const targetEl = rawTarget instanceof Element ? rawTarget : null;
      if (!targetEl) {
        setHovered(null);
        return;
      }

      if (
        targetEl.closest('[data-inspect-ignore="true"]') ||
        targetEl.closest('.marquee-host')
      ) {
        setHovered(null);
        return;
      }

      const candidate =
        targetEl.closest<HTMLElement>('[data-spec]') ||
        targetEl.closest<HTMLElement>(INSPECT_SELECTOR);

      if (!candidate || candidate === document.body || candidate === document.documentElement) {
        setHovered(null);
        return;
      }

      const rect = candidate.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
        setHovered(null);
        return;
      }

      const cs = window.getComputedStyle(candidate);
      const fontFamily = (cs.fontFamily.split(',')[0] || 'Google Sans Flex')
        .replace(/['"]/g, '')
        .trim();
      const displayFont = fontFamily === 'ui-monospace' ? 'SF Mono' : fontFamily;
      const weight = cs.fontWeight || '400';
      const fontSize = Math.round((parseFloat(cs.fontSize) || 16) * 10) / 10;
      const rawLh = parseFloat(cs.lineHeight);
      const lineHeight = Number.isFinite(rawLh) ? Math.round(rawLh * 10) / 10 : 'auto';

      const padding: SpacingSides = {
        top: pxNum(cs.paddingTop),
        right: pxNum(cs.paddingRight),
        bottom: pxNum(cs.paddingBottom),
        left: pxNum(cs.paddingLeft),
      };

      const margin: SpacingSides = {
        top: Math.max(0, pxNum(cs.marginTop)),
        right: Math.max(0, pxNum(cs.marginRight)),
        bottom: Math.max(0, pxNum(cs.marginBottom)),
        left: Math.max(0, pxNum(cs.marginLeft)),
      };

      const trackingPx = parseFloat(cs.letterSpacing);
      const trackingLabel =
        Number.isFinite(trackingPx) && Math.abs(trackingPx) >= 0.1
          ? ` · track ${(trackingPx / (parseFloat(cs.fontSize) || 16)).toFixed(3)}em`
          : '';

      const radiusPx = pxNum(cs.borderTopLeftRadius);
      const gapRaw = cs.gap && cs.gap !== 'normal' ? cs.gap : '';
      const displayType = cs.display;

      const isImage = candidate.tagName === 'IMG' || candidate.querySelector('img') !== null;
      const hasBgFill =
        cs.backgroundColor &&
        !/rgba?\(0,\s*0,\s*0,\s*0\)|transparent/.test(cs.backgroundColor) &&
        candidate.tagName !== 'P' &&
        candidate.tagName !== 'H1' &&
        candidate.tagName !== 'H2';
      const colorCss = hasBgFill ? cs.backgroundColor : cs.color;
      const hex = rgbToHex(colorCss);
      const tokenLabel = resolveColorTokenName(hex);

      // Compute nearest parent distances for redline spacing guides
      const parentEl = candidate.parentElement;
      const pRect = parentEl ? parentEl.getBoundingClientRect() : null;
      const validParent =
        pRect && pRect.width > rect.width + 2 && pRect.height > rect.height + 2 ? pRect : null;

      const connectors: RedlineConnector[] = [];
      if (validParent) {
        const dTop = Math.round(rect.top - validParent.top);
        const dBottom = Math.round(validParent.bottom - rect.bottom);
        const dLeft = Math.round(rect.left - validParent.left);
        const dRight = Math.round(validParent.right - rect.right);

        if (dTop >= 4 && dTop <= 240) {
          connectors.push({
            x: Math.round(rect.left + rect.width / 2),
            y: Math.round(validParent.top),
            w: 1,
            h: dTop,
            label: `${dTop}`,
            pillX: Math.round(rect.left + rect.width / 2 + 6),
            pillY: Math.round(validParent.top + dTop / 2 - 9),
          });
        }
        if (dBottom >= 4 && dBottom <= 240) {
          connectors.push({
            x: Math.round(rect.left + rect.width / 2),
            y: Math.round(rect.bottom),
            w: 1,
            h: dBottom,
            label: `${dBottom}`,
            pillX: Math.round(rect.left + rect.width / 2 + 6),
            pillY: Math.round(rect.bottom + dBottom / 2 - 9),
          });
        }
        if (dLeft >= 4 && dLeft <= 260) {
          connectors.push({
            x: Math.round(validParent.left),
            y: Math.round(rect.top + rect.height / 2),
            w: dLeft,
            h: 1,
            label: `${dLeft}`,
            pillX: Math.round(validParent.left + dLeft / 2 - 12),
            pillY: Math.round(rect.top + rect.height / 2 - 20),
          });
        }
        if (dRight >= 4 && dRight <= 260) {
          connectors.push({
            x: Math.round(rect.right),
            y: Math.round(rect.top + rect.height / 2),
            w: dRight,
            h: 1,
            label: `${dRight}`,
            pillX: Math.round(rect.right + dRight / 2 - 12),
            pillY: Math.round(rect.top + rect.height / 2 - 20),
          });
        }
      }

      const badgeEstW = 430;
      const badgeEstH = 52;
      const badgeLeft = Math.max(
        12,
        Math.min(rect.left, window.innerWidth - badgeEstW - 12)
      );
      const badgeTop =
        rect.top > badgeEstH + 42
          ? rect.top - badgeEstH - 8
          : Math.min(window.innerHeight - badgeEstH - 12, rect.bottom + 10);

      const boxParts = [
        `${Math.round(rect.width)}×${Math.round(rect.height)}`,
        `pad: ${formatSpacingCompact(padding)}`,
        `mar: ${formatSpacingCompact(margin)}`,
      ];
      if (radiusPx > 0) boxParts.push(`r: ${radiusPx}px`);
      if ((displayType === 'flex' || displayType === 'grid') && gapRaw && gapRaw !== '0px') {
        boxParts.push(`gap: ${gapRaw}`);
      }

      setHovered({
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        parentRect: validParent
          ? {
              left: Math.round(validParent.left),
              top: Math.round(validParent.top),
              width: Math.round(validParent.width),
              height: Math.round(validParent.height),
            }
          : null,
        padding,
        margin,
        connectors,
        badgeLeft: Math.round(badgeLeft),
        badgeTop: Math.round(badgeTop),
        tagLabel: candidate.tagName.toLowerCase(),
        specLine: isImage
          ? `<img> Asset · ${Math.round(rect.width)}×${Math.round(rect.height)}px`
          : `<${candidate.tagName.toLowerCase()}> ${displayFont} ${weight} · ${fontSize}/${lineHeight}px${trackingLabel}`,
        boxLine: boxParts.join(' · '),
        swatchColor: colorCss,
        hexText: `${hex} · ${tokenLabel}`,
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const cx = e.clientX;
      const cy = e.clientY;
      const tgt = e.target;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => inspectAtPointer(cx, cy, tgt));
    };

    const clearHover = () => setHovered(null);

    window.addEventListener('keydown', onEscape);
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', clearHover, { passive: true });
    document.addEventListener('mouseleave', clearHover);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onEscape);
      document.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', clearHover);
      document.removeEventListener('mouseleave', clearHover);
    };
  }, [inspectMode, pathname, toggleInspectMode]);

  if (!inspectMode) return null;

  return (
    <div data-inspect-ignore="true" aria-hidden="true">
      {/* 12-Column Visual Grid Guides */}
      <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
        <div className="site-shell h-full">
          <div className="site-grid h-full">
            {Array.from({ length: 12 }).map((_, index) => (
              <div
                key={index}
                className={`h-full border-x border-[var(--guide-line)] bg-[var(--inspect-blue)]/14 ${
                  index >= 4 ? 'hidden sm:block' : ''
                } ${index >= 8 ? 'sm:hidden lg:block' : ''}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Hover-Only DevTools/Figma Inspector Overlay */}
      {hovered && (
        <>
          {/* Parent Container Dashed Guide */}
          {hovered.parentRect && (
            <div
              className="inspect-redline-parent"
              style={{
                left: `${hovered.parentRect.left}px`,
                top: `${hovered.parentRect.top}px`,
                width: `${hovered.parentRect.width}px`,
                height: `${hovered.parentRect.height}px`,
              }}
            />
          )}

          {/* Margin Shaded Bands (amber/orange outside element) */}
          {hovered.margin.top > 0 && (
            <div
              className="inspect-margin-band"
              style={{
                left: `${hovered.left}px`,
                top: `${hovered.top - hovered.margin.top}px`,
                width: `${hovered.width}px`,
                height: `${hovered.margin.top}px`,
              }}
            />
          )}
          {hovered.margin.bottom > 0 && (
            <div
              className="inspect-margin-band"
              style={{
                left: `${hovered.left}px`,
                top: `${hovered.top + hovered.height}px`,
                width: `${hovered.width}px`,
                height: `${hovered.margin.bottom}px`,
              }}
            />
          )}
          {hovered.margin.left > 0 && (
            <div
              className="inspect-margin-band"
              style={{
                left: `${hovered.left - hovered.margin.left}px`,
                top: `${hovered.top}px`,
                width: `${hovered.margin.left}px`,
                height: `${hovered.height}px`,
              }}
            />
          )}
          {hovered.margin.right > 0 && (
            <div
              className="inspect-margin-band"
              style={{
                left: `${hovered.left + hovered.width}px`,
                top: `${hovered.top}px`,
                width: `${hovered.margin.right}px`,
                height: `${hovered.height}px`,
              }}
            />
          )}

          {/* Padding Shaded Bands (mint/green inside element) */}
          {hovered.padding.top > 0 && (
            <div
              className="inspect-padding-band"
              style={{
                left: `${hovered.left}px`,
                top: `${hovered.top}px`,
                width: `${hovered.width}px`,
                height: `${Math.min(hovered.padding.top, hovered.height)}px`,
              }}
            />
          )}
          {hovered.padding.bottom > 0 && (
            <div
              className="inspect-padding-band"
              style={{
                left: `${hovered.left}px`,
                top: `${Math.max(hovered.top, hovered.top + hovered.height - hovered.padding.bottom)}px`,
                width: `${hovered.width}px`,
                height: `${Math.min(hovered.padding.bottom, hovered.height)}px`,
              }}
            />
          )}
          {hovered.padding.left > 0 && (
            <div
              className="inspect-padding-band"
              style={{
                left: `${hovered.left}px`,
                top: `${hovered.top}px`,
                width: `${Math.min(hovered.padding.left, hovered.width)}px`,
                height: `${hovered.height}px`,
              }}
            />
          )}
          {hovered.padding.right > 0 && (
            <div
              className="inspect-padding-band"
              style={{
                left: `${Math.max(hovered.left, hovered.left + hovered.width - hovered.padding.right)}px`,
                top: `${hovered.top}px`,
                width: `${Math.min(hovered.padding.right, hovered.width)}px`,
                height: `${hovered.height}px`,
              }}
            />
          )}

          {/* Redline Distance Guides to Parent Container */}
          {hovered.connectors.map((c, idx) => (
            <div key={idx}>
              <div
                className="inspect-redline-line"
                style={{
                  left: `${c.x}px`,
                  top: `${c.y}px`,
                  width: `${c.w}px`,
                  height: `${c.h}px`,
                }}
              />
              <span
                className="inspect-redline-pill"
                style={{ left: `${c.pillX}px`, top: `${c.pillY}px` }}
              >
                {c.label}
              </span>
            </div>
          ))}

          {/* Target Element Redline Box + W × H Badge */}
          <div
            className="inspect-redline-box"
            style={{
              left: `${hovered.left}px`,
              top: `${hovered.top}px`,
              width: `${hovered.width}px`,
              height: `${hovered.height}px`,
            }}
          />
          <span
            className="inspect-redline-pill"
            style={{
              left: `${Math.max(8, Math.min(hovered.left + hovered.width - 74, window.innerWidth - 90))}px`,
              top: `${Math.min(window.innerHeight - 24, hovered.top + hovered.height + 5)}px`,
            }}
          >
            {hovered.width} × {hovered.height}
          </span>

          {/* Two-line Floating Typography + Box-Model Spec Card */}
          <div
            className="inspect-floating-badge"
            style={{
              transform: `translate3d(${hovered.badgeLeft}px, ${hovered.badgeTop}px, 0)`,
            }}
          >
            <div className="flex items-center gap-1.5">
              <span>{hovered.specLine} ·</span>
              <span
                className="spec-badge-swatch"
                style={{ backgroundColor: hovered.swatchColor }}
              />
              <span>{hovered.hexText}</span>
            </div>
            <div className="flex items-center gap-2 border-t border-[var(--inspect-blue-line)]/55 pt-0.5 text-[10.5px] opacity-90">
              <span>{hovered.boxLine}</span>
            </div>
          </div>
        </>
      )}

      {/* Subtle bottom-center Inspect legend */}
      <div className="pointer-events-none fixed bottom-0 left-1/2 z-40 -translate-x-1/2 rounded-t-[3px] border border-b-0 border-[var(--inspect-blue-line)] bg-[var(--inspect-blue)] px-3 py-1 font-mono-tabular text-[11px] text-[#212224]">
        Inspect · Green: padding · Orange: margin · Red: bounds &amp; gaps · Esc / G to exit
      </div>
    </div>
  );
}
