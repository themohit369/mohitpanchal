import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  browserLocalPersistence,
  getRedirectResult,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ExperienceRole,
  ToolCategoryGroup,
  aboutCopy as defaultAboutCopy,
  experienceData as defaultExperienceData,
  homeCopy as defaultHomeCopy,
  seoConfig as defaultSeoConfig,
  siteConfig as defaultSiteConfig,
  toolsStackData as defaultToolsStackData,
} from '../data/site';
import {
  ProjectGroup,
  ProjectItem,
  projectGroups as defaultProjectGroups,
  projectsData as defaultProjectsData,
} from '../data/projects';
import { TestimonialItem, testimonialsData as defaultTestimonialsData } from '../data/testimonials';
import { OWNER_EMAIL, OWNER_EMAILS, OperationType, auth, db, googleProvider, handleFirestoreError } from '../lib/firebase';

export type CmsSectionId =
  | 'appearance'
  | 'site'
  | 'about'
  | 'experience'
  | 'projects'
  | 'testimonials';

export interface CmsAppearance {
  displayFont: string;
  // Heading (display font) weight override. 0 = default, i.e. the designed
  // weights exactly as they are; 300-900 forces that weight on all
  // display-font text (headings).
  displayWeight: number;
  bodyFont: string;
  monoFont: string;
  monoUppercase: boolean;
  logoDark: string;
  showLogo: boolean;
  lightBg: string;
  cardBg: string;
  elevatedBg: string;
  // Text colors. Empty string = use the site theme token (the live look
  // today); a hex value overrides it. Heading is separate from body so the
  // two can differ; secondary/muted cover meta, caption and helper text.
  headingColor: string;
  bodyColor: string;
  secondaryColor: string;
  mutedColor: string;
  mintAccent: string;
  // Corner radius (dashboard Tab 01, Corner Radius card).
  // buttonRadius drives buttons/inputs/chips; cardRadius drives
  // cards, boxes, panels and images. Pixels, 0-32.
  buttonRadius: number;
  cardRadius: number;
  // Button & link colors. Empty string = use the site theme token (the live
  // look today); a hex value overrides it.
  // Hover text: empty = keep the normal text color on hover. Border: empty
  // color = theme hairline / strong; the On flag hides the border entirely
  // (all three default on — they have a hairline border today).
  primaryBtnBg: string;
  primaryBtnHover: string;
  primaryBtnText: string;
  primaryBtnHoverText: string;
  primaryBtnBorder: string;
  primaryBtnBorderHover: string;
  primaryBtnBorderOn: boolean;
  secondaryBtnBg: string;
  secondaryBtnHover: string;
  secondaryBtnText: string;
  secondaryBtnHoverText: string;
  secondaryBtnBorder: string;
  secondaryBtnBorderHover: string;
  secondaryBtnBorderOn: boolean;
  subtleBtnText: string;
  subtleBtnHover: string;
  subtleBtnHoverText: string;
  subtleBtnBorder: string;
  subtleBtnBorderHover: string;
  subtleBtnBorderOn: boolean;
  // Black theme colors (dashboard Tab 01, Black Theme Colors card).
  // Empty string = Geist dark standard value from the stylesheet.
  darkCanvas: string;
  darkSurface: string;
  darkElevated: string;
  darkAccent: string;
  darkAccentText: string;
  darkHeadingColor: string;
  darkSecondaryColor: string;
  darkMutedColor: string;
  darkPrimaryBtnBg: string;
  darkPrimaryBtnText: string;
  darkPrimaryBtnHover: string;
  darkPrimaryBtnHoverText: string;
  darkSecondaryBtnBg: string;
  darkSecondaryBtnText: string;
  darkSecondaryBtnHover: string;
  darkSecondaryBtnHoverText: string;
  darkSubtleBtnText: string;
  darkSubtleBtnHover: string;
  darkSubtleBtnHoverText: string;
  darkLinkColor: string;
  bodyLinkColor: string;
  bodyLinkHover: string;
  bodyLinkUnderline: boolean;
  footerLinkColor: string;
  footerLinkHover: string;
  footerLinkUnderline: boolean;
  // Cloud background (TypeSafe-style soft cloudy wash + grain) — shown only
  // in the hero and the footer, never in the middle sections. Colours are
  // dashboard-editable; opacity is 0–100 (subtle by default).
  cloudBackground: {
    enabled: boolean;
    color1: string;
    color2: string;
    color3: string;
    opacity: number;
    grain: boolean;
    grainOpacity: number;
  };
}

export interface CmsSiteSection {
  name: string;
  showSiteName: boolean;
  siteUrl: string;
  email: string;
  mailtoCta: string;
  locationLines: string[];
  coordinates: typeof defaultSiteConfig.coordinates;
  resumeHref: string;
  contra: typeof defaultSiteConfig.contra;
  socials: typeof defaultSiteConfig.socials;
  headerLinks: typeof defaultSiteConfig.headerLinks;
  extraFooterLinks: typeof defaultSiteConfig.extraFooterLinks;
  homeCopy: typeof defaultHomeCopy;
  homeSectionOrder: string[];
  seoHome: typeof defaultSeoConfig.home;
  gaTrackingId?: string;
  authorizedOwners?: string[];
}

export interface CmsAboutSection {
  aboutCopy: typeof defaultAboutCopy;
  toolsStackData: ToolCategoryGroup[];
}

export interface CmsAuditRecord {
  id: string;
  sectionId: CmsSectionId;
  action: 'create' | 'update' | 'reset';
  summary: string;
  createdAtMs: number;
}

export const DEFAULT_APPEARANCE: CmsAppearance = {
  displayFont: 'Zodiak',
  displayWeight: 0,
  bodyFont: 'Satoshi',
  monoFont: 'SF Mono',
  monoUppercase: false,
  logoDark: defaultSiteConfig.logos.dark,
  showLogo: true,
  lightBg: '#ffffff',
  cardBg: '#ffffff',
  elevatedBg: '#fafafa',
  headingColor: '',
  bodyColor: '',
  secondaryColor: '',
  mutedColor: '',
  mintAccent: '#171717',
  buttonRadius: 6,
  cardRadius: 12,
  primaryBtnBg: '',
  primaryBtnHover: '',
  primaryBtnText: '',
  primaryBtnHoverText: '',
  primaryBtnBorder: '',
  primaryBtnBorderHover: '',
  primaryBtnBorderOn: true,
  secondaryBtnBg: '',
  secondaryBtnHover: '',
  secondaryBtnText: '',
  secondaryBtnHoverText: '',
  secondaryBtnBorder: '',
  secondaryBtnBorderHover: '',
  secondaryBtnBorderOn: true,
  subtleBtnText: '',
  subtleBtnHover: '',
  subtleBtnHoverText: '',
  subtleBtnBorder: '',
  subtleBtnBorderHover: '',
  subtleBtnBorderOn: true,
  darkCanvas: '',
  darkSurface: '',
  darkElevated: '',
  darkAccent: '',
  darkAccentText: '',
  darkHeadingColor: '',
  darkSecondaryColor: '',
  darkMutedColor: '',
  darkPrimaryBtnBg: '',
  darkPrimaryBtnText: '',
  darkPrimaryBtnHover: '',
  darkPrimaryBtnHoverText: '',
  darkSecondaryBtnBg: '',
  darkSecondaryBtnText: '',
  darkSecondaryBtnHover: '',
  darkSecondaryBtnHoverText: '',
  darkSubtleBtnText: '',
  darkSubtleBtnHover: '',
  darkSubtleBtnHoverText: '',
  darkLinkColor: '',
  bodyLinkColor: '',
  bodyLinkHover: '',
  bodyLinkUnderline: true,
  footerLinkColor: '',
  footerLinkHover: '',
  footerLinkUnderline: true,
  cloudBackground: {
    enabled: true,
    color1: '#A8E6CF',
    color2: '#C6C9F2',
    color3: '#AED9E8',
    opacity: 50,
    grain: true,
    grainOpacity: 35,
  },
};

export const DEFAULT_SITE_SECTION: CmsSiteSection = {
  name: defaultSiteConfig.name,
  showSiteName: defaultSiteConfig.showSiteName,
  siteUrl: defaultSiteConfig.siteUrl,
  email: defaultSiteConfig.email,
  mailtoCta: defaultSiteConfig.mailtoCta,
  locationLines: [...defaultSiteConfig.locationLines],
  coordinates: { ...defaultSiteConfig.coordinates },
  resumeHref: defaultSiteConfig.resumeHref,
  contra: { ...defaultSiteConfig.contra },
  socials: defaultSiteConfig.socials.map((s) => ({ ...s })),
  headerLinks: defaultSiteConfig.headerLinks.map((l) => ({ ...l })),
  extraFooterLinks: defaultSiteConfig.extraFooterLinks.map((l) => ({ ...l })),
  gaTrackingId: defaultSiteConfig.gaTrackingId || '',
  authorizedOwners: ['mohitp846@gmail.com'],
  homeCopy: {
    ...defaultHomeCopy,
    heroLines: [...defaultHomeCopy.heroLines],
    aboutTeaser: {
      ...defaultHomeCopy.aboutTeaser,
      image: { ...defaultHomeCopy.aboutTeaser.image },
    },
    experienceSection: { ...defaultHomeCopy.experienceSection },
    testimonialsSection: { ...defaultHomeCopy.testimonialsSection },
  },
  homeSectionOrder: ['hero', 'work', 'about', 'experience', 'techstack', 'testimonials'],
  seoHome: { ...defaultSeoConfig.home },
};

export const DEFAULT_ABOUT_SECTION: CmsAboutSection = {
  aboutCopy: {
    ...defaultAboutCopy,
    portrait: { ...defaultAboutCopy.portrait },
    story: {
      ...defaultAboutCopy.story,
      paragraphs: [...defaultAboutCopy.story.paragraphs],
    },
    experienceSection: { ...defaultAboutCopy.experienceSection },
    skills: [...defaultAboutCopy.skills],
    education: { ...defaultAboutCopy.education },
    book: {
      ...defaultAboutCopy.book,
      cover: { ...defaultAboutCopy.book.cover },
    },
  },
  toolsStackData: defaultToolsStackData.map((g) => ({
    ...g,
    tools: g.tools.map((t) => ({ ...t })),
  })),
};

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && !(value instanceof Timestamp)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

// Only locally hosted fonts exist now (Google Fonts removed 2026-12-23).
// Any stored name outside these lists maps to the local default, so an old
// dashboard value can never trigger an external font request.
export const DISPLAY_FONTS = ['APK Avionica', 'Dx Neuegrid', 'Funnel Display', 'Zodiak', 'Google Sans Flex'];
export const BODY_FONTS = ['Google Sans Flex', 'Satoshi'];
export const MONO_FONTS = ['Geist Mono', 'SF Mono'];

function normalizeFont(value: string, allowed: string[], fallback: string, emptyFallback?: string): string {
  const clean = (value || '').trim();
  if (!clean) return emptyFallback || fallback;
  const hit = allowed.find((f) => f.toLowerCase() === clean.toLowerCase());
  return hit || fallback;
}

function applyAppearanceToDom(appearance: CmsAppearance) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  const displayFont = normalizeFont(appearance.displayFont, DISPLAY_FONTS, 'Google Sans Flex');
  const bodyFont = normalizeFont(appearance.bodyFont, BODY_FONTS, 'Google Sans Flex');
  const monoFont = normalizeFont(appearance.monoFont, MONO_FONTS, 'SF Mono');
  root.style.setProperty('--font-display', `"${displayFont}", system-ui, sans-serif`);
  root.style.setProperty('--font-sans', `"${bodyFont}", system-ui, sans-serif`);
  root.style.setProperty(
    '--font-mono',
    monoFont === 'SF Mono'
      ? '"SF Mono", SFMono-Regular, ui-monospace, Menlo, Monaco, Consolas, monospace'
      : '"Geist Mono", "SF Mono", ui-monospace, monospace'
  );

  // Mono labels in capitals when the dashboard toggle is on.
  root.classList.toggle('mono-uppercase', appearance.monoUppercase === true);

  // Heading weight override (dashboard Tab 01). Only applied when a weight
  // is chosen; 0/unset leaves the designed heading weights untouched. The
  // CSS rule lives in index.css (html[data-display-weight] .font-display).
  const dw = Number(appearance.displayWeight) || 0;
  if (dw >= 100 && dw <= 900) {
    root.dataset.displayWeight = String(dw);
    root.style.setProperty('--font-display-weight', String(dw));
  } else {
    delete root.dataset.displayWeight;
    root.style.removeProperty('--font-display-weight');
  }

  // Black theme colors: non-empty dashboard values override the Geist
  // dark tokens under html[data-theme="dark"].
  const darkVars: Array<[string, string]> = [
    ['--bg-canvas', appearance.darkCanvas],
    ['--bg-surface', appearance.darkSurface],
    ['--bg-elevated', appearance.darkElevated],
    ['--accent', appearance.darkAccent],
    ['--accent-fg', appearance.darkAccentText],
    ['--ink-primary', appearance.darkHeadingColor],
    ['--ink-secondary', appearance.darkSecondaryColor],
    ['--ink-tertiary', appearance.darkMutedColor],
    ['--btn-primary-bg', appearance.darkPrimaryBtnBg],
    ['--btn-primary-text', appearance.darkPrimaryBtnText],
    ['--btn-primary-hover', appearance.darkPrimaryBtnHover],
    ['--btn-primary-hover-text', appearance.darkPrimaryBtnHoverText],
    ['--btn-secondary-bg', appearance.darkSecondaryBtnBg],
    ['--btn-secondary-text', appearance.darkSecondaryBtnText],
    ['--btn-secondary-hover', appearance.darkSecondaryBtnHover],
    ['--btn-secondary-hover-text', appearance.darkSecondaryBtnHoverText],
    ['--btn-subtle-text', appearance.darkSubtleBtnText],
    ['--btn-subtle-hover-bg', appearance.darkSubtleBtnHover],
    ['--btn-subtle-hover-text', appearance.darkSubtleBtnHoverText],
    ['--link-color', appearance.darkLinkColor],
    ['--footer-link-color', appearance.darkLinkColor],
  ];
  const darkCss = darkVars
    .filter(([, v]) => v && v.trim())
    .map(([k, v]) => `${k}: ${v.trim()};`)
    .join(' ');
  let darkStyle = document.getElementById('cms-dark-palette') as HTMLStyleElement | null;
  if (!darkStyle) {
    darkStyle = document.createElement('style');
    darkStyle.id = 'cms-dark-palette';
    document.head.appendChild(darkStyle);
  }
  darkStyle.textContent = darkCss ? `html[data-theme="dark"] { ${darkCss} }` : '';

  // Corner radius vars read by index.css (.rounded-btn, cards/panels layer).
  const clampRadius = (v: number, fallback: number) =>
    Number.isFinite(v) ? Math.max(0, Math.min(32, v)) : fallback;
  root.style.setProperty('--radius-btn', `${clampRadius(appearance.buttonRadius, 6)}px`);
  root.style.setProperty('--radius-card', `${clampRadius(appearance.cardRadius, 12)}px`);

  // Cloud background (TypeSafe-style cloudy wash) — colours / intensity are
  // dashboard-editable; the component reads these variables.
  const cb = appearance.cloudBackground || DEFAULT_APPEARANCE.cloudBackground;
  const hex = (v: string, fallback: string) =>
    /^#[0-9a-fA-F]{6}$/.test(v) ? v : fallback;
  root.style.setProperty('--cloud-c1', hex(cb.color1, '#A8E6CF'));
  root.style.setProperty('--cloud-c2', hex(cb.color2, '#C6C9F2'));
  root.style.setProperty('--cloud-c3', hex(cb.color3, '#AED9E8'));
  root.style.setProperty('--cloud-opacity', String(Math.max(0, Math.min(100, cb.opacity)) / 100));
  root.style.setProperty('--cloud-grain-opacity', String(Math.max(0, Math.min(100, cb.grainOpacity)) / 100));

  // Override the light background & mint accent dynamically
  let themeStyle = document.getElementById('cms-dynamic-palette') as HTMLStyleElement | null;
  if (!themeStyle) {
    themeStyle = document.createElement('style');
    themeStyle.id = 'cms-dynamic-palette';
    document.head.appendChild(themeStyle);
  }
  const lightBg = /^#[0-9a-fA-F]{6}$/.test(appearance.lightBg) ? appearance.lightBg : '#ffffff';
  const mint = /^#[0-9a-fA-F]{6}$/i.test(appearance.mintAccent) ? appearance.mintAccent : '#171717';
  const cardBg = /^#[0-9a-fA-F]{6}$/.test(appearance.cardBg) ? appearance.cardBg : '#ffffff';
  const elevatedBg = /^#[0-9a-fA-F]{6}$/.test(appearance.elevatedBg) ? appearance.elevatedBg : '#fafafa';
  // Hover state is a slightly darker card background, so it stays in step
  // when the card color changes.
  const darken = (hex: string, factor: number) => {
    const ch = (i: number) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * factor)));
    return `#${[ch(1), ch(3), ch(5)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  };
  const cardBgHover = darken(cardBg, 0.94);

  // Button & link colors: only override when a hex is stored; empty means
  // "use the theme token", so the site renders exactly as today by default.
  // The subtle-button hover is a translucent wash, so a stored hex is applied
  // at 8% alpha (the theme's wash strength).
  const isHex = (v: string | undefined) => /^#[0-9a-fA-F]{6}$/.test(v ?? '');
  const hexToRgba = (hex: string, alpha: number) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };
  const btnVar = (name: string, value: string | undefined) =>
    isHex(value) ? `      ${name}: ${value};\n` : '';
  // Border: always emit so the component can rely on the var. Off =
  // transparent (an invisible 1px border, so toggling it never shifts
  // layout); on + hex = that color; on + empty = the theme hairline / strong.
  const borderVar = (name: string, color: string | undefined, on: boolean, fallback: string) =>
    !on
      ? `      ${name}: transparent;\n`
      : btnVar(name, color) || `      ${name}: var(${fallback});\n`;
  const btnVars =
    btnVar('--btn-primary-bg', appearance.primaryBtnBg) +
    btnVar('--btn-primary-hover', appearance.primaryBtnHover) +
    btnVar('--btn-primary-text', appearance.primaryBtnText) +
    btnVar('--btn-primary-hover-text', appearance.primaryBtnHoverText) +
    borderVar('--btn-primary-border', appearance.primaryBtnBorder, appearance.primaryBtnBorderOn, '--border-hairline') +
    borderVar('--btn-primary-border-hover', appearance.primaryBtnBorderHover, appearance.primaryBtnBorderOn, '--border-strong') +
    btnVar('--btn-secondary-bg', appearance.secondaryBtnBg) +
    btnVar('--btn-secondary-hover', appearance.secondaryBtnHover) +
    btnVar('--btn-secondary-text', appearance.secondaryBtnText) +
    btnVar('--btn-secondary-hover-text', appearance.secondaryBtnHoverText) +
    borderVar('--btn-secondary-border', appearance.secondaryBtnBorder, appearance.secondaryBtnBorderOn, '--border-hairline') +
    borderVar('--btn-secondary-border-hover', appearance.secondaryBtnBorderHover, appearance.secondaryBtnBorderOn, '--border-strong') +
    btnVar('--btn-subtle-text', appearance.subtleBtnText) +
    btnVar('--btn-subtle-hover-text', appearance.subtleBtnHoverText) +
    borderVar('--btn-subtle-border', appearance.subtleBtnBorder, appearance.subtleBtnBorderOn, '--border-hairline') +
    borderVar('--btn-subtle-border-hover', appearance.subtleBtnBorderHover, appearance.subtleBtnBorderOn, '--border-strong') +
    (isHex(appearance.subtleBtnHover)
      ? `      --btn-subtle-hover-bg: ${hexToRgba(appearance.subtleBtnHover, 0.08)};\n`
      : '') +
    btnVar('--link-color', appearance.bodyLinkColor) +
    btnVar('--link-hover', appearance.bodyLinkHover) +
    (appearance.bodyLinkUnderline === false ? '      --link-underline: 0;\n' : '') +
    // One link color in the dashboard: footer follows body unless a footer
    // value was stored by the older dashboard.
    btnVar('--footer-link-color', appearance.footerLinkColor || appearance.bodyLinkColor) +
    btnVar('--footer-link-hover', appearance.footerLinkHover || appearance.bodyLinkHover) +
    (appearance.footerLinkUnderline === false ? '      --footer-link-underline: 0;\n' : '');

  // Text colors: only override when a hex is stored; empty means "use the
  // theme token", so the site renders exactly as today by default.
  // Body color drives --ink-primary (main text); secondary/muted drive
  // their own tokens. A heading color is applied through --heading-color
  // plus a heading rule, so headings can differ from body text: the rule
  // re-points --ink-primary inside h1-h6 (which is what the site's
  // text-[var(--ink-primary)] classes resolve against) and sets the color
  // directly for headings that inherit it. The resume sheet keeps its own
  // paper ink (#111111) and is explicitly excluded.
  const textVars =
    btnVar('--ink-primary', appearance.bodyColor) +
    btnVar('--ink-secondary', appearance.secondaryColor) +
    btnVar('--ink-tertiary', appearance.mutedColor) +
    btnVar('--heading-color', appearance.headingColor);
  const headingRule = isHex(appearance.headingColor)
    ? `    h1, h2, h3, h4, h5, h6 { --ink-primary: var(--heading-color); color: var(--heading-color); }\n`
    : '';

  themeStyle.textContent = `
    :root {
      --bg-canvas: ${lightBg};
      --bg-surface: ${cardBg};
      --bg-surface-hover: ${cardBgHover};
      --bg-elevated: ${elevatedBg};
      --accent: ${mint};
${btnVars}${textVars}    }
${headingRule}  `;

  root.style.backgroundColor = root.dataset.theme === 'dark' ? '#000000' : lightBg;
}

interface CmsContextValue {
  loaded: boolean;
  appearance: CmsAppearance;
  site: CmsSiteSection;
  about: CmsAboutSection;
  experience: ExperienceRole[];
  projectGroups: ProjectGroup[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  existsOnServer: Record<CmsSectionId, boolean>;
  authReady: boolean;
  user: User | null;
  isAuthorizedOwner: boolean;
  authError: string | null;
  savingSection: CmsSectionId | null;
  auditEntries: CmsAuditRecord[];
  signInWithGoogle: () => Promise<boolean>;
  signOutOwner: () => Promise<void>;
  saveAppearance: (next: CmsAppearance, summary?: string) => Promise<void>;
  saveSite: (next: CmsSiteSection, summary?: string) => Promise<void>;
  saveAbout: (next: CmsAboutSection, summary?: string) => Promise<void>;
  saveExperience: (roles: ExperienceRole[], summary?: string) => Promise<void>;
  saveProjects: (groups: ProjectGroup[], items: ProjectItem[], summary?: string) => Promise<void>;
  saveTestimonials: (items: TestimonialItem[], summary?: string) => Promise<void>;
  resetSection: (sectionId: CmsSectionId) => Promise<void>;
  addAuthorizedOwner: (email: string) => Promise<void>;
  removeAuthorizedOwner: (email: string) => Promise<void>;
  loadAuditEntries: () => Promise<void>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

// --- CMS first-paint cache (localStorage) ---
// Why: the page first paints with the code defaults, then Firestore data
// arrives 1-2s later and swaps in — so after a Vault update the old data
// flashes briefly. To stop that, the last-known Firestore data is kept in
// this browser (same origin as the site + Vault). First paint reads it
// instantly, so the updated data shows from the very first frame — no
// loader and no old-data flash. The background Firestore fetch still runs
// and corrects the cache whenever the server has newer data.
// Cache is only a first-paint shortcut; Firestore stays the source of truth.
const CMS_CACHE_KEY = 'mohitpanchal-cms-cache-v2';
const CMS_CACHE_KEY_OLD = 'mohitpanchal-cms-cache-v1';

type CmsCache = Partial<Record<CmsSectionId, Record<string, unknown>>>;

function readCmsCache(): CmsCache {
  try {
    if (typeof window === 'undefined') return {};
    // Cache clear (2026-12-23 font cleanup): drop the v1 cache that could
    // carry old Google-font names; v2 starts clean.
    try { window.localStorage.removeItem(CMS_CACHE_KEY_OLD); } catch { /* ignore */ }
    const raw = window.localStorage.getItem(CMS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CmsCache;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed;
  } catch {
    return {};
  }
}

function writeCmsCacheSection(sectionId: CmsSectionId, data: Record<string, unknown>) {
  try {
    if (typeof window === 'undefined') return;
    const cache = readCmsCache();
    cache[sectionId] = data;
    window.localStorage.setItem(CMS_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Storage full or blocked (private mode): ignore, site still works via Firestore fetch.
  }
}

function removeCmsCacheSection(sectionId: CmsSectionId) {
  try {
    if (typeof window === 'undefined') return;
    const cache = readCmsCache();
    delete cache[sectionId];
    window.localStorage.setItem(CMS_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
}

// Map a raw Firestore doc (or a cached copy of one) to the appearance state.
// Same mapping the Firestore fetch uses, so first paint and fetch agree.
function withWordCampRole(roles: ExperienceRole[]): ExperienceRole[] {
  if (roles.some((role) => role.id === 'wordcamp-rajasthan')) return roles;
  const wordCamp = defaultExperienceData.find((role) => role.id === 'wordcamp-rajasthan');
  if (!wordCamp) return roles;
  const independentIndex = roles.findIndex((role) => role.id === 'independent');
  if (independentIndex === -1) return [wordCamp, ...roles];
  return [...roles.slice(0, independentIndex + 1), wordCamp, ...roles.slice(independentIndex + 1)];
}

function appearanceFromData(data: Record<string, unknown>): CmsAppearance {
  return {
    displayFont: normalizeFont(String(data.displayFont || ''), DISPLAY_FONTS, 'Google Sans Flex', DEFAULT_APPEARANCE.displayFont),
    displayWeight: Number(data.displayWeight) || 0,
    bodyFont: normalizeFont(String(data.bodyFont || ''), BODY_FONTS, 'Google Sans Flex', DEFAULT_APPEARANCE.bodyFont),
    monoFont: normalizeFont(String(data.monoFont || ''), MONO_FONTS, DEFAULT_APPEARANCE.monoFont),
    monoUppercase: data.monoUppercase === undefined ? false : Boolean(data.monoUppercase),
    logoDark: String(data.logoDark || DEFAULT_APPEARANCE.logoDark),
    showLogo: data.showLogo === undefined ? true : Boolean(data.showLogo),
    lightBg: String(data.lightBg || DEFAULT_APPEARANCE.lightBg),
    cardBg: String(data.cardBg || DEFAULT_APPEARANCE.cardBg),
    elevatedBg: String(data.elevatedBg || DEFAULT_APPEARANCE.elevatedBg),
    headingColor: String(data.headingColor || ''),
    bodyColor: String(data.bodyColor || ''),
    secondaryColor: String(data.secondaryColor || ''),
    mutedColor: String(data.mutedColor || ''),
    mintAccent: String(data.mintAccent || DEFAULT_APPEARANCE.mintAccent),
    buttonRadius: Math.max(0, Math.min(32, Number(data.buttonRadius ?? DEFAULT_APPEARANCE.buttonRadius) || 0)),
    cardRadius: Math.max(0, Math.min(32, Number(data.cardRadius ?? DEFAULT_APPEARANCE.cardRadius) || 0)),
    primaryBtnBg: String(data.primaryBtnBg || ''),
    primaryBtnHover: String(data.primaryBtnHover || ''),
    primaryBtnText: String(data.primaryBtnText || ''),
    primaryBtnHoverText: String(data.primaryBtnHoverText || ''),
    primaryBtnBorder: String(data.primaryBtnBorder || ''),
    primaryBtnBorderHover: String(data.primaryBtnBorderHover || ''),
    primaryBtnBorderOn: data.primaryBtnBorderOn === undefined ? true : Boolean(data.primaryBtnBorderOn),
    secondaryBtnBg: String(data.secondaryBtnBg || ''),
    secondaryBtnHover: String(data.secondaryBtnHover || ''),
    secondaryBtnText: String(data.secondaryBtnText || ''),
    secondaryBtnHoverText: String(data.secondaryBtnHoverText || ''),
    secondaryBtnBorder: String(data.secondaryBtnBorder || ''),
    secondaryBtnBorderHover: String(data.secondaryBtnBorderHover || ''),
    secondaryBtnBorderOn: data.secondaryBtnBorderOn === undefined ? true : Boolean(data.secondaryBtnBorderOn),
    subtleBtnText: String(data.subtleBtnText || ''),
    subtleBtnHover: String(data.subtleBtnHover || ''),
    subtleBtnHoverText: String(data.subtleBtnHoverText || ''),
    subtleBtnBorder: String(data.subtleBtnBorder || ''),
    subtleBtnBorderHover: String(data.subtleBtnBorderHover || ''),
    subtleBtnBorderOn: data.subtleBtnBorderOn === undefined ? true : Boolean(data.subtleBtnBorderOn),
    darkCanvas: String(data.darkCanvas || ''),
    darkSurface: String(data.darkSurface || ''),
    darkElevated: String(data.darkElevated || ''),
    darkAccent: String(data.darkAccent || ''),
    darkAccentText: String(data.darkAccentText || ''),
    darkHeadingColor: String(data.darkHeadingColor || ''),
    darkSecondaryColor: String(data.darkSecondaryColor || ''),
    darkMutedColor: String(data.darkMutedColor || ''),
    darkPrimaryBtnBg: String(data.darkPrimaryBtnBg || ''),
    darkPrimaryBtnText: String(data.darkPrimaryBtnText || ''),
    darkPrimaryBtnHover: String(data.darkPrimaryBtnHover || ''),
    darkPrimaryBtnHoverText: String(data.darkPrimaryBtnHoverText || ''),
    darkSecondaryBtnBg: String(data.darkSecondaryBtnBg || ''),
    darkSecondaryBtnText: String(data.darkSecondaryBtnText || ''),
    darkSecondaryBtnHover: String(data.darkSecondaryBtnHover || ''),
    darkSecondaryBtnHoverText: String(data.darkSecondaryBtnHoverText || ''),
    darkSubtleBtnText: String(data.darkSubtleBtnText || ''),
    darkSubtleBtnHover: String(data.darkSubtleBtnHover || ''),
    darkSubtleBtnHoverText: String(data.darkSubtleBtnHoverText || ''),
    darkLinkColor: String(data.darkLinkColor || ''),
    bodyLinkColor: String(data.bodyLinkColor || ''),
    bodyLinkHover: String(data.bodyLinkHover || ''),
    bodyLinkUnderline: data.bodyLinkUnderline === undefined ? true : Boolean(data.bodyLinkUnderline),
    footerLinkColor: String(data.footerLinkColor || ''),
    footerLinkHover: String(data.footerLinkHover || ''),
    footerLinkUnderline: data.footerLinkUnderline === undefined ? true : Boolean(data.footerLinkUnderline),
    cloudBackground: (() => {
      const raw = (data.cloudBackground || {}) as Record<string, unknown>;
      const d = DEFAULT_APPEARANCE.cloudBackground;
      const num = (v: unknown, fallback: number) => {
        const n = typeof v === 'number' ? v : Number(v);
        return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : fallback;
      };
      return {
        enabled: raw.enabled === undefined ? d.enabled : Boolean(raw.enabled),
        color1: String(raw.color1 || d.color1),
        color2: String(raw.color2 || d.color2),
        color3: String(raw.color3 || d.color3),
        opacity: num(raw.opacity, d.opacity),
        grain: raw.grain === undefined ? d.grain : Boolean(raw.grain),
        grainOpacity: num(raw.grainOpacity, d.grainOpacity),
      };
    })(),
  };
}

function siteFromData(data: Record<string, unknown>): CmsSiteSection {
  const merged = {
    ...DEFAULT_SITE_SECTION,
    ...(data as Partial<CmsSiteSection>),
  };
  // The /resume page was removed (2026-12-12). Older CMS data still carries
  // Resume links in headerLinks/extraFooterLinks; drop any link to the removed
  // route so no dead link renders. The resume PDF (resumeHref) is untouched.
  const withoutRemovedResume = <T extends { href: string }>(links: T[] | undefined): T[] =>
    (links ?? []).filter((l) => l.href !== '/resume');
  return {
    ...merged,
    headerLinks: withoutRemovedResume(merged.headerLinks),
    extraFooterLinks: withoutRemovedResume(merged.extraFooterLinks),
  };
}

function aboutFromData(data: Record<string, unknown>): CmsAboutSection {
  return {
    aboutCopy: {
      ...DEFAULT_ABOUT_SECTION.aboutCopy,
      ...((data.aboutCopy as Partial<typeof defaultAboutCopy>) || {}),
    },
    toolsStackData: Array.isArray(data.toolsStackData)
      ? (data.toolsStackData as ToolCategoryGroup[])
      : DEFAULT_ABOUT_SECTION.toolsStackData,
  };
}

const CASE_STUDY_ORDER = ['wordcamp-rajasthan-logo', 'max-addons-case', 'powerpack-elements-case'];
function orderProjects(items: ProjectItem[]): ProjectItem[] {
  const cases = CASE_STUDY_ORDER.map((id) => items.find((item) => item.id === id)).filter(Boolean) as ProjectItem[];
  if (cases.length === 0) return items;
  const rest = items.filter((item) => !CASE_STUDY_ORDER.includes(item.id));
  const firstCaseAt = items.findIndex((item) => CASE_STUDY_ORDER.includes(item.id));
  const before = rest.slice(0, Math.max(0, firstCaseAt));
  const after = rest.slice(Math.max(0, firstCaseAt));
  return [...before, ...cases, ...after].map((item, i) => ({ ...item, index: String(i + 1).padStart(2, '0') }));
}

function withAllisonTestimonial(items: TestimonialItem[]): TestimonialItem[] {
  const allison = defaultTestimonialsData.find((item) => item.id === 'allison-hott');
  if (!allison || items.some((item) => item.id === 'allison-hott')) return items;
  return [allison, ...items].map((item, i) => ({ ...item, index: String(i + 1).padStart(2, '0') }));
}

export function CmsProvider({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  // First paint uses the last-known Firestore data from this browser when
  // present, so a Vault update shows instantly instead of flashing the old
  // code defaults for 1-2s. Falls back to code defaults on first visit.
  const [cachedSections] = useState<CmsCache>(() => readCmsCache());
  const [appearance, setAppearance] = useState<CmsAppearance>(() =>
    cachedSections.appearance ? appearanceFromData(cachedSections.appearance) : DEFAULT_APPEARANCE
  );
  const [site, setSite] = useState<CmsSiteSection>(() =>
    cachedSections.site ? siteFromData(cachedSections.site) : DEFAULT_SITE_SECTION
  );
  const [about, setAbout] = useState<CmsAboutSection>(() =>
    cachedSections.about ? aboutFromData(cachedSections.about) : DEFAULT_ABOUT_SECTION
  );
  const [experience, setExperience] = useState<ExperienceRole[]>(() => {
    const roles = cachedSections.experience?.roles;
    return Array.isArray(roles) ? withWordCampRole(roles as ExperienceRole[]) : defaultExperienceData;
  });
  const [projectGroups, setProjectGroups] = useState<ProjectGroup[]>(() => {
    const groups = cachedSections.projects?.groups;
    return Array.isArray(groups) ? (groups as ProjectGroup[]) : defaultProjectGroups;
  });
  const [projects, setProjects] = useState<ProjectItem[]>(() => {
    const items = cachedSections.projects?.items;
    return Array.isArray(items) ? orderProjects(items as ProjectItem[]) : defaultProjectsData;
  });
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() => {
    const items = cachedSections.testimonials?.items;
    return Array.isArray(items) ? withAllisonTestimonial(items as TestimonialItem[]) : defaultTestimonialsData;
  });
  const [existsOnServer, setExistsOnServer] = useState<Record<CmsSectionId, boolean>>({
    appearance: false,
    site: false,
    about: false,
    experience: false,
    projects: false,
    testimonials: false,
  });

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [savingSection, setSavingSection] = useState<CmsSectionId | null>(null);
  const [auditEntries, setAuditEntries] = useState<CmsAuditRecord[]>([]);

  const isAuthorizedOwner = useMemo(() => {
    if (!user || !user.email) return false;
    const emailLower = user.email.toLowerCase();
    const serverOwners = (site.authorizedOwners || []).map((e) => e.toLowerCase());
    return OWNER_EMAILS.has(emailLower) || serverOwners.includes(emailLower);
  }, [user, site.authorizedOwners]);

  // Surface any error from a completed Google redirect sign-in (e.g. unauthorized-domain)
  useEffect(() => {
    void getRedirectResult(auth).catch((err) => {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      setAuthError(msg);
    });
  }, []);

  // Subscribe to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      if (nextUser) {
        const emailLower = nextUser.email?.toLowerCase() || '';
        const serverOwners = (site.authorizedOwners || []).map((e) => e.toLowerCase());
        const isAllowed = OWNER_EMAILS.has(emailLower) || serverOwners.includes(emailLower);
        if (!isAllowed) {
          setAuthError(
            `Access denied for ${nextUser.email || 'this account'}. Strictly locked to authorized owners.`
          );
          await signOut(auth);
          setUser(null);
          setAuthReady(true);
          return;
        }
        setAuthError(null);
        setUser(nextUser);
      } else {
        setUser(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load all 6 public CMS override docs once cleanly via single-doc getDoc
  useEffect(() => {
    let active = true;
    const sectionIds: CmsSectionId[] = [
      'appearance',
      'site',
      'about',
      'experience',
      'projects',
      'testimonials',
    ];

    async function fetchAllSections() {
      const nextExists: Record<CmsSectionId, boolean> = {
        appearance: false,
        site: false,
        about: false,
        experience: false,
        projects: false,
        testimonials: false,
      };

      await Promise.all(
        sectionIds.map(async (sectionId) => {
          const path = `cms_sections/${sectionId}`;
          try {
            const snap = await getDoc(doc(db, 'cms_sections', sectionId));
            if (!active || !snap.exists()) return;
            nextExists[sectionId] = true;
            const data = snap.data() as Record<string, unknown>;
            // Keep this browser's first-paint cache fresh for the next visit.
            writeCmsCacheSection(sectionId, data);
            if (sectionId === 'appearance') {
              // Same data as the first-paint cache: keep the existing
              // object so React does not re-render / re-apply fonts and
              // hero text cannot re-measure on refresh.
              const next = appearanceFromData(data);
              setAppearance((prev) =>
                JSON.stringify(prev) === JSON.stringify(next) ? prev : next
              );
            } else if (sectionId === 'site') {
              const next = siteFromData(data);
              setSite((prev) =>
                JSON.stringify(prev) === JSON.stringify(next) ? prev : next
              );
            } else if (sectionId === 'about') {
              setAbout(aboutFromData(data));
            } else if (sectionId === 'experience' && Array.isArray(data.roles)) {
              setExperience(withWordCampRole(data.roles as ExperienceRole[]));
            } else if (sectionId === 'projects') {
              if (Array.isArray(data.groups)) setProjectGroups(data.groups as ProjectGroup[]);
              if (Array.isArray(data.items)) setProjects(orderProjects(data.items as ProjectItem[]));
            } else if (sectionId === 'testimonials' && Array.isArray(data.items)) {
              setTestimonials(withAllisonTestimonial(data.items as TestimonialItem[]));
            }
          } catch (error) {
            // Permission errors are structured and surfaced; offline/transient errors fail gracefully to defaults
            if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
              handleFirestoreError(error, OperationType.GET, path);
            }
          }
        })
      );

      if (active) {
        setExistsOnServer(nextExists);
        setLoaded(true);
      }
    }

    void fetchAllSections();
    return () => {
      active = false;
    };
  }, []);

  // Apply appearance changes immediately to DOM CSS variables
  useEffect(() => {
    applyAppearanceToDom(appearance);
  }, [appearance]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      // Pin local persistence so the session survives the sign-in round trip.
      await setPersistence(auth, browserLocalPersistence);
    } catch {
      // Local persistence is already the default; continue with sign-in.
    }
    try {
      // Popup first: the result comes straight back from the popup window,
      // so the login holds even when the browser blocks third-party cookies
      // (which silently breaks the redirect return path — Google finishes
      // but the site forgets the login and shows the login screen again).
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
        // Popup blocked: fall back to full-page redirect sign-in.
        try {
          await signInWithRedirect(auth, googleProvider);
          return true;
        } catch (redirectErr) {
          const msg =
            redirectErr instanceof Error ? redirectErr.message : 'Google Sign-In failed.';
          setAuthError(msg);
          return false;
        }
      }
      const msg = err instanceof Error ? err.message : 'Google Sign-In cancelled or failed.';
      setAuthError(msg);
      return false;
    }
  }, []);

  const signOutOwner = useCallback(async () => {
    setAuthError(null);
    setAuditEntries([]);
    await signOut(auth);
  }, []);

  const writeAudit = useCallback(
    async (sectionId: CmsSectionId, action: 'create' | 'update' | 'reset', summary: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email || !OWNER_EMAILS.has(currentUser.email.toLowerCase())) return;
      const entryId = `${Date.now()}-${sectionId}`;
      const path = `cms_audit/${entryId}`;
      try {
        await setDoc(doc(db, 'cms_audit', entryId), {
          sectionId,
          action,
          summary: summary.slice(0, 240),
          actorUid: currentUser.uid,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    []
  );

  const loadAuditEntries = useCallback(async () => {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email || !OWNER_EMAILS.has(currentUser.email.toLowerCase())) return;
    const path = 'cms_audit';
    try {
      // NOTE: no limit() here on purpose. A limit() without an orderBy()
      // returns an arbitrary (in practice oldest-first) set of documents,
      // so once the log passed 25 entries the newest saves stopped showing
      // and the trail froze at the 25th-oldest entry. We fetch this owner's
      // entries, sort newest-first in code, and keep the latest 100.
      const q = query(
        collection(db, path),
        where('actorUid', '==', currentUser.uid)
      );
      const snap = await getDocs(q);
      const rows: CmsAuditRecord[] = snap.docs
        .map((d) => {
          const data = d.data();
          const ts = data.createdAt as Timestamp | undefined;
          return {
            id: d.id,
            sectionId: data.sectionId as CmsSectionId,
            action: data.action as 'create' | 'update' | 'reset',
            summary: String(data.summary || ''),
            createdAtMs: ts && typeof ts.toMillis === 'function' ? ts.toMillis() : Date.now(),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs)
        .slice(0, 100);
      setAuditEntries(rows);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  }, []);

  const persistSection = useCallback(
    async (sectionId: CmsSectionId, payload: Record<string, unknown>, summary: string) => {
      const currentUser = auth.currentUser;
      const emailLower = currentUser?.email?.toLowerCase() || '';
      const serverOwners = (site.authorizedOwners || []).map((e) => e.toLowerCase());
      const isAllowed = OWNER_EMAILS.has(emailLower) || serverOwners.includes(emailLower);
      if (!currentUser || !isAllowed) {
        throw new Error('Unauthorized: Signed-in verified owner required.');
      }

      setSavingSection(sectionId);
      const path = `cms_sections/${sectionId}`;
      const ref = doc(db, 'cms_sections', sectionId);
      const cleaned = stripUndefined(payload);
      const alreadyExists = existsOnServer[sectionId];

      try {
        if (!alreadyExists) {
          await setDoc(ref, {
            ...cleaned,
            updatedByUid: currentUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setExistsOnServer((prev) => ({ ...prev, [sectionId]: true }));
          await writeAudit(sectionId, 'create', summary);
        } else {
          await updateDoc(ref, {
            ...cleaned,
            updatedByUid: currentUser.uid,
            updatedAt: serverTimestamp(),
          });
          await writeAudit(sectionId, 'update', summary);
        }
        // Vault save succeeded: this browser's first-paint cache now holds
        // the new data, so the site shows it instantly on the next visit.
        writeCmsCacheSection(sectionId, cleaned);
        await loadAuditEntries();
      } catch (error) {
        handleFirestoreError(
          error,
          alreadyExists ? OperationType.UPDATE : OperationType.CREATE,
          path
        );
      } finally {
        setSavingSection(null);
      }
    },
    [existsOnServer, loadAuditEntries, writeAudit]
  );

  const saveAppearance = useCallback(
    async (next: CmsAppearance, summary = 'Updated typography, logos & palette') => {
      setAppearance(next);
      await persistSection('appearance', { ...next }, summary);
    },
    [persistSection]
  );

  const saveSite = useCallback(
    async (next: CmsSiteSection, summary = 'Updated hero, contact & SEO details') => {
      setSite(next);
      await persistSection('site', { ...next }, summary);
    },
    [persistSection]
  );

  const saveAbout = useCallback(
    async (next: CmsAboutSection, summary = 'Updated About page story, skills & book') => {
      setAbout(next);
      await persistSection('about', { ...next }, summary);
    },
    [persistSection]
  );

  const saveExperience = useCallback(
    async (roles: ExperienceRole[], summary = 'Updated career timeline & years') => {
      setExperience(roles);
      await persistSection('experience', { roles }, summary);
    },
    [persistSection]
  );

  const saveProjects = useCallback(
    async (groups: ProjectGroup[], items: ProjectItem[], summary = 'Updated portfolio projects') => {
      setProjectGroups(groups);
      setProjects(items);
      await persistSection('projects', { groups, items }, summary);
    },
    [persistSection]
  );

  const saveTestimonials = useCallback(
    async (items: TestimonialItem[], summary = 'Updated testimonials carousel') => {
      setTestimonials(items);
      await persistSection('testimonials', { items }, summary);
    },
    [persistSection]
  );

  const resetSection = useCallback(
    async (sectionId: CmsSectionId) => {
      const currentUser = auth.currentUser;
      const emailLower = currentUser?.email?.toLowerCase() || '';
      const serverOwners = (site.authorizedOwners || []).map((e) => e.toLowerCase());
      const isAllowed = OWNER_EMAILS.has(emailLower) || serverOwners.includes(emailLower);
      if (!currentUser || !isAllowed) {
        throw new Error('Unauthorized: Signed-in verified owner required.');
      }
      setSavingSection(sectionId);
      const path = `cms_sections/${sectionId}`;
      try {
        if (existsOnServer[sectionId]) {
          await deleteDoc(doc(db, 'cms_sections', sectionId));
        }
        // Reset means code defaults again: drop the cached copy too.
        removeCmsCacheSection(sectionId);
        setExistsOnServer((prev) => ({ ...prev, [sectionId]: false }));

        if (sectionId === 'appearance') setAppearance(DEFAULT_APPEARANCE);
        if (sectionId === 'site') setSite(DEFAULT_SITE_SECTION);
        if (sectionId === 'about') setAbout(DEFAULT_ABOUT_SECTION);
        if (sectionId === 'experience') setExperience(defaultExperienceData);
        if (sectionId === 'projects') {
          setProjectGroups(defaultProjectGroups);
          setProjects(defaultProjectsData);
        }
        if (sectionId === 'testimonials') setTestimonials(defaultTestimonialsData);

        await writeAudit(sectionId, 'reset', `Reset ${sectionId} section to default code values`);
        await loadAuditEntries();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      } finally {
        setSavingSection(null);
      }
    },
    [existsOnServer, loadAuditEntries, site.authorizedOwners, writeAudit]
  );

  const addAuthorizedOwner = useCallback(
    async (newEmail: string) => {
      const cleaned = newEmail.trim().toLowerCase();
      if (!cleaned || !cleaned.includes('@')) {
        throw new Error('Please enter a valid email address.');
      }
      const current = site.authorizedOwners || ['mohitp846@gmail.com'];
      if (current.map((e) => e.toLowerCase()).includes(cleaned)) {
        throw new Error('This email is already an authorized owner.');
      }
      const updatedList = [...current, cleaned];
      const nextSite = { ...site, authorizedOwners: updatedList };
      setSite(nextSite);
      await persistSection('site', nextSite as unknown as Record<string, unknown>, `Added authenticated owner "${cleaned}"`);
    },
    [persistSection, site]
  );

  const removeAuthorizedOwner = useCallback(
    async (emailToRemove: string) => {
      const cleaned = emailToRemove.trim().toLowerCase();
      if (cleaned === OWNER_EMAIL.toLowerCase()) {
        throw new Error('Cannot delete primary system owner (mohitp846@gmail.com).');
      }
      const current = site.authorizedOwners || ['mohitp846@gmail.com'];
      const updatedList = current.filter((e) => e.toLowerCase() !== cleaned);
      const nextSite = { ...site, authorizedOwners: updatedList };
      setSite(nextSite);
      await persistSection('site', nextSite as unknown as Record<string, unknown>, `Removed authenticated owner "${cleaned}"`);
    },
    [persistSection, site]
  );

  const value = useMemo<CmsContextValue>(
    () => ({
      loaded,
      appearance,
      site,
      about,
      experience,
      projectGroups,
      projects,
      testimonials,
      existsOnServer,
      authReady,
      user,
      isAuthorizedOwner,
      authError,
      savingSection,
      auditEntries,
      signInWithGoogle,
      signOutOwner,
      saveAppearance,
      saveSite,
      saveAbout,
      saveExperience,
      saveProjects,
      saveTestimonials,
      resetSection,
      addAuthorizedOwner,
      removeAuthorizedOwner,
      loadAuditEntries,
    }),
    [
      loaded,
      appearance,
      site,
      about,
      experience,
      projectGroups,
      projects,
      testimonials,
      existsOnServer,
      authReady,
      user,
      isAuthorizedOwner,
      authError,
      savingSection,
      auditEntries,
      signInWithGoogle,
      signOutOwner,
      saveAppearance,
      saveSite,
      saveAbout,
      saveExperience,
      saveProjects,
      saveTestimonials,
      resetSection,
      addAuthorizedOwner,
      removeAuthorizedOwner,
      loadAuditEntries,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCmsContent() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCmsContent must be used inside CmsProvider');
  }
  return ctx;
}
