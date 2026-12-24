"use client";
import { defaultContent } from "@/content/default";
import type { Look } from "@/content/types";
import { picture } from "@/lib/asset";
import { useContent } from "@/lib/content";
import { MONO_FONTS, TEXT_FONTS } from "@/lib/fonts";
import { textStyleCss } from "@/lib/type-styles";

const base = defaultContent.look;
const color = (v: string, fallback: string) => (/^#[0-9a-f]{6}$/i.test(v) ? v : fallback);
const file = (v: string) => (v && !/["'()\\\s]/.test(v) ? picture(v) : "");

/** Turns the saved look into CSS. With the original look it adds nothing. */
function lookCss(look: Look): string {
  let css = "";
  const paper = color(look.paper, base.paper), ink = color(look.ink, base.ink), accent = color(look.accent, base.accent);
  if (paper !== base.paper || ink !== base.ink) {
    const tints = (fg: string, bg: string) => `--mut:color-mix(in srgb,${fg} 64%,${bg});--line:color-mix(in srgb,${fg} 14%,${bg});--soft:color-mix(in srgb,${fg} 6%,${bg})`;
    css += `:root{--paper:${paper};--ink:${ink};${tints(ink, paper)}}:root.ink{${tints(paper, ink)}}`;
  }
  if (accent !== base.accent) css += `:root{--a:${accent}}`;
  const radius = Math.min(40, Math.max(0, Number(look.radius) || 0)), card = color(look.card, base.card), cardInk = color(look.cardInk, base.cardInk);
  if (radius !== base.radius) css += `:root{--rad:${radius}px}`;
  const grain = Math.min(100, Math.max(1, Number(look.grain) || base.grain));
  if (grain !== base.grain) css += `:root{--grain:${grain / 100}}`;
  if (card !== base.card || cardInk !== base.cardInk) css += `:root{--card:${card};--card-ink:${cardInk}}`;
  const head = file(look.headingFile), body = file(look.bodyFile);
  if (head) css += `@font-face{font-family:"Own Heading";src:url("${head}");font-weight:100 900;font-display:swap}`;
  if (body) css += `@font-face{font-family:"Own Body";src:url("${body}");font-weight:100 900;font-display:swap}`;
  const name = (own: string, ownName: string, pick: string, list: Record<string, number[]>, fallback: string) => (own ? ownName : list[pick] ? pick : fallback);
  const h = name(head, "Own Heading", look.heading, TEXT_FONTS, base.heading), b = name(body, "Own Body", look.body, TEXT_FONTS, base.body), m = name("", "", look.mono, MONO_FONTS, base.mono);
  if (h !== base.heading) css += `:root{--display:"${h}","Inter Tight",Arial,sans-serif}`;
  if (b !== base.body) css += `:root{--sans:"${b}","Inter Tight",Arial,sans-serif${h === base.heading ? `;--display:"${base.heading}","Inter Tight",Arial,sans-serif` : ""}}`;
  if (m !== base.mono) css += `:root{--mono:"${m}","Geist Mono",monospace}`;
  return css + textStyleCss(look);
}

export function LookStyle() {
  const { look } = useContent(), css = lookCss(look);
  return css ? <style dangerouslySetInnerHTML={{ __html: css }} /> : null;
}
