import type { Look, TextStyleId } from "@/content/types";

export interface TextStyle {
  id: TextStyleId;
  name: string;
  /** Where the style is used, for the dashboard. */
  where: string;
  font: "heading" | "body" | "mono";
  /** Size on a 1440 px laptop screen. Smaller screens shrink it in the same proportion as the original. */
  size: number;
  weight: number;
  min: number;
  max: number;
  /** CSS sizes this style sets, with their original values. */
  sizes: [name: string, value: string][];
  phone?: [name: string, value: string];
}

export const TEXT_STYLES: TextStyle[] = [
  { id: "name", name: "Big name", where: "Your name on the home page", font: "heading", size: 196, weight: 500, min: 100, max: 240, sizes: [["--t1", "min(13.6vw,27vh)"]], phone: ["--t1", "23vw"] },
  { id: "heading", name: "Heading", where: "Selected work, page titles", font: "heading", size: 88, weight: 500, min: 40, max: 120, sizes: [["--t2", "clamp(2.7rem,6.1vw,6.9rem)"]] },
  { id: "title", name: "Title", where: "Block titles, testimonials", font: "heading", size: 42, weight: 500, min: 24, max: 64, sizes: [["--t3", "clamp(1.65rem,2.9vw,3.1rem)"]] },
  { id: "intro", name: "Intro text", where: "First lines under a heading", font: "body", size: 22, weight: 450, min: 16, max: 34, sizes: [["--t4", "clamp(1.2rem,1.55vw,1.55rem)"]] },
  { id: "text", name: "Text", where: "Paragraphs", font: "body", size: 16, weight: 450, min: 14, max: 22, sizes: [["--t6", "1rem"]] },
  { id: "label", name: "Small label", where: "Menu, buttons, captions", font: "mono", size: 12, weight: 400, min: 11, max: 18, sizes: [["--t7", ".76rem"]] },
];

export const WEIGHT_NAMES: Record<number, string> = { 300: "Light", 400: "Regular", 450: "Book", 500: "Medium", 600: "Semibold", 700: "Bold" };

const within = (v: unknown, s: TextStyle) => Math.min(s.max, Math.max(s.min, Number(v) || s.size));

/** CSS for the sizes and weights that differ from the original. */
export function textStyleCss(look: Look): string {
  let css = "";
  for (const s of TEXT_STYLES) {
    const own = look.styles[s.id], k = Number((within(own?.size, s) / s.size).toFixed(4)), weight = WEIGHT_NAMES[own?.weight] ? own.weight : s.weight;
    if (k !== 1) {
      css += `:root{${s.sizes.map(([name, value]) => `${name}:calc(${value}*${k})`).join(";")}}`;
      if (s.phone) css += `@media(max-width:820px){:root{${s.phone[0]}:calc(${s.phone[1]}*${k})}}`;
    }
    if (weight !== s.weight) css += `:root{--w-${s.id}:${weight}}`;
  }
  return css;
}
