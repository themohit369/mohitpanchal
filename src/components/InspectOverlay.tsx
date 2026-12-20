import { useEffect, useRef, useState } from 'react';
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
  right: number;
  bottom: number;
  typo: string;
  colorHex: string;
  bgHex: string;
  borderHex: string;
  contrast: string;
  align: string;
  cssText: string;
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

function parseRgb(rgb: string): [number, number, number, number] {
  const m = rgb.match(/[\d.]+/g);
  if (!m || m.length < 3) return [0, 0, 0, 1];
  return [Number(m[0]), Number(m[1]), Number(m[2]), m.length > 3 ? Number(m[3]) : 1];
}
function luminance(rgb: string): number {
  const [r, g, b] = parseRgb(rgb).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function effectiveBg(el: Element): string {
  let node: Element | null = el;
  while (node) {
    const bg = window.getComputedStyle(node).backgroundColor;
    if (bg && parseRgb(bg)[3] > 0.05) return bg;
    node = node.parentElement;
  }
  return 'rgb(255, 255, 255)';
}
function gridAlignment(rect: DOMRect): string {
  const shell = document.querySelector('.site-shell');
  if (!shell) return 'grid: n/a';
  const sr = shell.getBoundingClientRect();
  const pad = parseFloat(window.getComputedStyle(shell).paddingLeft) || 0;
  const left = sr.left + pad;
  const width = sr.width - pad * 2;
  const cols = window.innerWidth >= 1024 ? 12 : window.innerWidth >= 640 ? 8 : 4;
  const gap = window.innerWidth >= 1024 ? 24 : window.innerWidth >= 640 ? 20 : 16;
  const colW = (width - gap * (cols - 1)) / cols;
  const bounds: number[] = [];
  for (let i = 0; i < cols; i++) {
    bounds.push(left + i * (colW + gap));
    bounds.push(left + i * (colW + gap) + colW);
  }
  const nearest = (x: number) => Math.round(x - bounds.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a), bounds[0]));
  const l = nearest(rect.left);
  const r = nearest(rect.right);
  const fmt = (v: number) => (v === 0 ? 'on grid' : `${v > 0 ? '+' : ''}${v}px`);
  return `grid L ${fmt(l)} · R ${fmt(r)}`;
}

export function InspectOverlay() {
  const { inspectMode, toggleInspectMode } = usePortfolioState();
  const { pathname } = useLocation();
  const [hovered, setHovered] = useState<HoveredSpec | null>(null);
  const [pinned, setPinned] = useState<HoveredSpec | null>(null);
  const pinnedRef = useRef<HoveredSpec | null>(null);
  const [showCols, setShowCols] = useState(true);
  const [showBaseline, setShowBaseline] = useState(false);
  const [showMargins, setShowMargins] = useState(false);
  const [copied, setCopied] = useState('');
  const setPin = (v: HoveredSpec | null) => { pinnedRef.current = v; setPinned(v); };
  const copyText = async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(label); window.setTimeout(() => setCopied(''), 1400); } catch { setCopied('copy failed'); }
  };

  useEffect(() => {
    setHovered(null);
    if (!inspectMode) return;

    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pinnedRef.current) setPin(null);
        else toggleInspectMode();
      }
    };

    let rafId = 0;

    const inspectAtPointer = (x: number, y: number, rawTarget: EventTarget | null) => {
      const targetEl = rawTarget instanceof Element ? rawTarget : null;
      if (!targetEl) {
        setHovered(null);
        return;
      }

      if (targetEl.closest('[data-inspect-ignore="true"], [data-inspect-toggle="true"]')) {
        setHovered(null);
        return;
      }

      const candidate = targetEl as HTMLElement;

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

      // Sibling gap redlines (nearest prev/next in flow)
      const sibs = parentEl ? Array.from(parentEl.children).filter((c) => c !== candidate) : [];
      let bestTop: { gap: number; edge: number } | null = null;
      let bestBottom: { gap: number; edge: number } | null = null;
      let bestLeft: { gap: number; edge: number } | null = null;
      let bestRight: { gap: number; edge: number } | null = null;
      for (const sib of sibs) {
        const r = sib.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;
        const overlapX = Math.min(rect.right, r.right) - Math.max(rect.left, r.left) > 8;
        const overlapY = Math.min(rect.bottom, r.bottom) - Math.max(rect.top, r.top) > 8;
        if (overlapX && r.bottom <= rect.top + 1) { const g = Math.round(rect.top - r.bottom); if (!bestTop || g < bestTop.gap) bestTop = { gap: g, edge: r.bottom }; }
        if (overlapX && r.top >= rect.bottom - 1) { const g = Math.round(r.top - rect.bottom); if (!bestBottom || g < bestBottom.gap) bestBottom = { gap: g, edge: r.top }; }
        if (overlapY && r.right <= rect.left + 1) { const g = Math.round(rect.left - r.right); if (!bestLeft || g < bestLeft.gap) bestLeft = { gap: g, edge: r.right }; }
        if (overlapY && r.left >= rect.right - 1) { const g = Math.round(r.left - rect.right); if (!bestRight || g < bestRight.gap) bestRight = { gap: g, edge: r.left }; }
      }
      const cxMid = Math.round(rect.left + rect.width / 2);
      const cyMid = Math.round(rect.top + rect.height / 2);
      if (bestTop && bestTop.gap >= 2 && bestTop.gap <= 240) connectors.push({ x: cxMid, y: Math.round(bestTop.edge), w: 1, h: bestTop.gap, label: `${bestTop.gap}`, pillX: cxMid + 6, pillY: Math.round(bestTop.edge + bestTop.gap / 2 - 9) });
      if (bestBottom && bestBottom.gap >= 2 && bestBottom.gap <= 240) connectors.push({ x: cxMid, y: Math.round(rect.bottom), w: 1, h: bestBottom.gap, label: `${bestBottom.gap}`, pillX: cxMid + 6, pillY: Math.round(rect.bottom + bestBottom.gap / 2 - 9) });
      if (bestLeft && bestLeft.gap >= 2 && bestLeft.gap <= 260) connectors.push({ x: Math.round(bestLeft.edge), y: cyMid, w: bestLeft.gap, h: 1, label: `${bestLeft.gap}`, pillX: Math.round(bestLeft.edge + bestLeft.gap / 2 - 12), pillY: cyMid - 20 });
      if (bestRight && bestRight.gap >= 2 && bestRight.gap <= 260) connectors.push({ x: Math.round(rect.right), y: cyMid, w: bestRight.gap, h: 1, label: `${bestRight.gap}`, pillX: Math.round(rect.right + bestRight.gap / 2 - 12), pillY: cyMid - 20 });

      const bgCss = effectiveBg(candidate);
      const ratio = (Math.max(luminance(cs.color), luminance(bgCss)) + 0.05) / (Math.min(luminance(cs.color), luminance(bgCss)) + 0.05);
      const lsPx = Number.isFinite(trackingPx) ? `${Math.round(trackingPx * 100) / 100}px` : 'normal';
      const cssText = [
        `font-family: ${cs.fontFamily};`,
        `font-size: ${cs.fontSize};`,
        `font-weight: ${cs.fontWeight};`,
        `line-height: ${cs.lineHeight};`,
        `letter-spacing: ${cs.letterSpacing};`,
        `color: ${rgbToHex(cs.color)};`,
        `background: ${rgbToHex(bgCss)};`,
        `padding: ${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft};`,
        `margin: ${cs.marginTop} ${cs.marginRight} ${cs.marginBottom} ${cs.marginLeft};`,
        `border-radius: ${cs.borderTopLeftRadius};`,
        `border: ${cs.borderTopWidth} ${cs.borderTopStyle} ${rgbToHex(cs.borderTopColor)};`,
      ].join('\n');

      const badgeEstW = 430;
      const badgeEstH = 150;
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
        right: Math.round(rect.right),
        bottom: Math.round(rect.bottom),
        typo: `${displayFont} · ${fontSize}px · w${weight} · lh ${lineHeight} · ls ${lsPx}`,
        colorHex: rgbToHex(cs.color),
        bgHex: rgbToHex(bgCss),
        borderHex: rgbToHex(cs.borderTopColor),
        contrast: `${ratio.toFixed(2)}:1 · AA ${ratio >= 4.5 ? 'pass' : ratio >= 3 ? 'large only' : 'fail'}`,
        align: gridAlignment(rect),
        cssText,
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

    const onClick = (e: MouseEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t || t.closest('[data-inspect-ignore="true"], [data-inspect-toggle="true"]')) return;
      const candidate = t as HTMLElement;
      e.preventDefault();
      e.stopPropagation();
      if (!candidate) { setPin(null); return; }
      inspectAtPointer(e.clientX, e.clientY, t);
      window.requestAnimationFrame(() => {
        setHovered((cur) => { if (cur) setPin(cur); return cur; });
      });
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onEscape);
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', clearHover, { passive: true });
    document.addEventListener('mouseleave', clearHover);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      document.removeEventListener('click', onClick, true);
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
      {showBaseline && (
        <div className="pointer-events-none fixed inset-0 z-30" style={{ backgroundImage: 'repeating-linear-gradient(to bottom, rgba(0,107,255,0.18) 0, rgba(0,107,255,0.18) 1px, transparent 1px, transparent 8px)' }} />
      )}
      {showMargins && (
        <>
          <div className="pointer-events-none fixed inset-y-0 left-0 z-30 bg-[rgba(242,72,34,0.10)]" style={{ width: 'calc(max(0px, (100vw - var(--content-max)) / 2) + var(--pad))' }} />
          <div className="pointer-events-none fixed inset-y-0 right-0 z-30 bg-[rgba(242,72,34,0.10)]" style={{ width: 'calc(max(0px, (100vw - var(--content-max)) / 2) + var(--pad))' }} />
        </>
      )}
      {showCols && (
      <div className="pointer-events-none fixed inset-y-0 left-0 z-30 overflow-hidden" style={{ width: '100dvw', maxWidth: '100%' }} ref={(el) => { if (el) el.style.width = `${document.documentElement.clientWidth}px`; }}>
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
      )}

      {/* Pinned element + compare distances */}
      {pinned && (
        <>
          <div className="pointer-events-none fixed z-40 border-2 border-dashed border-[#f24822]" style={{ left: pinned.left, top: pinned.top, width: pinned.width, height: pinned.height }} />
          <span className="inspect-redline-pill" style={{ left: pinned.left, top: Math.max(4, pinned.top - 22) }}>pinned {pinned.width} × {pinned.height}</span>
          {hovered && (hovered.left !== pinned.left || hovered.top !== pinned.top) && (
            <>
              <span className="inspect-redline-pill" style={{ left: Math.min(pinned.right, hovered.right) + 8, top: Math.min(pinned.top, hovered.top) }}>
                Δx {Math.abs(hovered.left - pinned.left)} · Δy {Math.abs(hovered.top - pinned.top)} · gap {Math.max(0, Math.round(Math.max(pinned.left - hovered.right, hovered.left - pinned.right, pinned.top - hovered.bottom, hovered.top - pinned.bottom)))}px
              </span>
            </>
          )}
        </>
      )}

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

          {/* Floating spec panel: typography, colors, contrast, alignment, copy */}
          <div
            className="inspect-floating-badge pointer-events-auto"
            style={{
              transform: `translate3d(${hovered.badgeLeft}px, ${hovered.badgeTop}px, 0)`,
              minWidth: 300,
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <span>{hovered.specLine}</span>
              <button type="button" className="cursor-pointer rounded border border-[var(--inspect-blue-line)] px-1.5 py-0.5" onClick={() => copyText(hovered.cssText, 'CSS copied')}>
                {copied === 'CSS copied' ? 'Copied' : 'Copy CSS'}
              </button>
            </div>
            <div className="border-t border-[var(--inspect-blue-line)]/55 pt-0.5 text-[10.5px] opacity-90">{hovered.typo}</div>
            <div className="flex items-center gap-2 text-[10.5px]">
              {([['text', hovered.colorHex], ['bg', hovered.bgHex], ['border', hovered.borderHex]] as const).map(([label, hex]) => (
                <button key={label} type="button" title={`Copy ${hex}`} className="flex cursor-pointer items-center gap-1" onClick={() => copyText(hex, `${label} ${hex} copied`)}>
                  <span className="spec-badge-swatch" style={{ backgroundColor: hex }} />
                  <span>{label} {hex}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-[var(--inspect-blue-line)]/55 pt-0.5 text-[10.5px] opacity-90">
              <span>{hovered.boxLine}</span>
            </div>
            <div className="flex items-center justify-between gap-3 text-[10.5px] opacity-90">
              <span>contrast {hovered.contrast}</span>
              <span>{hovered.align}</span>
            </div>
            <div className="text-[10px] opacity-70">{copied || (pinned ? 'Pinned · Esc unpin · click empty to clear' : 'Click element to pin')}</div>
          </div>
        </>
      )}

      {/* Subtle bottom-center Inspect legend */}
      <div className="pointer-events-auto fixed bottom-0 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-t-md border border-b-0 border-[var(--inspect-blue-line)] bg-[var(--inspect-blue)] px-2 py-1 font-mono-tabular text-[11px] text-[#212224]">
        <span className="px-1">Inspect</span>
        {([['Columns', showCols, setShowCols], ['Baseline 8px', showBaseline, setShowBaseline], ['Margins', showMargins, setShowMargins]] as const).map(([label, on, set]) => (
          <button key={label} type="button" aria-pressed={on} onClick={() => set(!on)} className={`cursor-pointer rounded px-2 py-0.5 ${on ? 'bg-[#212224] text-white' : 'bg-white/40'}`}>
            {label}
          </button>
        ))}
        {pinned && (
          <button type="button" onClick={() => setPin(null)} className="cursor-pointer rounded bg-white/40 px-2 py-0.5">Unpin</button>
        )}
        <span className="px-1 opacity-70">click pin · Esc/G exit</span>
      </div>
    </div>
  );
}
