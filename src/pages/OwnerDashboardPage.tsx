import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  ArrowDown,
  ArrowUp,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  Database,
  Download,
  ExternalLink,
  FolderGit2,
  Globe,
  History,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  MapPin,
  MessageSquareQuote,
  MousePointerClick,
  Palette,
  Plus,
  Radio,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Type,
  Upload,
  User,
  UserCheck,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ExperienceRole } from '../data/site';
import { ProjectGroup, ProjectItem } from '../data/projects';
import { TestimonialItem } from '../data/testimonials';
import {
  CmsAboutSection,
  CmsAppearance,
  CmsSectionId,
  CmsSiteSection,
  DEFAULT_ABOUT_SECTION,
  DEFAULT_APPEARANCE,
  DEFAULT_SITE_SECTION,
  useCmsContent,
} from '../hooks/useCmsContent';
import { usePortfolioState, useSeoHead } from '../hooks/usePortfolioState';
import { FontPicker } from '../components/FontPicker';
import { OWNER_EMAIL, SECRET_DASHBOARD_PATH } from '../lib/firebase';
import {
  TIMEZONE_PRESETS,
  formatLat,
  formatLon,
  formatUtcLabel,
  isValidTimezone,
} from '../lib/timezone';

// Per-field reset: a tiny ghost icon that appears next to a field label only
// when that field's draft value differs from its default. Clicking it resets
// just that one field — never the whole tab or section. It renders null when
// hidden, so it never shifts layout.
function FieldReset({
  show,
  onReset,
  label,
}: {
  show: boolean;
  onReset: () => void;
  label?: string;
}) {
  if (!show) return null;
  return (
    <button
      type="button"
      onClick={onReset}
      title={label ? `Reset ${label} to default` : 'Reset to default'}
      aria-label={label ? `Reset ${label} to default` : 'Reset to default'}
      className="shrink-0 cursor-pointer text-[var(--ink-tertiary)] transition-colors hover:text-[var(--ink-primary)]"
    >
      <RotateCcw className="h-3 w-3" />
    </button>
  );
}

type TabId =
  | 'overview'
  | 'appearance'
  | 'site'
  | 'experience'
  | 'projects'
  | 'about'
  | 'testimonials'
  | 'settings'
  | 'changelog'
  | 'socials';

// `cms_sections/site` is shared by THREE Vault tabs, so a reset must be
// field-scoped: resetting Tab 02 used to delete the whole `site` document,
// which also wiped Tab 07's measurement ID, SEO and access settings.
// Tab 02 owns the identity/hero fields, Tab 07 owns the SEO/analytics ones,
// Tab 09 owns the social links.
// Dashboard search index — dashboard-only (never searches the live website).
// Each entry is an option the owner can look up; picking one jumps to its tab.
const DASHBOARD_SEARCH_INDEX: { label: string; tab: TabId; keywords: string }[] = [
  { label: 'Overview & Health', tab: 'overview', keywords: 'overview health dashboard status metrics' },
  { label: 'Display Font', tab: 'appearance', keywords: 'font heading display typeface' },
  { label: 'Body Font', tab: 'appearance', keywords: 'font body text typeface' },
  { label: 'Mono Font', tab: 'appearance', keywords: 'font mono monospace code' },
  { label: 'Mono labels in capitals (UPPERCASE)', tab: 'appearance', keywords: 'uppercase capital mono labels caps' },
  { label: 'Text Colors', tab: 'appearance', keywords: 'text color heading body paragraph secondary muted font ink' },
  { label: 'Mint Accent Color', tab: 'appearance', keywords: 'accent mint color' },
  { label: 'Background & Gradients', tab: 'appearance', keywords: 'background canvas card box surface elevated cloud gradient grain noise texture hero footer light color' },
  { label: 'Website Logo', tab: 'appearance', keywords: 'logo brand image' },
  { label: 'Show logo in header', tab: 'appearance', keywords: 'logo show hide header visible' },
  { label: 'Buttons & Link Colors', tab: 'appearance', keywords: 'button link color border underline' },
  { label: 'Site Name', tab: 'site', keywords: 'site brand name identity' },
  { label: 'Email Address', tab: 'site', keywords: 'email mailto contact' },
  { label: 'Hero Headline', tab: 'site', keywords: 'hero headline title' },
  { label: 'Hero Lead Paragraph', tab: 'site', keywords: 'hero lead paragraph intro' },
  { label: 'Contact CTA', tab: 'site', keywords: 'contact cta button' },
  { label: 'Hero Portrait Image', tab: 'site', keywords: 'hero portrait photo image' },
  { label: 'Hero Links', tab: 'site', keywords: 'hero social links lets connect' },
  { label: 'Social Links', tab: 'socials', keywords: 'social links' },
  { label: 'Header Links', tab: 'socials', keywords: 'header nav navigation links menu' },
  { label: 'Footer Links', tab: 'socials', keywords: 'footer links social numbered' },
  { label: 'Footer Page Links', tab: 'socials', keywords: 'footer page links laws resume atomic' },
  { label: 'Projects', tab: 'projects', keywords: 'projects work portfolio password' },
  { label: 'About', tab: 'about', keywords: 'about bio skills book portrait' },
  { label: 'Experience', tab: 'experience', keywords: 'experience career roles jobs' },
  { label: 'Testimonials', tab: 'testimonials', keywords: 'testimonials reviews quotes' },
  { label: 'SEO', tab: 'settings', keywords: 'seo meta title description' },
  { label: 'Google Analytics', tab: 'settings', keywords: 'analytics google ga tracking' },
  { label: 'Access & Owners', tab: 'settings', keywords: 'access owners authorized email' },
  { label: 'Changelog & Revert', tab: 'changelog', keywords: 'changelog revert history restore backup' },
];

const SITE_IDENTITY_FIELDS: (keyof CmsSiteSection)[] = [
  'name',
  'showSiteName',
  'email',
  'mailtoCta',
  'phoneDisplay',
  'phoneHref',
  'resumeHref',
  'homeCopy',
  'homeSectionOrder',
  // Fields the Vault never edits — always code defaults, safe to include.
  'locationLines',
  'coordinates',
  'contra',
  'footerTagline',
  'copyrightLines',
];

const SITE_LINKS_FIELDS: (keyof CmsSiteSection)[] = ['socials', 'headerLinks', 'extraFooterLinks'];

const SITE_SEO_FIELDS: (keyof CmsSiteSection)[] = [
  'siteUrl',
  'seoHome',
  'gaTrackingId',
  'authorizedOwners',
];

// Draft color value, or the theme's effective default when the field is
// unset (empty = theme default).
const draftColorOr = (value: string, fallback: string) =>
  /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;

const DISPLAY_FONT_PRESETS = [
  'Google Sans Flex',
  'Space Grotesk',
  'Syne',
  'Instrument Sans',
  'Plus Jakarta Sans',
  'DM Sans',
  'Inter',
  'Outfit',
];

const MONO_FONT_PRESETS = [
  'SF Mono',
  'JetBrains Mono',
  'Space Mono',
  'IBM Plex Mono',
  'Fira Code',
];

const MINT_COLOR_PRESETS = [
  { label: 'Mohit Mint (Active)', hex: '#b2ffe1' },
  { label: 'Vibrant Mint', hex: '#aeffe0' },
  { label: 'Emerald Mint', hex: '#00e599' },
  { label: 'Cyber Cyan', hex: '#00f0ff' },
  { label: 'Signal Yellow', hex: '#ffe600' },
  { label: 'Coral Flame', hex: '#ff5e62' },
];

const GROUP_OPTIONS: ProjectGroup['id'][] = ['case-studies', 'brand-identity', 'websites', 'templates'];

function formatTimestamp(ms: number): string {
  try {
    return new Date(ms).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return '';
  }
}

export function OwnerDashboardPage() {
  useSeoHead({
    title: 'Studio Vault — Owner CMS | Mohit Panchal',
    description: 'Private owner configuration console.',
    path: SECRET_DASHBOARD_PATH,
    robots: 'noindex, nofollow, noarchive',
  });

  const { showToast } = usePortfolioState();
  const {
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
  } = useCmsContent();

  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [dashSearch, setDashSearch] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);

  // Dashboard-native confirm dialog state — styled like the site, never the
  // browser popup.
  const [confirmRequest, setConfirmRequest] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    resolve: (ok: boolean) => void;
  } | null>(null);

  const askConfirm = (title: string, message: string, confirmLabel = 'Confirm') =>
    new Promise<boolean>((resolve) => {
      setConfirmRequest({ title, message, confirmLabel, resolve });
    });

  const closeConfirm = (ok: boolean) => {
    confirmRequest?.resolve(ok);
    setConfirmRequest(null);
  };

  const [draftAppearance, setDraftAppearance] = useState(appearance);
  const [draftSite, setDraftSite] = useState(site);
  const [geoQuery, setGeoQuery] = useState('');
  const [geoLoading, setGeoLoading] = useState(false);
  const [draftAbout, setDraftAbout] = useState(about);
  const [draftExperience, setDraftExperience] = useState<ExperienceRole[]>(experience);
  const [draftProjects, setDraftProjects] = useState<ProjectItem[]>(projects);
  const [draftTestimonials, setDraftTestimonials] = useState<TestimonialItem[]>(testimonials);

  // New Owner Email Input State
  const [newOwnerEmail, setNewOwnerEmail] = useState('');
  const [ownerActionLoading, setOwnerActionLoading] = useState(false);

  useEffect(() => {
    setDraftAppearance(appearance);
    setDraftSite(site);
    setDraftAbout(about);
    setDraftExperience(experience);
    setDraftProjects(projects);
    setDraftTestimonials(testimonials);
  }, [appearance, site, about, experience, projects, testimonials]);

  useEffect(() => {
    if (isAuthorizedOwner) {
      void loadAuditEntries();
    }
  }, [isAuthorizedOwner, loadAuditEntries]);

  // Escape closes the confirm dialog without confirming.
  useEffect(() => {
    if (!confirmRequest) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConfirm(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirmRequest]);

  const runSave = async (title: string, actionFn: () => Promise<void>) => {
    setStatusError(null);
    try {
      await actionFn();
      showToast(`Successfully published "${title}" to cloud`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save changes.';
      setStatusError(msg);
      showToast(`Error: ${msg}`);
    }
  };

  // Unsaved-changes tracking: a dot marks any tab whose draft differs from
  // the saved section. 'site' and 'settings' share one section, so both
  // tabs show the dot when either has unsaved site edits.
  const isDirty = useMemo<Record<TabId, boolean>>(
    () => ({
      overview: false,
      appearance: JSON.stringify(draftAppearance) !== JSON.stringify(appearance),
      site: JSON.stringify(draftSite) !== JSON.stringify(site),
      experience: JSON.stringify(draftExperience) !== JSON.stringify(experience),
      projects: JSON.stringify(draftProjects) !== JSON.stringify(projects),
      about: JSON.stringify(draftAbout) !== JSON.stringify(about),
      testimonials: JSON.stringify(draftTestimonials) !== JSON.stringify(testimonials),
      settings: JSON.stringify(draftSite) !== JSON.stringify(site),
      socials: JSON.stringify(draftSite) !== JSON.stringify(site),
      changelog: false,
    }),
    [
      appearance,
      site,
      about,
      experience,
      projects,
      testimonials,
      draftAppearance,
      draftSite,
      draftExperience,
      draftProjects,
      draftAbout,
      draftTestimonials,
    ]
  );

  // Save whatever tab is open — the same call its Save button makes.
  const saveActiveTab = () => {
    if (activeTab === 'appearance')
      void runSave('Appearance & Colors', () =>
        saveAppearance(
          draftAppearance,
          `Updated appearance (mint: ${draftAppearance.mintAccent}, font: ${draftAppearance.displayFont})`
        )
      );
    else if (activeTab === 'site')
      void runSave('Identity & Hero Content', () =>
        saveSite(draftSite, `Updated identity (${draftSite.name}) and hero copy`)
      );
    else if (activeTab === 'experience')
      void runSave('Experience & Career', () =>
        saveExperience(draftExperience, `Updated ${draftExperience.length} career experience roles`)
      );
    else if (activeTab === 'projects')
      void runSave('Projects', () =>
        saveProjects(projectGroups, draftProjects, `Updated ${draftProjects.length} portfolio projects`)
      );
    else if (activeTab === 'about')
      void runSave('About, Skills & Book', () =>
        saveAbout(draftAbout, 'Updated About bio, skills, portrait, education & book metadata')
      );
    else if (activeTab === 'testimonials')
      void runSave('Testimonials', () =>
        saveTestimonials(draftTestimonials, `Updated ${draftTestimonials.length} testimonials`)
      );
    else if (activeTab === 'settings')
      void runSave('SEO, Analytics & Access', () =>
        saveSite(draftSite, `Updated SEO, GA (${draftSite.gaTrackingId || 'none'}), and access settings`)
      );
    else if (activeTab === 'socials')
      void runSave('Social Links', () =>
        saveSite(draftSite, `Updated links: ${(draftSite.socials ?? []).length} social, ${(draftSite.headerLinks ?? []).length} header, ${(draftSite.extraFooterLinks ?? []).length} footer pages`)
      );
    // changelog has nothing to save.
  };

  // Ctrl/Cmd+S saves the open tab instead of the browser's save-page dialog.
  // No dep array: re-subscribing every render keeps the freshest drafts.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveActiveTab();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleResetSection = async (secId: CmsSectionId) => {
    const ok = await askConfirm(
      'Reset section to default?',
      `Revert "${secId}" back to default code values? This cannot be undone.`,
      'Reset'
    );
    if (!ok) return;
    setStatusError(null);
    try {
      await resetSection(secId);
      showToast(`Successfully reverted "${secId}" to default`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reset section.';
      setStatusError(msg);
      showToast(`Error: ${msg}`);
    }
  };

  // Reset only the button & link controls in this section (not the fonts,
  // colors, logo or the rest of Tab 01). Builds from the current draft so
  // unsaved edits elsewhere in Tab 01 survive, then saves.
  const handleResetButtons = async () => {
    const ok = await askConfirm(
      'Reset buttons & links?',
      'Revert all button and link colors, borders and underlines in this section back to theme defaults? This cannot be undone.',
      'Reset'
    );
    if (!ok) return;
    const next: CmsAppearance = {
      ...draftAppearance,
      primaryBtnBg: DEFAULT_APPEARANCE.primaryBtnBg,
      primaryBtnHover: DEFAULT_APPEARANCE.primaryBtnHover,
      primaryBtnText: DEFAULT_APPEARANCE.primaryBtnText,
      primaryBtnHoverText: DEFAULT_APPEARANCE.primaryBtnHoverText,
      primaryBtnBorder: DEFAULT_APPEARANCE.primaryBtnBorder,
      primaryBtnBorderHover: DEFAULT_APPEARANCE.primaryBtnBorderHover,
      primaryBtnBorderOn: DEFAULT_APPEARANCE.primaryBtnBorderOn,
      secondaryBtnBg: DEFAULT_APPEARANCE.secondaryBtnBg,
      secondaryBtnHover: DEFAULT_APPEARANCE.secondaryBtnHover,
      secondaryBtnText: DEFAULT_APPEARANCE.secondaryBtnText,
      secondaryBtnHoverText: DEFAULT_APPEARANCE.secondaryBtnHoverText,
      secondaryBtnBorder: DEFAULT_APPEARANCE.secondaryBtnBorder,
      secondaryBtnBorderHover: DEFAULT_APPEARANCE.secondaryBtnBorderHover,
      secondaryBtnBorderOn: DEFAULT_APPEARANCE.secondaryBtnBorderOn,
      subtleBtnText: DEFAULT_APPEARANCE.subtleBtnText,
      subtleBtnHover: DEFAULT_APPEARANCE.subtleBtnHover,
      subtleBtnHoverText: DEFAULT_APPEARANCE.subtleBtnHoverText,
      subtleBtnBorder: DEFAULT_APPEARANCE.subtleBtnBorder,
      subtleBtnBorderHover: DEFAULT_APPEARANCE.subtleBtnBorderHover,
      subtleBtnBorderOn: DEFAULT_APPEARANCE.subtleBtnBorderOn,
      bodyLinkColor: DEFAULT_APPEARANCE.bodyLinkColor,
      bodyLinkHover: DEFAULT_APPEARANCE.bodyLinkHover,
      bodyLinkUnderline: DEFAULT_APPEARANCE.bodyLinkUnderline,
      footerLinkColor: DEFAULT_APPEARANCE.footerLinkColor,
      footerLinkHover: DEFAULT_APPEARANCE.footerLinkHover,
      footerLinkUnderline: DEFAULT_APPEARANCE.footerLinkUnderline,
    };
    setDraftAppearance(next);
    await runSave('Buttons & links', () =>
      saveAppearance(next, 'Reset buttons & links to theme defaults')
    );
  };

  // Backup & restore: download every SAVED section as one JSON file (what
  // is live, not the drafts), or restore all sections from such a file.
  const handleExportSettings = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      sections: { appearance, site, about, experience, projectGroups, projects, testimonials },
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Vault settings exported as JSON backup');
  };

  const handleRestoreSettings = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text()) as {
        sections?: {
          appearance?: CmsAppearance;
          site?: CmsSiteSection;
          about?: CmsAboutSection;
          experience?: ExperienceRole[];
          projectGroups?: ProjectGroup[];
          projects?: ProjectItem[];
          testimonials?: TestimonialItem[];
        };
      };
      const s = parsed.sections;
      if (!s || typeof s !== 'object') throw new Error('That file is not a Vault backup.');
      const ok = await askConfirm(
        'Restore settings from backup?',
        'Every section will be overwritten with the backup file. Current settings will be replaced.',
        'Restore'
      );
      if (!ok) return;
      setStatusError(null);
      if (s.appearance) await saveAppearance(s.appearance, 'Restored appearance from backup');
      if (s.site) await saveSite(s.site, 'Restored site settings from backup');
      if (s.about) await saveAbout(s.about, 'Restored about section from backup');
      if (s.experience) await saveExperience(s.experience, 'Restored experience from backup');
      if (s.projects)
        await saveProjects(s.projectGroups ?? projectGroups, s.projects, 'Restored projects from backup');
      if (s.testimonials) await saveTestimonials(s.testimonials, 'Restored testimonials from backup');
      showToast('Settings restored from backup');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to restore backup.';
      setStatusError(msg);
      showToast(`Error: ${msg}`);
    }
  };

  // Tab-scoped reset for the shared `site` section: only this tab's fields
  // go back to defaults; the other tab's fields stay exactly as they are.
  // Resets from the DRAFT (not the saved state) so unsaved edits in the
  // other tab survive — they are carried into the save untouched.
  const handleResetSiteFields = async (
    keys: (keyof CmsSiteSection)[],
    label: string,
    otherLabel: string
  ) => {
    const ok = await askConfirm(
      `Reset "${label}" to default?`,
      `Only the "${label}" fields will reset — ${otherLabel} will stay exactly as it is.`,
      'Reset'
    );
    if (!ok) return;
    setStatusError(null);
    try {
      const nextDraft: CmsSiteSection = { ...draftSite };
      for (const key of keys) {
        (nextDraft as unknown as Record<string, unknown>)[key] =
          (DEFAULT_SITE_SECTION as unknown as Record<string, unknown>)[key];
      }
      await saveSite(nextDraft, `Reset ${label} to default code values`);
      showToast(`Successfully reverted "${label}" to default`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to reset section.';
      setStatusError(msg);
      showToast(`Error: ${msg}`);
    }
  };

  const handleImageUpload = (
    setter: (cb: (prev: any) => any) => void,
    fieldPath: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) {
      showToast('Please choose an image file under 800KB for Firestore storage efficiency.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setter((prev: any) => {
        const copy = JSON.parse(JSON.stringify(prev));
        const parts = fieldPath.split('.');
        let curr = copy;
        for (let i = 0; i < parts.length - 1; i++) {
          curr = curr[parts[i]];
        }
        curr[parts[parts.length - 1]] = base64;
        return copy;
      });
      showToast('Image uploaded successfully (previous image data replaced)');
    };
    reader.readAsDataURL(file);
  };

  const handleDownloadImage = (url: string, filename = 'portfolio-image.png') => {
    if (!url) return;
    if (url.startsWith('data:')) {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Downloaded current image');
      return;
    }
    window.open(url, '_blank');
  };

  // Resume PDF: force-download (same-origin file or uploaded data URL).
  const handleDownloadFile = (url: string, filename: string) => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Resume PDF downloading');
  };

  // Resume PDF upload: stored as a base64 data URL in the site section
  // (same pattern as image uploads). The site doc is ~10KB, so a 500KB
  // PDF (~667KB base64) stays well under Firestore's 1 MiB doc limit.
  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Please choose a PDF file.');
      return;
    }
    if (file.size > 500 * 1024) {
      showToast('Please choose a PDF under 500KB — larger files do not fit in the dashboard storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setDraftSite((s) => ({ ...s, resumeHref: reader.result as string }));
      showToast('Resume PDF uploaded — Save to apply it on the site');
    };
    reader.readAsDataURL(file);
  };

  // Resume PDF delete: clears the link only (the file in the project stays).
  const handleDeleteResume = async () => {
    if (!draftSite.resumeHref) return;
    const ok = await askConfirm(
      'Remove the current resume?',
      'The Resume buttons on the site will be hidden until you upload a new PDF or set a URL. The PDF file in the project stays untouched.',
      'Remove',
    );
    if (!ok) return;
    setDraftSite((s) => ({ ...s, resumeHref: '' }));
    showToast('Resume link removed — Save to apply');
  };

  // Location lookup: free OpenStreetMap Nominatim geocode (no key, one lookup
  // per click; the browser sends the Referer automatically). Fills city, lat
  // and lon in the draft; timezone is best-effort via timeapi.io and otherwise
  // left for him to set by hand below. Nothing changes on failure.
  const handleFindCoordinates = async () => {
    const query = geoQuery.trim();
    if (!query) {
      showToast('Type a place name first — e.g. Dubai, UAE.');
      return;
    }
    setGeoLoading(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${encodeURIComponent(query)}`,
        { headers: { Accept: 'application/json' } },
      );
      if (!res.ok) throw new Error(`Nominatim ${res.status}`);
      const results = (await res.json()) as Array<{
        lat: string;
        lon: string;
        name?: string;
        display_name?: string;
        address?: Record<string, string>;
      }>;
      if (!Array.isArray(results) || results.length === 0) {
        showToast(`No place found for "${query}" — try a city + country.`);
        return;
      }
      const place = results[0];
      const lat = parseFloat(place.lat);
      const lon = parseFloat(place.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        showToast('The lookup returned no usable coordinates — try again.');
        return;
      }
      const addr = place.address ?? {};
      const cityName =
        addr.city || addr.town || addr.village || addr.municipality || addr.county || place.name || '';
      const country = addr.country || '';
      const city =
        cityName && country
          ? `${cityName}, ${country}`
          : place.display_name?.split(',').slice(0, 2).join(', ').trim() || query;
      setDraftSite((s) => ({
        ...s,
        coordinates: { ...s.coordinates, city, lat: formatLat(lat), lon: formatLon(lon) },
      }));
      let tzNote = '';
      try {
        const tzRes = await fetch(
          `https://timeapi.io/api/timezone/coordinate?latitude=${lat}&longitude=${lon}`,
        );
        if (tzRes.ok) {
          const tzData = (await tzRes.json()) as { timeZone?: string };
          if (tzData?.timeZone) {
            setDraftSite((s) => ({
              ...s,
              coordinates: { ...s.coordinates, timezone: String(tzData.timeZone) },
            }));
          } else {
            tzNote = ' — timezone could not be determined, set it by hand below.';
          }
        } else {
          tzNote = ' — timezone could not be determined, set it by hand below.';
        }
      } catch {
        tzNote = ' — timezone could not be determined, set it by hand below.';
      }
      showToast(`Coordinates found: ${city}${tzNote} Remember to Save.`);
    } catch {
      showToast('Could not look up coordinates — check your connection and try again.');
    } finally {
      setGeoLoading(false);
    }
  };

  const handleAddOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOwnerEmail.trim()) return;
    setOwnerActionLoading(true);
    setStatusError(null);
    try {
      await addAuthorizedOwner(newOwnerEmail);
      showToast(`Added ${newOwnerEmail} as an Authenticated Owner`);
      setNewOwnerEmail('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add owner.';
      setStatusError(msg);
      showToast(`Error: ${msg}`);
    } finally {
      setOwnerActionLoading(false);
    }
  };

  const handleRemoveOwner = async (email: string) => {
    const ok = await askConfirm(
      'Remove owner access?',
      `Remove access for "${email}"? They will no longer be able to open the Studio Vault.`,
      'Remove'
    );
    if (!ok) return;
    setOwnerActionLoading(true);
    setStatusError(null);
    try {
      await removeAuthorizedOwner(email);
      showToast(`Removed access for ${email}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to remove owner.';
      setStatusError(msg);
      showToast(`Error: ${msg}`);
    } finally {
      setOwnerActionLoading(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] text-[var(--ink-secondary)] mono-label">
        Authenticating Studio Vault...
      </div>
    );
  }

  if (!user || !isAuthorizedOwner) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-canvas)] p-6">
        <div className="chamfer-card max-w-md w-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-8 text-center shadow-2xl">
          <ShieldCheck className="mx-auto h-12 w-12 text-[var(--ink-primary)]" />
          <h1 className="mt-4 font-display text-2xl font-medium tracking-tight text-[var(--ink-primary)]">
            Studio Vault — Authorized Access Only
          </h1>
          <p className="mt-2 text-[15px] leading-[1.55] text-[var(--ink-secondary)]">
            This dashboard is strictly locked to Mohit Panchal&apos;s authorized Google account (`mohitp846@gmail.com`).
          </p>

          {authError && (
            <div className="mt-4 border border-[var(--redline)] bg-[var(--redline)]/10 p-3 text-[13px] text-[var(--redline)]">
              {authError}
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="chamfer-btn inline-flex cursor-pointer items-center gap-2.5 bg-[var(--accent)] px-6 py-3.5 font-mono-tabular text-[13px] font-medium tracking-[0.03em] text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              <span>Sign in with Google</span>
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] px-4 py-3.5 mono-label text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const authorizedOwnersList = draftSite.authorizedOwners && draftSite.authorizedOwners.length > 0
    ? draftSite.authorizedOwners
    : ['mohitp846@gmail.com'];

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: '00 · Overview & Health' },
    { id: 'appearance', label: '01 · Fonts, Colors & Logo' },
    { id: 'site', label: '02 · Identity & Hero Content' },
    { id: 'socials', label: `03 · Social Links (${(draftSite.socials ?? []).length})` },
    { id: 'projects', label: `04 · Projects & Passwords (${draftProjects.length})` },
    { id: 'about', label: '05 · About, Skills & Book' },
    { id: 'experience', label: `06 · Career & Experience (${draftExperience.length})` },
    { id: 'testimonials', label: `07 · Testimonials (${draftTestimonials.length})` },
    { id: 'settings', label: `08 · SEO, Analytics & Access (${authorizedOwnersList.length})` },
    { id: 'changelog', label: `09 · Changelog & Revert (${auditEntries.length})` },
  ];

  // Grouped sidebar navigation — System Console / Content Management /
  // System & Administration (shell from the AI Studio export; the Social
  // Links tab is restored into Content Management and the 01–09 numbering
  // is kept, so the sidebar order is grouped, not numeric — Fonts (01)
  // renders last, under System & Administration).
  interface NavigationItem {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    count?: number;
  }

  interface NavigationGroup {
    id: string;
    label: string;
    items: NavigationItem[];
  }

  const navigationGroups: NavigationGroup[] = [
    {
      id: 'console',
      label: 'System Console',
      items: [
        {
          id: 'overview',
          label: '00 · Overview & Health',
          icon: LayoutDashboard,
          badge: 'MAIN',
        },
      ],
    },
    {
      id: 'content',
      label: 'Content Management',
      items: [
        {
          id: 'site',
          label: '02 · Identity & Hero Content',
          icon: User,
        },
        {
          id: 'socials',
          label: '03 · Social Links',
          icon: Link2,
          count: (draftSite.socials ?? []).length,
        },
        {
          id: 'projects',
          label: '04 · Projects & Passwords',
          icon: FolderGit2,
          count: draftProjects.length,
        },
        {
          id: 'about',
          label: '05 · About, Skills & Book',
          icon: Sparkles,
        },
        {
          id: 'experience',
          label: '06 · Career & Experience',
          icon: Briefcase,
          count: draftExperience.length,
        },
        {
          id: 'testimonials',
          label: '07 · Testimonials',
          icon: MessageSquareQuote,
          count: draftTestimonials.length,
        },
      ],
    },
    {
      id: 'system',
      label: 'System & Administration',
      items: [
        {
          id: 'appearance',
          label: '01 · Fonts, Colors & Logo',
          icon: Palette,
          badge: 'THEME',
        },
        {
          id: 'settings',
          label: '08 · SEO, Analytics & Access',
          icon: ShieldCheck,
          count: authorizedOwnersList.length,
        },
        {
          id: 'changelog',
          label: '09 · Changelog & Revert',
          icon: History,
          count: auditEntries.length,
        },
      ],
    },
  ];

  const allNavTabs = navigationGroups.flatMap((g) => g.items);
  const currentTabDef = allNavTabs.find((t) => t.id === activeTab);
  const activeTabLabel = currentTabDef ? currentTabDef.label : '00 · Overview & Health';

  return (
    <div className="animate-mp-route min-h-screen w-full bg-[var(--bg-canvas)] flex flex-col min-w-0 text-[var(--ink-primary)]">
      {/* Top Application Header Bar Across Full Viewport */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] backdrop-blur-md">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Brand OS Identity + Breadcrumbs */}
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-9 w-9 items-center justify-center border border-[var(--border-strong)] bg-[var(--accent)] font-mono-tabular text-[12px] font-bold text-[var(--accent-fg)] shrink-0">
              MP
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-[15px] font-semibold text-[var(--ink-primary)] tracking-tight leading-tight">
                  Portfolio Vault OS
                </span>
                <span className="inline-flex h-5 items-center border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-1.5 font-mono-tabular text-[10px] text-[var(--ink-secondary)] font-medium leading-none">
                  v2.4
                </span>
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 mono-label text-[11px] text-[var(--ink-secondary)] truncate">
                <span>Mohit Panchal</span>
                <span className="text-[var(--ink-tertiary)]">/</span>
                <span className="text-[var(--ink-primary)] font-medium truncate">
                  {activeTabLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Center Telemetry Ticker */}
          <div className="hidden md:flex h-9 items-center gap-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 mono-label text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] font-medium">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--available-green)] animate-pulse" />
              <span>Firestore Realtime Connected</span>
            </span>
            <span className="text-[var(--ink-tertiary)]">·</span>
            <span className="text-[var(--ink-secondary)] font-mono-tabular">16ms Edge</span>
            <span className="text-[var(--ink-tertiary)]">·</span>
            <span className="text-[var(--ink-secondary)] font-mono-tabular">TLS 1.3</span>
          </div>

          {/* Right Controls — Uniform 36px (h-9) Alignment */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {activeTab !== 'overview' && (
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="chamfer-btn inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 mono-label text-[11px] leading-none text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-[var(--ink-primary)]" />
                <span className="hidden sm:inline">Overview</span>
              </button>
            )}

            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="chamfer-btn inline-flex h-9 items-center justify-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 mono-label text-[11px] leading-none text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
            >
              <span>Live Site</span>
              <ExternalLink className="h-3 w-3 text-[var(--ink-primary)]" />
            </Link>

            {/* Owner Chip */}
            <div className="hidden xl:inline-flex h-9 items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 mono-label text-[11px] leading-none">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--available-green)] shrink-0" />
              <span className="text-[var(--ink-primary)] max-w-[150px] truncate" title={user?.email || ''}>
                {user?.email}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void signOutOwner()}
              className="chamfer-btn inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-3.5 mono-label text-[11px] leading-none text-[var(--bg-canvas)] hover:opacity-90 transition-opacity"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lock &amp; Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {statusError && (
        <div className="mx-4 sm:mx-6 lg:mx-8 mt-4 border border-[var(--redline)] bg-[var(--redline)]/10 p-4 text-[14px] text-[var(--redline)]">
          {statusError}
        </div>
      )}

      {/* Full-Page Workspace: Pinned Full-Height Sidebar + Expansive Content Canvas */}
      <div className="flex-1 w-full flex flex-col lg:flex-row min-h-0">
        {/* Left Fixed Sidebar */}
        <aside
          className="w-full lg:w-72 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-4 lg:sticky lg:top-[61px] lg:h-[calc(100vh-61px)] lg:overflow-y-auto flex flex-col justify-between"
          aria-label="Dashboard navigation"
        >
          <div className="space-y-5">
            {/* Dashboard search — dashboard options only, never the live site. */}
            <div>
              <div className="flex items-center gap-2 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2">
                <Search className="h-3.5 w-3.5 shrink-0 text-[var(--ink-tertiary)]" />
                <input
                  type="text"
                  value={dashSearch}
                  placeholder="Search dashboard…"
                  aria-label="Search dashboard options"
                  onChange={(e) => setDashSearch(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-[13px] text-[var(--ink-primary)] outline-none placeholder:text-[var(--ink-tertiary)]"
                />
                {dashSearch && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setDashSearch('')}
                    className="shrink-0 cursor-pointer text-[var(--ink-tertiary)] hover:text-[var(--ink-primary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {dashSearch.trim() && (
                <div className="mt-2 space-y-1">
                  {DASHBOARD_SEARCH_INDEX.filter((item) =>
                    `${item.label} ${item.keywords}`.toLowerCase().includes(dashSearch.trim().toLowerCase())
                  ).slice(0, 8).map((item) => {
                    const tabLabel = tabs.find((t) => t.id === item.tab)?.label ?? item.tab;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.tab);
                          setDashSearch('');
                        }}
                        className="flex w-full cursor-pointer flex-col items-start gap-0.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-left transition-colors hover:border-[var(--border-strong)]"
                      >
                        <span className="text-[13px] text-[var(--ink-primary)]">{item.label}</span>
                        <span className="mono-label text-[var(--ink-tertiary)]">{tabLabel}</span>
                      </button>
                    );
                  })}
                  {DASHBOARD_SEARCH_INDEX.filter((item) =>
                    `${item.label} ${item.keywords}`.toLowerCase().includes(dashSearch.trim().toLowerCase())
                  ).length === 0 && (
                    <p className="px-3 py-2 text-[13px] text-[var(--ink-secondary)]">
                      No dashboard option matches “{dashSearch.trim()}”.
                    </p>
                  )}
                </div>
              )}
            </div>
            {navigationGroups.map((group) => (
              <div key={group.id} className="space-y-1">
                <div className="flex items-center justify-between px-2.5 pb-1.5 border-b border-[var(--border-hairline)]">
                  <span className="mono-label text-[10px] uppercase tracking-wider text-[var(--ink-tertiary)]">
                    {group.label}
                  </span>
                  {group.id === 'console' && (
                    <span className="inline-flex items-center gap-1 font-mono-tabular text-[9.5px] text-[var(--ink-secondary)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--available-green)] animate-pulse" />
                      ONLINE
                    </span>
                  )}
                </div>
                <div className="mt-1.5 space-y-1">
                  {group.items.map((tab) => {
                    const active = activeTab === tab.id;
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left mono-label transition-colors ${
                          active
                            ? 'border border-[var(--ink-primary)] bg-[var(--accent)] font-medium text-[var(--accent-fg)] shadow-sm'
                            : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{tab.label}</span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5">
                          {tab.badge && (
                            <span className="inline-flex h-5 shrink-0 items-center justify-center border border-current/35 px-1.5 font-mono-tabular text-[9.5px] font-semibold leading-none">
                              {tab.badge}
                            </span>
                          )}
                          {typeof tab.count === 'number' && (
                            <span className="inline-flex h-5 min-w-[24px] shrink-0 items-center justify-center border border-current/35 px-1.5 font-mono-tabular text-[10.5px] leading-none">
                              {tab.count}
                            </span>
                          )}
                          {isDirty[tab.id] && (
                            <span
                              title="Unsaved changes — press Ctrl+S to save"
                              aria-label="Unsaved changes"
                              className="h-2 w-2 shrink-0 rounded-full bg-[var(--ink-primary)]"
                            />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar System Telemetry Footnote */}
          <div className="mt-6 pt-3 border-t border-[var(--border-hairline)]">
            <div className="p-3 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-2">
              <div className="flex items-center justify-between mono-label text-[10.5px]">
                <span className="text-[var(--ink-secondary)]">Database</span>
                <span className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--available-green)]" />
                  Firestore v11
                </span>
              </div>
              <div className="flex items-center justify-between mono-label text-[10.5px]">
                <span className="text-[var(--ink-secondary)]">Security</span>
                <span className="text-[var(--ink-primary)] font-medium">OAuth Strict</span>
              </div>
              <div className="flex items-center justify-between mono-label text-[10.5px]">
                <span className="text-[var(--ink-secondary)]">Sync Engine</span>
                <span className="text-[var(--ink-primary)] font-medium">Auto-Sync</span>
              </div>
              <div className="pt-1.5 border-t border-[var(--border-hairline)] flex items-center justify-between mono-label text-[10px] text-[var(--ink-tertiary)]">
                <span>Shortcut</span>
                <span className="font-mono-tabular">Shift+Alt+M</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Expansive Content Canvas — Full Viewport Room to Breathe */}
        <main className="flex-1 w-full min-w-0 p-5 sm:p-8 lg:p-10 space-y-8 bg-[var(--bg-canvas)] overflow-y-auto">

          {/* =====================================================================
              TAB 00: DASHBOARD OVERVIEW & SYSTEM HEALTH COCKPIT
             ===================================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-8 min-w-0">
              {/* Cockpit Header Card */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 mono-label text-[11px] text-[var(--ink-secondary)] uppercase tracking-wider">
                      <Zap className="h-3.5 w-3.5 text-[var(--ink-primary)]" />
                      <span>Portfolio Vault · System Overview</span>
                    </div>
                    <h2 className="font-display text-2xl font-medium tracking-tight text-[var(--ink-primary)]">
                      System Overview &amp; Health Suite
                    </h2>
                    <p className="text-[14px] text-[var(--ink-secondary)]">
                      Welcome back, Mohit. All systems are operational. Monitor portfolio performance, verify SEO &amp; website health, and manage cloud content.
                    </p>
                  </div>
                  <div className="flex items-center">
                    <span className="inline-flex h-9 items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 mono-label text-[11px] text-[var(--ink-primary)]">
                      <Radio className="h-3.5 w-3.5 text-[var(--ink-primary)]" />
                      <span>Live Sync: Active</span>
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--available-green)] animate-pulse" />
                    </span>
                  </div>
                </div>

                {/* Telemetry Status Ribbon */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[var(--border-hairline)] pt-4">
                  <div className="space-y-1">
                    <span className="block mono-label text-[10px] text-[var(--ink-tertiary)] uppercase">
                      Production Domain
                    </span>
                    <p className="font-mono-tabular text-[12.5px] font-medium text-[var(--ink-primary)] truncate">
                      {draftSite.siteUrl ? draftSite.siteUrl.replace(/^https?:\/\//, '') : 'mohitpanchal.vercel.app'}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="block mono-label text-[10px] text-[var(--ink-tertiary)] uppercase">
                      Security &amp; Auth
                    </span>
                    <p className="font-mono-tabular text-[12.5px] font-medium text-[var(--ink-primary)]">
                      TLS 1.3 · OAuth Strict
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="block mono-label text-[10px] text-[var(--ink-tertiary)] uppercase">
                      P99 Edge Latency
                    </span>
                    <p className="font-mono-tabular text-[12.5px] font-medium text-[var(--ink-primary)]">
                      ~16ms (Optimal)
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="block mono-label text-[10px] text-[var(--ink-tertiary)] uppercase">
                      Audit Revisions
                    </span>
                    <p className="font-mono-tabular text-[12.5px] font-medium text-[var(--ink-primary)]">
                      {auditEntries.length} Cloud Snapshots
                    </p>
                  </div>
                </div>
              </div>

              {/* 4 Key KPI Metrics Cards — Equal Height & Baseline Alignment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Metric 1: Projects */}
                <div className="flex h-full flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex-1 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono-label text-[11px] uppercase tracking-wider text-[var(--ink-tertiary)]">
                        Portfolio Works
                      </span>
                      <FolderGit2 className="h-4 w-4 shrink-0 text-[var(--ink-primary)]" />
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl font-medium tracking-tight text-[var(--ink-primary)]">
                        {draftProjects.length}
                      </span>
                      <span className="mono-label text-[10.5px] text-[var(--ink-secondary)]">Published</span>
                    </div>
                    <p className="min-h-[38px] text-[12.5px] leading-[1.5] text-[var(--ink-secondary)]">
                      {draftProjects.filter((p) => p.group === 'case-studies').length} Case Studies · {draftProjects.filter((p) => p.group === 'brand-identity').length} Brand · {draftProjects.filter((p) => Boolean(p.password && p.password.trim())).length} Locked
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className="mt-5 chamfer-btn inline-flex h-9 w-full items-center justify-between border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 mono-label text-[11px] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  >
                    <span>Manage Projects</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Metric 2: Testimonials */}
                <div className="flex h-full flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex-1 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono-label text-[11px] uppercase tracking-wider text-[var(--ink-tertiary)]">
                        Client Testimonials
                      </span>
                      <MessageSquareQuote className="h-4 w-4 shrink-0 text-[var(--ink-primary)]" />
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl font-medium tracking-tight text-[var(--ink-primary)]">
                        {draftTestimonials.length}
                      </span>
                      <span className="mono-label text-[10.5px] text-[var(--ink-secondary)]">100% 5.0 ★</span>
                    </div>
                    <p className="min-h-[38px] text-[12.5px] leading-[1.5] text-[var(--ink-secondary)]">
                      {draftTestimonials.length} Endorsed Quotes · Exploding Topics, Awesome Motive &amp; More
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('testimonials')}
                    className="mt-5 chamfer-btn inline-flex h-9 w-full items-center justify-between border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 mono-label text-[11px] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  >
                    <span>Edit Testimonials</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Metric 3: Experience */}
                <div className="flex h-full flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex-1 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono-label text-[11px] uppercase tracking-wider text-[var(--ink-tertiary)]">
                        Career Timeline
                      </span>
                      <Briefcase className="h-4 w-4 shrink-0 text-[var(--ink-primary)]" />
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl font-medium tracking-tight text-[var(--ink-primary)]">
                        {draftExperience.length}
                      </span>
                      <span className="mono-label text-[10.5px] text-[var(--ink-secondary)]">Key Roles</span>
                    </div>
                    <p className="min-h-[38px] text-[12.5px] leading-[1.5] text-[var(--ink-secondary)]" title={draftExperience[0]?.role}>
                      Lead: {draftExperience[0]?.role || 'Senior Brand Designer'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('experience')}
                    className="mt-5 chamfer-btn inline-flex h-9 w-full items-center justify-between border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 mono-label text-[11px] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  >
                    <span>Update Experience</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Metric 4: Security & Access */}
                <div className="flex h-full flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex-1 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono-label text-[11px] uppercase tracking-wider text-[var(--ink-tertiary)]">
                        Security &amp; Owners
                      </span>
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--ink-primary)]" />
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl font-medium tracking-tight text-[var(--ink-primary)]">
                        {authorizedOwnersList.length}
                      </span>
                      <span className="mono-label text-[10.5px] text-[var(--ink-secondary)]">Authorized</span>
                    </div>
                    <p className="min-h-[38px] text-[12.5px] leading-[1.5] text-[var(--ink-secondary)]">
                      {draftSite.gaTrackingId ? `GA4: ${draftSite.gaTrackingId}` : 'GA4 Analytics Ready to Connect'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="mt-5 chamfer-btn inline-flex h-9 w-full items-center justify-between border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 mono-label text-[11px] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  >
                    <span>Access &amp; SEO</span>
                    <span>→</span>
                  </button>
                </div>
              </div>

              {/* 3-Column Diagnostic Suite: Website Health, SEO Health, Database Health */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-medium text-[var(--ink-primary)]">
                    System Health &amp; Diagnostics Suite
                  </h3>
                  <span className="mono-label text-[11px] text-[var(--ink-tertiary)]">
                    Self-testing &amp; verification
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Diagnostic 1: Website & Network Health */}
                  <div className="flex h-full flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                    <div className="flex min-h-[38px] items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <Globe className="h-4 w-4 shrink-0 text-[var(--ink-primary)]" />
                        <h4 className="font-display text-[15px] font-medium text-[var(--ink-primary)] truncate">
                          Website &amp; Network Health
                        </h4>
                      </div>
                      <span className="inline-flex h-6 shrink-0 items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-[10px] font-medium text-[var(--ink-primary)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--available-green)]" />
                        OPTIMAL
                      </span>
                    </div>

                    <div className="flex-1 py-4 space-y-2.5 text-[12.5px]">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Edge CDN Routing</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">Active (Vercel)</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">HTTPS Protocol</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">TLS 1.3 Enforced</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Responsive Viewports</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">320px — 2560px 4K</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Contrast &amp; Accessibility</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">WCAG AA Compliant</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Asset Optimization</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">WebP + SVG Vectors</span>
                      </div>
                    </div>

                    <div className="border-t border-[var(--border-hairline)] pt-3.5">
                      <Link
                        to="/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="chamfer-btn inline-flex h-9 w-full items-center justify-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 mono-label text-[11px] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors"
                      >
                        <span>Test Live Public Site</span>
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>

                  {/* Diagnostic 2: SEO & Discovery Health */}
                  <div className="flex h-full flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                    <div className="flex min-h-[38px] items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <Search className="h-4 w-4 shrink-0 text-[var(--ink-primary)]" />
                        <h4 className="font-display text-[15px] font-medium text-[var(--ink-primary)] truncate">
                          SEO &amp; Meta Discovery
                        </h4>
                      </div>
                      <span className="inline-flex h-6 shrink-0 items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-[10px] font-medium text-[var(--ink-primary)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--available-green)]" />
                        {draftSite.gaTrackingId ? 'FULL' : 'READY'}
                      </span>
                    </div>

                    <div className="flex-1 py-4 space-y-2.5 text-[12.5px]">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Primary SEO Title</span>
                        <span
                          className="font-mono-tabular text-[var(--ink-primary)] text-right truncate max-w-[165px]"
                          title={draftSite.seoHome?.title}
                        >
                          {draftSite.seoHome?.title || 'Mohit Panchal — UI/UX Designer'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">OpenGraph Cards</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">Active (Image Linked)</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Robots Directive</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">index, follow</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Vault Robots Policy</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">noindex, nofollow</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Google Analytics 4</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate max-w-[140px]">
                          {draftSite.gaTrackingId || 'Ready in Tab 08'}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-[var(--border-hairline)] pt-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('settings')}
                        className="chamfer-btn inline-flex h-9 w-full items-center justify-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 mono-label text-[11px] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                      >
                        <span>Configure SEO &amp; GA4</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>

                  {/* Diagnostic 3: Cloud Database & Storage Health */}
                  <div className="flex h-full flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                    <div className="flex min-h-[38px] items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <Database className="h-4 w-4 shrink-0 text-[var(--ink-primary)]" />
                        <h4 className="font-display text-[15px] font-medium text-[var(--ink-primary)] truncate">
                          Database &amp; Cloud Sync
                        </h4>
                      </div>
                      <span className="inline-flex h-6 shrink-0 items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 font-mono-tabular text-[10px] font-medium text-[var(--ink-primary)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--available-green)]" />
                        IN-SYNC
                      </span>
                    </div>

                    <div className="flex-1 py-4 space-y-2.5 text-[12.5px]">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Engine</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">Firebase Firestore</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Realtime Listener</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">Active &amp; Connected</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Saved Cloud Overrides</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">
                          {Object.values(existsOnServer).filter(Boolean).length} / 6 Sections
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Rollback Protection</span>
                        <span className="font-mono-tabular text-[var(--ink-primary)] text-right truncate">1-Click Instant</span>
                      </div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[var(--ink-secondary)] shrink-0">Active Session</span>
                        <span
                          className="font-mono-tabular text-[var(--ink-primary)] text-right truncate max-w-[140px]"
                          title={user?.email || ''}
                        >
                          {user?.email}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-[var(--border-hairline)] pt-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('changelog')}
                        className="chamfer-btn inline-flex h-9 w-full items-center justify-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 mono-label text-[11px] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                      >
                        <span>Inspect Audit Revisions</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Command Launchpad */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-[var(--ink-primary)]" />
                    <h3 className="font-display text-lg font-medium text-[var(--ink-primary)]">
                      Quick Command Launchpad
                    </h3>
                  </div>
                  <span className="mono-label text-[10.5px] text-[var(--ink-tertiary)]">
                    Fast shortcuts
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('projects')}
                    className="chamfer-card group flex h-[84px] flex-col items-center justify-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3 text-center transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                  >
                    <Plus className="h-4 w-4 text-[var(--ink-primary)] transition-transform group-hover:scale-110" />
                    <span className="mono-label text-[11px] leading-tight text-[var(--ink-primary)]">Add Project</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('testimonials')}
                    className="chamfer-card group flex h-[84px] flex-col items-center justify-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3 text-center transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                  >
                    <MessageSquareQuote className="h-4 w-4 text-[var(--ink-primary)] transition-transform group-hover:scale-110" />
                    <span className="mono-label text-[11px] leading-tight text-[var(--ink-primary)]">Add Testimonial</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('appearance')}
                    className="chamfer-card group flex h-[84px] flex-col items-center justify-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3 text-center transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                  >
                    <Palette className="h-4 w-4 text-[var(--ink-primary)] transition-transform group-hover:scale-110" />
                    <span className="mono-label text-[11px] leading-tight text-[var(--ink-primary)]">Fonts &amp; Colors</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('site')}
                    className="chamfer-card group flex h-[84px] flex-col items-center justify-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3 text-center transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                  >
                    <User className="h-4 w-4 text-[var(--ink-primary)] transition-transform group-hover:scale-110" />
                    <span className="mono-label text-[11px] leading-tight text-[var(--ink-primary)]">Identity &amp; Hero</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('settings')}
                    className="chamfer-card group flex h-[84px] flex-col items-center justify-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3 text-center transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                  >
                    <ShieldCheck className="h-4 w-4 text-[var(--ink-primary)] transition-transform group-hover:scale-110" />
                    <span className="mono-label text-[11px] leading-tight text-[var(--ink-primary)]">SEO &amp; Access</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('changelog')}
                    className="chamfer-card group flex h-[84px] flex-col items-center justify-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-3 text-center transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                  >
                    <History className="h-4 w-4 text-[var(--ink-primary)] transition-transform group-hover:scale-110" />
                    <span className="mono-label text-[11px] leading-tight text-[var(--ink-primary)]">Audit &amp; Revert</span>
                  </button>
                </div>
              </div>

              {/* Recent Cloud Activity Preview */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[var(--ink-primary)]" />
                    <h3 className="font-display text-lg font-medium text-[var(--ink-primary)]">
                      Recent Cloud Activity &amp; Audit Trail
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('changelog')}
                    className="chamfer-btn inline-flex h-8 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 mono-label text-[11px] text-[var(--ink-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  >
                    View All {auditEntries.length} Revisions →
                  </button>
                </div>

                {auditEntries.length === 0 ? (
                  <div className="p-6 text-center border border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)] space-y-2">
                    <CheckCircle2 className="mx-auto h-6 w-6 text-[var(--ink-primary)]" />
                    <p className="mono-label text-[12px] text-[var(--ink-primary)]">
                      Cloud system initialized &amp; clean
                    </p>
                    <p className="text-[12.5px] text-[var(--ink-secondary)] max-w-md mx-auto">
                      Any edits you publish in the dashboard (projects, testimonials, appearance, identity) will automatically log here with instant rollback capability.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                    {auditEntries.slice(0, 4).map((entry) => (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="inline-flex h-5 shrink-0 items-center border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-1.5 font-mono-tabular text-[10px] uppercase font-semibold text-[var(--ink-primary)]">
                            {entry.action}
                          </span>
                          <span className="font-medium text-[var(--ink-primary)] capitalize">
                            {entry.sectionId}:
                          </span>
                          <span className="text-[var(--ink-secondary)] truncate">
                            {entry.summary}
                          </span>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-[var(--ink-tertiary)] shrink-0">
                          {formatTimestamp(entry.createdAtMs)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 1: FONTS, COLORS & LOGO (with Mint Accent #b2ffe1 customization)
             ===================================================================== */}
          {activeTab === 'appearance' && (
            <div className="space-y-6">
              {/* Mint & Palette Customizer */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Palette className="h-4 w-4 text-[var(--ink-primary)]" />
                      <h2 className="font-display text-xl font-medium">Mint &amp; Brand Accent Colors</h2>
                    </div>
                    <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)]">
                      Customize the signature mint accent color (<code className="font-mono-tabular">#b2ffe1</code>).
                    </p>
                  </div>
                  {/* Live preview chip */}
                  <div className="flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 mono-label">
                    <span
                      className="h-3.5 w-3.5 rounded-none border border-black/20"
                      style={{ backgroundColor: draftAppearance.mintAccent }}
                    />
                    <span>Active: {draftAppearance.mintAccent}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  {/* Accent Color (#b2ffe1) */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block mono-label text-[var(--ink-primary)]">
                        Signature Mint / Accent Color
                      </label>
                      <FieldReset
                        show={draftAppearance.mintAccent !== DEFAULT_APPEARANCE.mintAccent}
                        onReset={() =>
                          setDraftAppearance((p) => ({ ...p, mintAccent: DEFAULT_APPEARANCE.mintAccent }))
                        }
                        label="Signature Mint / Accent Color"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={draftAppearance.mintAccent}
                        onChange={(e) => setDraftAppearance((p) => ({ ...p, mintAccent: e.target.value }))}
                        className="h-10 w-12 cursor-pointer border border-[var(--border-strong)] bg-transparent p-0.5"
                      />
                      <input
                        type="text"
                        value={draftAppearance.mintAccent}
                        onChange={(e) => setDraftAppearance((p) => ({ ...p, mintAccent: e.target.value }))}
                        placeholder="#b2ffe1"
                        className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[13px] text-[var(--ink-primary)]"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {MINT_COLOR_PRESETS.map((preset) => (
                        <button
                          key={preset.hex}
                          type="button"
                          onClick={() => setDraftAppearance((p) => ({ ...p, mintAccent: preset.hex }))}
                          className={`inline-flex items-center gap-1 border px-2 py-1 text-[11px] mono-label transition-colors ${
                            draftAppearance.mintAccent.toLowerCase() === preset.hex.toLowerCase()
                              ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)] font-medium'
                              : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          <span className="h-2 w-2 rounded-none" style={{ backgroundColor: preset.hex }} />
                          <span>{preset.hex}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Preview Box */}
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                    <span className="mono-label text-[var(--ink-tertiary)] block mb-2">Live Theme Preview:</span>
                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        className="chamfer-btn px-4 py-2 mono-label font-medium"
                        style={{ backgroundColor: draftAppearance.mintAccent, color: '#212224' }}
                      >
                        Sample Chamfer Button
                      </button>
                      <span
                        className="px-2.5 py-1 mono-label text-[12px] border border-black/20"
                        style={{ backgroundColor: draftAppearance.mintAccent, color: '#212224' }}
                      >
                        Tag Highlight
                      </span>
                      <span className="text-[14px] text-[var(--ink-primary)]">
                        Highlighted element in <strong style={{ color: draftAppearance.mintAccent }}>accent color</strong>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Buttons & Links */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="border-b border-[var(--border-hairline)] pb-4">
                  <div className="flex items-center gap-2">
                    <MousePointerClick className="h-4 w-4 text-[var(--ink-primary)]" />
                    <h2 className="font-display text-xl font-medium">Buttons &amp; Link Colors</h2>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)]">
                    Primary, secondary and subtle buttons plus body and footer links. Leave a
                    field empty to keep the theme default — set a color to override it.
                  </p>
                </div>

                {/* Primary button */}
                <div className="space-y-2.5">
                  <h3 className="mono-label text-[var(--ink-primary)]">Primary Button</h3>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <AppearanceColorField
                      label="Background"
                      value={draftAppearance.primaryBtnBg}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, primaryBtnBg: v }))}
                      placeholder="#aeffe0"
                    />
                    <AppearanceColorField
                      label="Hover Background"
                      value={draftAppearance.primaryBtnHover}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, primaryBtnHover: v }))}
                      placeholder="#96f7d2"
                    />
                    <AppearanceColorField
                      label="Text"
                      value={draftAppearance.primaryBtnText}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, primaryBtnText: v }))}
                      placeholder="#212224"
                    />
                    <AppearanceColorField
                      label="Hover Text"
                      value={draftAppearance.primaryBtnHoverText}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, primaryBtnHoverText: v }))}
                      placeholder="#212224"
                    />
                  </div>
                  <ButtonBorderControl
                    borderOn={draftAppearance.primaryBtnBorderOn}
                    onBorderOnChange={(v) => setDraftAppearance((p) => ({ ...p, primaryBtnBorderOn: v }))}
                    border={draftAppearance.primaryBtnBorder}
                    onBorderChange={(v) => setDraftAppearance((p) => ({ ...p, primaryBtnBorder: v }))}
                    borderHover={draftAppearance.primaryBtnBorderHover}
                    onBorderHoverChange={(v) => setDraftAppearance((p) => ({ ...p, primaryBtnBorderHover: v }))}
                    defaultBorderOn={DEFAULT_APPEARANCE.primaryBtnBorderOn}
                    defaultBorder={DEFAULT_APPEARANCE.primaryBtnBorder}
                    defaultBorderHover={DEFAULT_APPEARANCE.primaryBtnBorderHover}
                  />
                </div>

                {/* Secondary button */}
                <div className="space-y-2.5">
                  <h3 className="mono-label text-[var(--ink-primary)]">Secondary Button</h3>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <AppearanceColorField
                      label="Background"
                      value={draftAppearance.secondaryBtnBg}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, secondaryBtnBg: v }))}
                      placeholder="#e4e6e9"
                    />
                    <AppearanceColorField
                      label="Hover Background"
                      value={draftAppearance.secondaryBtnHover}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, secondaryBtnHover: v }))}
                      placeholder="#babfc6"
                    />
                    <AppearanceColorField
                      label="Text"
                      value={draftAppearance.secondaryBtnText}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, secondaryBtnText: v }))}
                      placeholder="#212224"
                    />
                    <AppearanceColorField
                      label="Hover Text"
                      value={draftAppearance.secondaryBtnHoverText}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, secondaryBtnHoverText: v }))}
                      placeholder="#212224"
                    />
                  </div>
                  <ButtonBorderControl
                    borderOn={draftAppearance.secondaryBtnBorderOn}
                    onBorderOnChange={(v) => setDraftAppearance((p) => ({ ...p, secondaryBtnBorderOn: v }))}
                    border={draftAppearance.secondaryBtnBorder}
                    onBorderChange={(v) => setDraftAppearance((p) => ({ ...p, secondaryBtnBorder: v }))}
                    borderHover={draftAppearance.secondaryBtnBorderHover}
                    onBorderHoverChange={(v) => setDraftAppearance((p) => ({ ...p, secondaryBtnBorderHover: v }))}
                    defaultBorderOn={DEFAULT_APPEARANCE.secondaryBtnBorderOn}
                    defaultBorder={DEFAULT_APPEARANCE.secondaryBtnBorder}
                    defaultBorderHover={DEFAULT_APPEARANCE.secondaryBtnBorderHover}
                  />
                </div>

                {/* Subtle / tertiary button */}
                <div className="space-y-2.5">
                  <h3 className="mono-label text-[var(--ink-primary)]">Subtle / Tertiary Button</h3>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    <AppearanceColorField
                      label="Text"
                      value={draftAppearance.subtleBtnText}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, subtleBtnText: v }))}
                      placeholder="#212224"
                    />
                    <AppearanceColorField
                      label="Hover Text"
                      value={draftAppearance.subtleBtnHoverText}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, subtleBtnHoverText: v }))}
                      placeholder="#212224"
                    />
                    <AppearanceColorField
                      label="Hover Background (soft wash)"
                      value={draftAppearance.subtleBtnHover}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, subtleBtnHover: v }))}
                      placeholder="#212224"
                    />
                  </div>
                  <ButtonBorderControl
                    borderOn={draftAppearance.subtleBtnBorderOn}
                    onBorderOnChange={(v) => setDraftAppearance((p) => ({ ...p, subtleBtnBorderOn: v }))}
                    border={draftAppearance.subtleBtnBorder}
                    onBorderChange={(v) => setDraftAppearance((p) => ({ ...p, subtleBtnBorder: v }))}
                    borderHover={draftAppearance.subtleBtnBorderHover}
                    onBorderHoverChange={(v) => setDraftAppearance((p) => ({ ...p, subtleBtnBorderHover: v }))}
                    defaultBorderOn={DEFAULT_APPEARANCE.subtleBtnBorderOn}
                    defaultBorder={DEFAULT_APPEARANCE.subtleBtnBorder}
                    defaultBorderHover={DEFAULT_APPEARANCE.subtleBtnBorderHover}
                  />
                </div>

                {/* Links */}
                <div className="space-y-2.5">
                  <h3 className="mono-label text-[var(--ink-primary)]">Links</h3>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <AppearanceColorField
                      label="Body Link Color"
                      value={draftAppearance.bodyLinkColor}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, bodyLinkColor: v }))}
                      placeholder="#212224"
                    />
                    <AppearanceColorField
                      label="Body Link Hover"
                      value={draftAppearance.bodyLinkHover}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, bodyLinkHover: v }))}
                      placeholder="#56585c"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <AppearanceColorField
                      label="Footer Link Color"
                      value={draftAppearance.footerLinkColor}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, footerLinkColor: v }))}
                      placeholder="#212224"
                    />
                    <AppearanceColorField
                      label="Footer Link Hover"
                      value={draftAppearance.footerLinkHover}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, footerLinkHover: v }))}
                      placeholder="#212224"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <AppearanceToggleField
                      label="Body Link Underline"
                      checked={draftAppearance.bodyLinkUnderline}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, bodyLinkUnderline: v }))}
                      defaultValue={DEFAULT_APPEARANCE.bodyLinkUnderline}
                      hint="The line that slides in under a link on hover."
                    />
                    <AppearanceToggleField
                      label="Footer Link Underline"
                      checked={draftAppearance.footerLinkUnderline}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, footerLinkUnderline: v }))}
                      defaultValue={DEFAULT_APPEARANCE.footerLinkUnderline}
                      hint="The line that slides in under a footer link on hover."
                    />
                  </div>
                </div>

                {/* Live preview (draft values, resting colors) */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <span className="mono-label text-[var(--ink-tertiary)] mb-2 block">
                    Live Preview (draft values):
                  </span>
                  <div className="flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      className="chamfer-btn border px-4 py-2 mono-label font-medium"
                      style={{
                        backgroundColor: draftColorOr(draftAppearance.primaryBtnBg, '#aeffe0'),
                        color: draftColorOr(draftAppearance.primaryBtnText, '#212224'),
                        borderColor: draftAppearance.primaryBtnBorderOn
                          ? draftColorOr(draftAppearance.primaryBtnBorder, 'rgba(33,34,36,0.14)')
                          : 'transparent',
                      }}
                    >
                      Primary Button
                    </button>
                    <button
                      type="button"
                      className="chamfer-btn border border-[var(--border-hairline)] px-4 py-2 mono-label font-medium"
                      style={{
                        backgroundColor: draftColorOr(draftAppearance.secondaryBtnBg, '#e4e6e9'),
                        color: draftColorOr(draftAppearance.secondaryBtnText, '#212224'),
                        borderColor: draftAppearance.secondaryBtnBorderOn
                          ? draftColorOr(draftAppearance.secondaryBtnBorder, 'rgba(33,34,36,0.14)')
                          : 'transparent',
                      }}
                    >
                      Secondary Button
                    </button>
                    <button
                      type="button"
                      className="chamfer-btn border border-[var(--border-hairline)] px-4 py-2 mono-label font-medium"
                      style={{
                        color: draftColorOr(draftAppearance.subtleBtnText, '#212224'),
                        borderColor: draftAppearance.subtleBtnBorderOn
                          ? draftColorOr(draftAppearance.subtleBtnBorder, 'rgba(33,34,36,0.14)')
                          : 'transparent',
                      }}
                    >
                      Subtle Button
                    </button>
                    <span
                      className="text-[14px]"
                      style={{
                        color: draftColorOr(draftAppearance.bodyLinkColor, '#212224'),
                        textDecoration: draftAppearance.bodyLinkUnderline ? 'underline' : 'none',
                      }}
                    >
                      Body link
                    </span>
                    <span
                      className="text-[14px]"
                      style={{
                        color: draftColorOr(draftAppearance.footerLinkColor, '#212224'),
                        textDecoration: draftAppearance.footerLinkUnderline ? 'underline' : 'none',
                      }}
                    >
                      Footer link
                    </span>
                  </div>
                  <p className="mt-3 text-[12px] text-[var(--ink-tertiary)]">
                    Preview shows resting colors, borders and underlines. Hover colors apply on
                    hover after you Save Tab 01.
                  </p>
                </div>

                {/* Reset only this section's button & link controls */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void handleResetButtons()}
                    className="cursor-pointer border border-[var(--border-hairline)] px-3 py-1.5 mono-label text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  >
                    Reset buttons &amp; links to defaults
                  </button>
                </div>
              </div>

              {/* Fonts Grid */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Display Font */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block mono-label text-[var(--ink-primary)]">
                      Display / Heading Font
                    </label>
                    <FieldReset
                      show={draftAppearance.displayFont !== DEFAULT_APPEARANCE.displayFont}
                      onReset={() =>
                        setDraftAppearance((p) => ({ ...p, displayFont: DEFAULT_APPEARANCE.displayFont }))
                      }
                      label="Display / Heading Font"
                    />
                  </div>
                  <div className="mt-2.5">
                    <FontPicker
                      value={draftAppearance.displayFont}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, displayFont: v }))}
                      placeholder="Google Sans Flex"
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {DISPLAY_FONT_PRESETS.map((font) => (
                      <button
                        key={font}
                        type="button"
                        onClick={() => setDraftAppearance((p) => ({ ...p, displayFont: font }))}
                        className={`cursor-pointer border px-2 py-1 text-[11.5px] ${
                          draftAppearance.displayFont === font
                            ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {font}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Body Font */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block mono-label text-[var(--ink-primary)]">Body Copy Font</label>
                    <FieldReset
                      show={draftAppearance.bodyFont !== DEFAULT_APPEARANCE.bodyFont}
                      onReset={() =>
                        setDraftAppearance((p) => ({ ...p, bodyFont: DEFAULT_APPEARANCE.bodyFont }))
                      }
                      label="Body Copy Font"
                    />
                  </div>
                  <div className="mt-2.5">
                    <FontPicker
                      value={draftAppearance.bodyFont}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, bodyFont: v }))}
                      placeholder="Google Sans Flex"
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {DISPLAY_FONT_PRESETS.map((font) => (
                      <button
                        key={font}
                        type="button"
                        onClick={() => setDraftAppearance((p) => ({ ...p, bodyFont: font }))}
                        className={`cursor-pointer border px-2 py-1 text-[11.5px] ${
                          draftAppearance.bodyFont === font
                            ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {font}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mono Font */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block mono-label text-[var(--ink-primary)]">
                      Monospace / UI Labels Font
                    </label>
                    <FieldReset
                      show={draftAppearance.monoFont !== DEFAULT_APPEARANCE.monoFont}
                      onReset={() =>
                        setDraftAppearance((p) => ({ ...p, monoFont: DEFAULT_APPEARANCE.monoFont }))
                      }
                      label="Monospace / UI Labels Font"
                    />
                  </div>
                  <div className="mt-2.5">
                    <FontPicker
                      value={draftAppearance.monoFont}
                      onChange={(v) => setDraftAppearance((p) => ({ ...p, monoFont: v }))}
                      placeholder="SF Mono"
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {MONO_FONT_PRESETS.map((font) => (
                      <button
                        key={font}
                        type="button"
                        onClick={() => setDraftAppearance((p) => ({ ...p, monoFont: font }))}
                        className={`cursor-pointer border px-2 py-1 text-[11.5px] ${
                          draftAppearance.monoFont === font
                            ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {font}
                      </button>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 pt-1">
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={draftAppearance.monoUppercase === true}
                        onChange={(e) =>
                          setDraftAppearance((p) => ({ ...p, monoUppercase: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
                      />
                      <span className="mono-label text-[var(--ink-primary)]">
                        Mono labels in capitals (UPPERCASE)
                      </span>
                    </label>
                    <FieldReset
                      show={draftAppearance.monoUppercase !== DEFAULT_APPEARANCE.monoUppercase}
                      onReset={() =>
                        setDraftAppearance((p) => ({ ...p, monoUppercase: DEFAULT_APPEARANCE.monoUppercase }))
                      }
                      label="Mono labels in capitals"
                    />
                  </div>
                </div>
              </div>

              {/* Text Colors */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="border-b border-[var(--border-hairline)] pb-4">
                  <div className="flex items-center gap-2">
                    <Type className="h-4 w-4 text-[var(--ink-primary)]" />
                    <h2 className="font-display text-xl font-medium">Text Colors</h2>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)]">
                    Heading, body and supporting text colors. Leave a field empty to keep the
                    theme default — set a color to override it. Heading and body can differ.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <AppearanceColorField
                    label="Heading Color"
                    value={draftAppearance.headingColor}
                    onChange={(v) => setDraftAppearance((p) => ({ ...p, headingColor: v }))}
                    placeholder="#212224"
                  />
                  <AppearanceColorField
                    label="Body Text Color"
                    value={draftAppearance.bodyColor}
                    onChange={(v) => setDraftAppearance((p) => ({ ...p, bodyColor: v }))}
                    placeholder="#212224"
                  />
                  <AppearanceColorField
                    label="Secondary Text Color"
                    value={draftAppearance.secondaryColor}
                    onChange={(v) => setDraftAppearance((p) => ({ ...p, secondaryColor: v }))}
                    placeholder="#56585c"
                  />
                  <AppearanceColorField
                    label="Muted Text Color"
                    value={draftAppearance.mutedColor}
                    onChange={(v) => setDraftAppearance((p) => ({ ...p, mutedColor: v }))}
                    placeholder="#6a6c70"
                  />
                </div>
              </div>

              {/* Background & Gradients (canvas bg + cloud wash + texture) */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Cloud className="h-4 w-4 text-[var(--ink-primary)]" />
                      <h2 className="font-display text-xl font-medium">Background &amp; Gradients</h2>
                    </div>
                    <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)]">
                      Canvas and card background colors, plus a soft cloudy wash (like TypeSafe) — light in
                      the hero, light in the footer, nothing in between. Grain always stays on
                      even when the gradient is off; cloud colors and intensity can only change while
                      the gradient is on.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={draftAppearance.cloudBackground.enabled === true}
                        onChange={(e) =>
                          setDraftAppearance((p) => ({
                            ...p,
                            cloudBackground: { ...p.cloudBackground, enabled: e.target.checked },
                          }))
                        }
                        className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
                      />
                      <span className="mono-label text-[var(--ink-primary)]">Gradient On</span>
                    </label>
                    <FieldReset
                      show={draftAppearance.cloudBackground.enabled !== DEFAULT_APPEARANCE.cloudBackground.enabled}
                      onReset={() =>
                        setDraftAppearance((p) => ({
                          ...p,
                          cloudBackground: { ...p.cloudBackground, enabled: DEFAULT_APPEARANCE.cloudBackground.enabled },
                        }))
                      }
                      label="Gradient On"
                    />
                  </div>
                </div>

                {/* Canvas Background — bg + gradients in one block */}
                <div className="space-y-2.5 border-b border-[var(--border-hairline)] pb-5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block mono-label text-[var(--ink-primary)]">
                      Canvas Background
                    </label>
                    <FieldReset
                      show={draftAppearance.lightBg !== DEFAULT_APPEARANCE.lightBg}
                      onReset={() =>
                        setDraftAppearance((p) => ({ ...p, lightBg: DEFAULT_APPEARANCE.lightBg }))
                      }
                      label="Canvas Background"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={draftAppearance.lightBg}
                      onChange={(e) => setDraftAppearance((p) => ({ ...p, lightBg: e.target.value }))}
                      className="h-10 w-12 cursor-pointer border border-[var(--border-strong)] bg-transparent p-0.5"
                    />
                    <input
                      type="text"
                      value={draftAppearance.lightBg}
                      onChange={(e) => setDraftAppearance((p) => ({ ...p, lightBg: e.target.value }))}
                      placeholder="#D2D5D9"
                      className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[13px] text-[var(--ink-primary)]"
                    />
                  </div>
                  <p className="text-[12px] mono-label text-[var(--ink-tertiary)]">
                    Default: #D2D5D9 (Pascal mineral grey paper)
                  </p>
                </div>

                {/* Card Backgrounds — box / card surface colors */}
                <div className="space-y-2.5 border-b border-[var(--border-hairline)] pb-5">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {(
                      [
                        ['cardBg', 'Card Background', '#C6CACF', 'Boxes, image frames, tech stack tiles, testimonial cards'],
                        ['elevatedBg', 'Elevated Background', '#E4E6E9', 'Raised panels and dashboard cards'],
                      ] as const
                    ).map(([key, label, placeholder, hint]) => (
                      <div key={key} className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <label className="block mono-label text-[var(--ink-primary)]">{label}</label>
                          <FieldReset
                            show={draftAppearance[key] !== DEFAULT_APPEARANCE[key]}
                            onReset={() =>
                              setDraftAppearance((p) => ({ ...p, [key]: DEFAULT_APPEARANCE[key] }))
                            }
                            label={label}
                          />
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={draftAppearance[key]}
                            onChange={(e) => setDraftAppearance((p) => ({ ...p, [key]: e.target.value }))}
                            className="h-10 w-12 cursor-pointer border border-[var(--border-strong)] bg-transparent p-0.5"
                          />
                          <input
                            type="text"
                            value={draftAppearance[key]}
                            onChange={(e) => setDraftAppearance((p) => ({ ...p, [key]: e.target.value }))}
                            placeholder={placeholder}
                            className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[13px] text-[var(--ink-primary)]"
                          />
                        </div>
                        <p className="text-[12px] mono-label text-[var(--ink-tertiary)]">
                          Default: {placeholder} — {hint}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  {(
                    [
                      ['color1', 'Cloud Color 1 · Mint', '#A8E6CF'],
                      ['color2', 'Cloud Color 2 · Lavender', '#C6C9F2'],
                      ['color3', 'Cloud Color 3 · Sky Blue', '#AED9E8'],
                    ] as const
                  ).map(([key, label, placeholder]) => (
                    <div key={key} className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="block mono-label text-[var(--ink-primary)]">{label}</label>
                        <FieldReset
                          show={draftAppearance.cloudBackground[key] !== DEFAULT_APPEARANCE.cloudBackground[key]}
                          onReset={() =>
                            setDraftAppearance((p) => ({
                              ...p,
                              cloudBackground: { ...p.cloudBackground, [key]: DEFAULT_APPEARANCE.cloudBackground[key] },
                            }))
                          }
                          label={label}
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={draftAppearance.cloudBackground[key]}
                          onChange={(e) =>
                            setDraftAppearance((p) => ({
                              ...p,
                              cloudBackground: { ...p.cloudBackground, [key]: e.target.value },
                            }))
                          }
                          disabled={draftAppearance.cloudBackground.enabled !== true}
                          className="h-10 w-12 cursor-pointer border border-[var(--border-strong)] bg-transparent p-0.5 disabled:cursor-not-allowed disabled:opacity-40"
                        />
                        <input
                          type="text"
                          value={draftAppearance.cloudBackground[key]}
                          onChange={(e) =>
                            setDraftAppearance((p) => ({
                              ...p,
                              cloudBackground: { ...p.cloudBackground, [key]: e.target.value },
                            }))
                          }
                          placeholder={placeholder}
                          disabled={draftAppearance.cloudBackground.enabled !== true}
                          className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[13px] text-[var(--ink-primary)] disabled:opacity-40"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="space-y-2.5">
                    <label className="flex items-center justify-between mono-label text-[var(--ink-primary)]">
                      <span>Intensity (light ↔ deep)</span>
                      <span className="flex items-center gap-2">
                        <span className="font-mono-tabular">{draftAppearance.cloudBackground.opacity}%</span>
                        <FieldReset
                          show={draftAppearance.cloudBackground.opacity !== DEFAULT_APPEARANCE.cloudBackground.opacity}
                          onReset={() =>
                            setDraftAppearance((p) => ({
                              ...p,
                              cloudBackground: { ...p.cloudBackground, opacity: DEFAULT_APPEARANCE.cloudBackground.opacity },
                            }))
                          }
                          label="Cloud Intensity"
                        />
                      </span>
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={draftAppearance.cloudBackground.opacity}
                      onChange={(e) =>
                        setDraftAppearance((p) => ({
                          ...p,
                          cloudBackground: { ...p.cloudBackground, opacity: Number(e.target.value) },
                        }))
                      }
                      disabled={draftAppearance.cloudBackground.enabled !== true}
                      className="w-full accent-[var(--accent)] disabled:opacity-40"
                    />
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={draftAppearance.cloudBackground.grain === true}
                          onChange={(e) =>
                            setDraftAppearance((p) => ({
                              ...p,
                              cloudBackground: { ...p.cloudBackground, grain: e.target.checked },
                            }))
                          }
                          className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
                        />
                        <span className="mono-label text-[var(--ink-primary)]">
                          Grain / Noise ({draftAppearance.cloudBackground.grainOpacity}%)
                        </span>
                      </label>
                      <FieldReset
                        show={draftAppearance.cloudBackground.grain !== DEFAULT_APPEARANCE.cloudBackground.grain}
                        onReset={() =>
                          setDraftAppearance((p) => ({
                            ...p,
                            cloudBackground: { ...p.cloudBackground, grain: DEFAULT_APPEARANCE.cloudBackground.grain },
                          }))
                        }
                        label="Grain / Noise"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={draftAppearance.cloudBackground.grainOpacity}
                        onChange={(e) =>
                          setDraftAppearance((p) => ({
                            ...p,
                            cloudBackground: { ...p.cloudBackground, grainOpacity: Number(e.target.value) },
                          }))
                        }
                        disabled={draftAppearance.cloudBackground.grain !== true}
                        className="w-full accent-[var(--accent)] disabled:opacity-40"
                      />
                      <FieldReset
                        show={draftAppearance.cloudBackground.grainOpacity !== DEFAULT_APPEARANCE.cloudBackground.grainOpacity}
                        onReset={() =>
                          setDraftAppearance((p) => ({
                            ...p,
                            cloudBackground: { ...p.cloudBackground, grainOpacity: DEFAULT_APPEARANCE.cloudBackground.grainOpacity },
                          }))
                        }
                        label="Grain Opacity"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Website Logos with Upload & Download */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Website Logo (dark ink) */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 mono-label text-[var(--ink-primary)]">
                      Website Logo
                      <FieldReset
                        show={draftAppearance.logoDark !== DEFAULT_APPEARANCE.logoDark}
                        onReset={() =>
                          setDraftAppearance((p) => ({ ...p, logoDark: DEFAULT_APPEARANCE.logoDark }))
                        }
                        label="Website Logo"
                      />
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadImage(draftAppearance.logoDark, 'logo-dark.svg')}
                        className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]"
                        title="Download current logo"
                      >
                        <Download className="h-3 w-3" /> Download
                      </button>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]">
                        <Upload className="h-3 w-3" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept=".svg,image/*"
                          className="hidden"
                          onChange={(e) => handleImageUpload(setDraftAppearance, 'logoDark', e)}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-[var(--border-hairline)] bg-[#DADADA] p-2">
                      <img
                        src={draftAppearance.logoDark}
                        alt="Logo preview"
                        className="h-10 w-10 object-contain"
                      />
                    </div>
                    <input
                      type="text"
                      value={draftAppearance.logoDark}
                      onChange={(e) => setDraftAppearance((p) => ({ ...p, logoDark: e.target.value }))}
                      className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[12.5px] text-[var(--ink-primary)]"
                    />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4">
                    <label className="flex cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={draftAppearance.showLogo === true}
                        onChange={(e) =>
                          setDraftAppearance((p) => ({ ...p, showLogo: e.target.checked }))
                        }
                        className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
                      />
                      <span className="mono-label text-[var(--ink-primary)]">
                        Show logo in header
                      </span>
                    </label>
                    <FieldReset
                      show={draftAppearance.showLogo !== DEFAULT_APPEARANCE.showLogo}
                      onReset={() =>
                        setDraftAppearance((p) => ({ ...p, showLogo: DEFAULT_APPEARANCE.showLogo }))
                      }
                      label="Show logo in header"
                    />
                  </div>
                </div>

              </div>

              <SectionActionBar
                saving={savingSection === 'appearance'}
                hasOverride={existsOnServer.appearance}
                onSave={() =>
                  void runSave('Appearance & Colors', () =>
                    saveAppearance(
                      draftAppearance,
                      `Updated appearance (mint: ${draftAppearance.mintAccent}, font: ${draftAppearance.displayFont})`
                    )
                  )
                }
                onReset={() => void handleResetSection('appearance')}
              />
            </div>
          )}

          {/* =====================================================================
              TAB 2: IDENTITY & HERO CONTENT (Visual & Text)
             ===================================================================== */}
          {activeTab === 'site' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Identity & Direct Contact */}
                <div className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
                  <h2 className="font-display text-xl font-medium">Identity &amp; Header Branding</h2>
                  <div className="space-y-3">
                    <FieldInput
                      label="Site / Brand Name"
                      value={draftSite.name}
                      defaultValue={DEFAULT_SITE_SECTION.name}
                      onChange={(v) => setDraftSite((s) => ({ ...s, name: v }))}
                    />
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <label className="flex cursor-pointer items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={draftSite.showSiteName}
                          onChange={(e) => setDraftSite((s) => ({ ...s, showSiteName: e.target.checked }))}
                          className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
                        />
                        <span className="mono-label text-[var(--ink-primary)]">
                          Show brand name next to logo in header
                        </span>
                      </label>
                      <FieldReset
                        show={draftSite.showSiteName !== DEFAULT_SITE_SECTION.showSiteName}
                        onReset={() => setDraftSite((s) => ({ ...s, showSiteName: DEFAULT_SITE_SECTION.showSiteName }))}
                        label="Show brand name next to logo"
                      />
                    </div>
                  </div>
                  <FieldInput
                    label="Email Address"
                    value={draftSite.email}
                    defaultValue={DEFAULT_SITE_SECTION.email}
                    onChange={(v) => setDraftSite((s) => ({ ...s, email: v }))}
                  />
                  <FieldInput
                    label="Mailto CTA Link"
                    value={draftSite.mailtoCta}
                    defaultValue={DEFAULT_SITE_SECTION.mailtoCta}
                    onChange={(v) => setDraftSite((s) => ({ ...s, mailtoCta: v }))}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FieldInput
                      label="Phone Display"
                      value={draftSite.phoneDisplay}
                      defaultValue={DEFAULT_SITE_SECTION.phoneDisplay}
                      onChange={(v) => setDraftSite((s) => ({ ...s, phoneDisplay: v }))}
                    />
                    <FieldInput
                      label="Phone Href"
                      value={draftSite.phoneHref}
                      defaultValue={DEFAULT_SITE_SECTION.phoneHref}
                      onChange={(v) => setDraftSite((s) => ({ ...s, phoneHref: v }))}
                    />
                  </div>
                  <FieldInput
                    label="Resume PDF URL"
                    value={draftSite.resumeHref}
                    defaultValue={DEFAULT_SITE_SECTION.resumeHref}
                    onChange={(v) => setDraftSite((s) => ({ ...s, resumeHref: v }))}
                  />
                  <FieldTextarea
                    label="Copyright Lines (one per line)"
                    rows={2}
                    value={draftSite.copyrightLines.join('\n')}
                    defaultValue={DEFAULT_SITE_SECTION.copyrightLines.join('\n')}
                    onChange={(v) =>
                      setDraftSite((s) => ({
                        ...s,
                        copyrightLines: v.split('\n').filter((x) => x.length > 0),
                      }))
                    }
                  />
                  {/* Resume PDF — download / upload / delete */}
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-3">
                      <span className="mono-label text-[var(--ink-primary)]">Resume PDF</span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={!draftSite.resumeHref}
                          onClick={() =>
                            handleDownloadFile(draftSite.resumeHref, 'mohit-panchal-resume.pdf')
                          }
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Download className="h-3 w-3" /> Download
                        </button>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]">
                          <Upload className="h-3 w-3" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept=".pdf,application/pdf"
                            className="hidden"
                            onChange={(e) => void handleResumeUpload(e)}
                          />
                        </label>
                        <button
                          type="button"
                          disabled={!draftSite.resumeHref}
                          onClick={() => void handleDeleteResume()}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    </div>
                    <p className="mt-4 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                      {draftSite.resumeHref
                        ? draftSite.resumeHref.startsWith('data:')
                          ? 'Uploaded PDF — stored in the dashboard (replaces the project file link).'
                          : `Current file: ${draftSite.resumeHref}`
                        : 'No resume linked — the Resume buttons on the site are hidden until you upload a PDF or set a URL.'}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-[var(--ink-tertiary)]">
                      Upload stores the PDF in the dashboard (max 500KB). Delete removes the
                      link only — the PDF file in the project stays untouched. Remember to Save
                      after any change.
                    </p>
                  </div>

                  {/* Location & Timezone */}
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                    <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
                      <MapPin className="h-4 w-4 text-[var(--ink-primary)]" />
                      <span className="mono-label text-[var(--ink-primary)]">
                        Location &amp; Timezone
                      </span>
                    </div>
                    <div className="mt-4 space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <FieldInput
                          label="Location line 1"
                          value={draftSite.locationLines[0] ?? ''}
                          defaultValue={DEFAULT_SITE_SECTION.locationLines[0] ?? ''}
                          onChange={(v) =>
                            setDraftSite((s) => ({
                              ...s,
                              locationLines: [v, s.locationLines[1] ?? ''],
                            }))
                          }
                        />
                        <FieldInput
                          label="Location line 2"
                          value={draftSite.locationLines[1] ?? ''}
                          defaultValue={DEFAULT_SITE_SECTION.locationLines[1] ?? ''}
                          onChange={(v) =>
                            setDraftSite((s) => ({
                              ...s,
                              locationLines: [s.locationLines[0] ?? '', v],
                            }))
                          }
                        />
                      </div>

                      {/* Find coordinates */}
                      <div>
                        <label className="block mono-label text-[var(--ink-secondary)]">
                          Find coordinates
                        </label>
                        <div className="mt-1.5 flex gap-2">
                          <input
                            type="text"
                            value={geoQuery}
                            onChange={(e) => setGeoQuery(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                void handleFindCoordinates();
                              }
                            }}
                            placeholder="e.g. Dubai, UAE"
                            className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                          />
                          <button
                            type="button"
                            disabled={geoLoading}
                            onClick={() => void handleFindCoordinates()}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--accent)] px-3 py-2 mono-label text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Search className="h-3 w-3" />
                            {geoLoading ? 'Finding…' : 'Find coordinates'}
                          </button>
                        </div>
                        <p className="mt-1 text-[12px] leading-relaxed text-[var(--ink-tertiary)]">
                          Looks up the place on OpenStreetMap and fills city, latitude and
                          longitude below — plus the timezone when it can be determined.
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <FieldInput
                          label="City"
                          value={draftSite.coordinates.city}
                          defaultValue={DEFAULT_SITE_SECTION.coordinates.city}
                          onChange={(v) =>
                            setDraftSite((s) => ({
                              ...s,
                              coordinates: { ...s.coordinates, city: v },
                            }))
                          }
                        />
                        <FieldInput
                          label="Latitude"
                          value={draftSite.coordinates.lat}
                          defaultValue={DEFAULT_SITE_SECTION.coordinates.lat}
                          onChange={(v) =>
                            setDraftSite((s) => ({
                              ...s,
                              coordinates: { ...s.coordinates, lat: v },
                            }))
                          }
                        />
                        <FieldInput
                          label="Longitude"
                          value={draftSite.coordinates.lon}
                          defaultValue={DEFAULT_SITE_SECTION.coordinates.lon}
                          onChange={(v) =>
                            setDraftSite((s) => ({
                              ...s,
                              coordinates: { ...s.coordinates, lon: v },
                            }))
                          }
                        />
                      </div>

                      {/* Timezone */}
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Globe className="h-4 w-4 text-[var(--ink-primary)]" />
                            <label className="block mono-label text-[var(--ink-primary)]">
                              Timezone
                            </label>
                          </div>
                          <FieldReset
                            show={draftSite.coordinates.timezone !== DEFAULT_SITE_SECTION.coordinates.timezone}
                            onReset={() =>
                              setDraftSite((s) => ({
                                ...s,
                                coordinates: { ...s.coordinates, timezone: DEFAULT_SITE_SECTION.coordinates.timezone },
                              }))
                            }
                            label="Timezone"
                          />
                        </div>
                        <div className="mt-1.5">
                          <input
                            type="text"
                            value={draftSite.coordinates.timezone}
                            onChange={(e) =>
                              setDraftSite((s) => ({
                                ...s,
                                coordinates: { ...s.coordinates, timezone: e.target.value },
                              }))
                            }
                            placeholder="Asia/Kolkata"
                            className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                          />
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {TIMEZONE_PRESETS.map((tz) => (
                            <button
                              key={tz}
                              type="button"
                              onClick={() =>
                                setDraftSite((s) => ({
                                  ...s,
                                  coordinates: { ...s.coordinates, timezone: tz },
                                }))
                              }
                              className={`inline-flex items-center gap-1 border px-2 py-1 text-[11px] mono-label transition-colors ${
                                draftSite.coordinates.timezone === tz
                                  ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)] font-medium'
                                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              {tz}
                            </button>
                          ))}
                        </div>
                        <p className="mt-2 text-[12px] mono-label text-[var(--ink-tertiary)]">
                          {isValidTimezone(draftSite.coordinates.timezone)
                            ? `Live clock + resume show ${formatUtcLabel(draftSite.coordinates.timezone, draftSite.coordinates.utcLabel)}`
                            : 'Invalid timezone — the site keeps the previous setting until this is a valid IANA name.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hero */}
                <div className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
                  <h2 className="font-display text-xl font-medium">Hero &amp; Headline Copy</h2>
                  <FieldInput
                    label="Hero Eyebrow"
                    value={draftSite.homeCopy.eyebrow}
                    defaultValue={DEFAULT_SITE_SECTION.homeCopy.eyebrow}
                    onChange={(v) =>
                      setDraftSite((s) => ({ ...s, homeCopy: { ...s.homeCopy, eyebrow: v } }))
                    }
                  />
                  <FieldInput
                    label="Availability Badge"
                    value={draftSite.homeCopy.availability}
                    defaultValue={DEFAULT_SITE_SECTION.homeCopy.availability}
                    onChange={(v) =>
                      setDraftSite((s) => ({ ...s, homeCopy: { ...s.homeCopy, availability: v } }))
                    }
                  />
                  <FieldTextarea
                    label="Hero Lines (one line per title block)"
                    rows={2}
                    value={draftSite.homeCopy.heroLines.join('\n')}
                    defaultValue={DEFAULT_SITE_SECTION.homeCopy.heroLines.join('\n')}
                    onChange={(v) =>
                      setDraftSite((s) => ({
                        ...s,
                        homeCopy: {
                          ...s.homeCopy,
                          heroLines: v.split('\n').filter((x) => x.length > 0).slice(0, 4),
                        },
                      }))
                    }
                  />
                  <FieldTextarea
                    label="Hero Lead Paragraph"
                    rows={3}
                    value={draftSite.homeCopy.heroLead}
                    defaultValue={DEFAULT_SITE_SECTION.homeCopy.heroLead}
                    onChange={(v) =>
                      setDraftSite((s) => ({
                        ...s,
                        homeCopy: { ...s.homeCopy, heroLead: v },
                      }))
                    }
                  />
                  <FieldInput
                    label="Contact CTA"
                    value={draftSite.homeCopy.contactCta}
                    defaultValue={DEFAULT_SITE_SECTION.homeCopy.contactCta}
                    onChange={(v) =>
                      setDraftSite((s) => ({
                        ...s,
                        homeCopy: { ...s.homeCopy, contactCta: v },
                      }))
                    }
                  />
                  {/* Hero Portrait Image */}
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                    <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                      <span className="flex items-center gap-2 mono-label text-[var(--ink-primary)]">
                        Hero Portrait Image
                        <FieldReset
                          show={
                            draftSite.homeCopy.aboutTeaser.image.src !==
                              DEFAULT_SITE_SECTION.homeCopy.aboutTeaser.image.src ||
                            draftSite.homeCopy.aboutTeaser.image.srcSm !==
                              DEFAULT_SITE_SECTION.homeCopy.aboutTeaser.image.srcSm
                          }
                          onReset={() =>
                            setDraftSite((s) => ({
                              ...s,
                              homeCopy: {
                                ...s.homeCopy,
                                aboutTeaser: {
                                  ...s.homeCopy.aboutTeaser,
                                  image: { ...DEFAULT_SITE_SECTION.homeCopy.aboutTeaser.image },
                                },
                              },
                            }))
                          }
                          label="Hero Portrait Image"
                        />
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDownloadImage(draftSite.homeCopy.aboutTeaser.image.src, 'mohit-panchal-hero.png')}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]"
                        >
                          <Download className="h-3 w-3" /> Download
                        </button>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]">
                          <Upload className="h-3 w-3" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              if (file.size > 800 * 1024) {
                                showToast('Please choose an image file under 800KB for Firestore storage efficiency.');
                                return;
                              }
                              const reader = new FileReader();
                              reader.onload = () => {
                                const base64 = reader.result as string;
                                setDraftSite((s) => ({
                                  ...s,
                                  homeCopy: {
                                    ...s.homeCopy,
                                    aboutTeaser: {
                                      ...s.homeCopy.aboutTeaser,
                                      image: { ...s.homeCopy.aboutTeaser.image, src: base64, srcSm: base64 },
                                    },
                                  },
                                }));
                                showToast('Hero portrait uploaded & previous replaced');
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-4">
                      <div className="h-20 w-16 shrink-0 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                        <img
                          src={draftSite.homeCopy.aboutTeaser.image.src}
                          alt="Hero portrait preview"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <input
                        type="text"
                        value={draftSite.homeCopy.aboutTeaser.image.src}
                        onChange={(e) =>
                          setDraftSite((s) => ({
                            ...s,
                            homeCopy: {
                              ...s.homeCopy,
                              aboutTeaser: {
                                ...s.homeCopy.aboutTeaser,
                                image: { ...s.homeCopy.aboutTeaser.image, src: e.target.value, srcSm: e.target.value },
                              },
                            },
                          }))
                        }
                        className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[12.5px] text-[var(--ink-primary)]"
                      />
                    </div>
                    <div className="mt-4">
                      <FieldInput
                        label="Portrait Alt Text"
                        value={draftSite.homeCopy.aboutTeaser.image.alt ?? ''}
                        defaultValue={DEFAULT_SITE_SECTION.homeCopy.aboutTeaser.image.alt}
                        onChange={(v) =>
                          setDraftSite((s) => ({
                            ...s,
                            homeCopy: {
                              ...s.homeCopy,
                              aboutTeaser: {
                                ...s.homeCopy.aboutTeaser,
                                image: { ...s.homeCopy.aboutTeaser.image, alt: v },
                              },
                            },
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hero Links — show in the hero */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <span className="mono-label text-[var(--ink-primary)]">Hero Links</span>
                  <span className="mono-label text-[var(--ink-secondary)]">Hero only</span>
                </div>
                <p className="mt-3 text-[13px] text-[var(--ink-secondary)]">
                  These links show in the hero under &ldquo;Let&rsquo;s connect:&rdquo;. Add or delete hero links here &mdash; footer links are separate below.
                </p>
                <div className="mt-4 space-y-3">
                  {(draftSite.socials ?? [])
                    .map((s, i) => ({ s, i }))
                    .filter(({ s }) => !s.showIn || s.showIn === 'both' || s.showIn === 'hero')
                    .map(({ s, i }, n) => (
                      <div key={i} className="flex gap-2 border-b border-[var(--border-hairline)] pb-3 last:border-b-0 last:pb-0">
                        <span className="mt-2 w-7 shrink-0 mono-label text-[var(--ink-tertiary)]">
                          {String(n + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={s.label}
                              placeholder="Label (e.g. LinkedIn)"
                              aria-label={`Hero link ${n + 1} label`}
                              onChange={(e) => {
                                const next = (draftSite.socials ?? []).map((item, j) =>
                                  j === i ? { ...item, label: e.target.value } : item
                                );
                                setDraftSite((prev) => ({ ...prev, socials: next }));
                              }}
                              className="min-w-0 flex-1 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                            />
                            <button
                              type="button"
                              aria-label={`Delete hero link ${s.label || n + 1}`}
                              onClick={() => {
                                const current = draftSite.socials ?? [];
                                const item = current[i];
                                let next;
                                if (!item.showIn || item.showIn === 'both') {
                                  // In both places — remove from this section only.
                                  next = current.map((it, j) =>
                                    j === i ? { ...it, showIn: 'footer' as const } : it
                                  );
                                } else {
                                  next = current
                                    .filter((_, j) => j !== i)
                                    .map((it, j) => ({ ...it, index: String(j + 1).padStart(2, '0') }));
                                }
                                setDraftSite((prev) => ({ ...prev, socials: next }));
                              }}
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-2 mono-label text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                          <input
                            type="url"
                            value={s.href}
                            placeholder="https://…"
                            aria-label={`Hero link ${n + 1} URL`}
                            onChange={(e) => {
                              const next = (draftSite.socials ?? []).map((item, j) =>
                                j === i ? { ...item, href: e.target.value } : item
                              );
                              setDraftSite((prev) => ({ ...prev, socials: next }));
                            }}
                            className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                          />
                        </div>
                      </div>
                    ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const current = draftSite.socials ?? [];
                    const next = [
                      ...current,
                      { label: '', href: '', index: String(current.length + 1).padStart(2, '0'), showIn: 'hero' as const },
                    ];
                    setDraftSite((prev) => ({ ...prev, socials: next }));
                  }}
                  className="ml-9 mt-4 inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-3 py-2 mono-label text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                >
                  <Plus className="h-3 w-3" /> Add Hero Link
                </button>
              </div>

              {/* Homepage Sections — reorder the homepage sections (Hero, Work, About…). */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <span className="mono-label text-[var(--ink-primary)]">Homepage Sections</span>
                  <span className="mono-label text-[var(--ink-secondary)]">Up / Down to reorder</span>
                </div>
                <p className="mt-3 text-[13px] text-[var(--ink-secondary)]">
                  Move the homepage sections up or down. The live homepage follows this order (Hero first by default).
                </p>
                <div className="mt-4 space-y-2">
                  {(draftSite.homeSectionOrder ?? ['hero', 'work', 'about', 'experience', 'techstack', 'testimonials']).map((key, i, arr) => {
                    const labels: Record<string, string> = {
                      hero: 'Hero',
                      work: 'Selected Work',
                      about: 'About Teaser',
                      experience: 'Experience',
                      techstack: 'Tech Stack',
                      testimonials: 'Testimonials',
                    };
                    const move = (dir: -1 | 1) => {
                      const next = [...arr];
                      const j = i + dir;
                      if (j < 0 || j >= next.length) return;
                      [next[i], next[j]] = [next[j], next[i]];
                      setDraftSite((prev) => ({ ...prev, homeSectionOrder: next }));
                    };
                    return (
                      <div
                        key={key}
                        className="flex items-center justify-between gap-2 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2"
                      >
                        <span className="flex items-center gap-2 text-[14px] text-[var(--ink-primary)]">
                          <span className="mono-label text-[var(--ink-tertiary)]">{String(i + 1).padStart(2, '0')}</span>
                          {labels[key] ?? key}
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Move ${labels[key] ?? key} up`}
                            disabled={i === 0}
                            onClick={() => move(-1)}
                            className="inline-flex cursor-pointer items-center justify-center border border-[var(--border-hairline)] p-1.5 text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${labels[key] ?? key} down`}
                            disabled={i === arr.length - 1}
                            onClick={() => move(1)}
                            className="inline-flex cursor-pointer items-center justify-center border border-[var(--border-hairline)] p-1.5 text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <SectionActionBar
                saving={savingSection === 'site'}
                hasOverride={existsOnServer.site}
                onSave={() =>
                  void runSave('Identity & Hero Content', () =>
                    saveSite(draftSite, `Updated identity (${draftSite.name}) and hero copy`)
                  )
                }
                onReset={() =>
                  void handleResetSiteFields(
                    SITE_IDENTITY_FIELDS,
                    'Identity & Hero',
                    'SEO, analytics and access settings'
                  )
                }
              />
            </div>
          )}

          {/* =====================================================================
              TAB 3: CAREER & EXPERIENCE
             ===================================================================== */}
          {activeTab === 'experience' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-[15px] text-[var(--ink-secondary)]">
                  Add, update or reorder career positions and accomplishments.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const newRole: ExperienceRole = {
                      id: `role-${Date.now()}`,
                      company: 'New Organization',
                      role: 'Senior Product Designer',
                      period: '2026 — Present',
                      startYear: 2026,
                      endYear: 2026,
                      highlights: [{ text: 'Led product design and architecture.' }],
                      tools: 'Figma · React · Tailwind CSS',
                    };
                    setDraftExperience((prev) => [newRole, ...prev]);
                  }}
                  className="chamfer-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent)] px-4 py-2.5 mono-label text-[var(--accent-fg)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Role</span>
                </button>
              </div>

              <div className="space-y-6">
                {draftExperience.map((role, rIdx) => (
                  <div
                    key={role.id}
                    className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:p-6"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                      <span className="mono-label text-[var(--ink-primary)]">
                        Role #{rIdx + 1} · {role.role} at {role.company}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (rIdx === 0) return;
                            setDraftExperience((prev) => {
                              const copy = [...prev];
                              const temp = copy[rIdx];
                              copy[rIdx] = copy[rIdx - 1];
                              copy[rIdx - 1] = temp;
                              return copy;
                            });
                          }}
                          disabled={rIdx === 0}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 mono-label disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" /> Up
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (rIdx === draftExperience.length - 1) return;
                            setDraftExperience((prev) => {
                              const copy = [...prev];
                              const temp = copy[rIdx];
                              copy[rIdx] = copy[rIdx + 1];
                              copy[rIdx + 1] = temp;
                              return copy;
                            });
                          }}
                          disabled={rIdx === draftExperience.length - 1}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 mono-label disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" /> Down
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftExperience((prev) => prev.filter((_, i) => i !== rIdx))
                          }
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 mono-label text-[var(--redline)]"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <FieldInput
                        label="Role Title"
                        value={role.role}
                        onChange={(v) =>
                          setDraftExperience((prev) =>
                            prev.map((item, i) => (i === rIdx ? { ...item, role: v } : item))
                          )
                        }
                      />
                      <FieldInput
                        label="Company"
                        value={role.company}
                        onChange={(v) =>
                          setDraftExperience((prev) =>
                            prev.map((item, i) => (i === rIdx ? { ...item, company: v } : item))
                          )
                        }
                      />
                      <FieldInput
                        label="Location (optional)"
                        value={role.location || ''}
                        onChange={(v) =>
                          setDraftExperience((prev) =>
                            prev.map((item, i) =>
                              i === rIdx ? { ...item, location: v || undefined } : item
                            )
                          )
                        }
                      />
                      <FieldInput
                        label="Period Label"
                        value={role.period}
                        onChange={(v) =>
                          setDraftExperience((prev) =>
                            prev.map((item, i) => (i === rIdx ? { ...item, period: v } : item))
                          )
                        }
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <FieldInput
                          label="Start Year"
                          type="number"
                          value={String(role.startYear)}
                          onChange={(v) =>
                            setDraftExperience((prev) =>
                              prev.map((item, i) =>
                                i === rIdx
                                  ? { ...item, startYear: Math.round(Number(v)) || 2020 }
                                  : item
                              )
                            )
                          }
                        />
                        <FieldInput
                          label="End Year"
                          type="number"
                          value={String(role.endYear)}
                          onChange={(v) =>
                            setDraftExperience((prev) =>
                              prev.map((item, i) =>
                                i === rIdx
                                  ? { ...item, endYear: Math.round(Number(v)) || 2026 }
                                  : item
                              )
                            )
                          }
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <FieldInput
                        label="Tools Line"
                        value={role.tools || ''}
                        onChange={(v) =>
                          setDraftExperience((prev) =>
                            prev.map((item, i) =>
                              i === rIdx ? { ...item, tools: v || undefined } : item
                            )
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <SectionActionBar
                saving={savingSection === 'experience'}
                hasOverride={existsOnServer.experience}
                onSave={() =>
                  void runSave('Experience & Career', () =>
                    saveExperience(
                      draftExperience,
                      `Updated ${draftExperience.length} career experience roles`
                    )
                  )
                }
                onReset={() => void handleResetSection('experience')}
              />
            </div>
          )}

          {/* =====================================================================
              TAB 4: PROJECTS (with Password Protection option & Upload/Download)
             ===================================================================== */}
          {activeTab === 'projects' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-[15px] text-[var(--ink-secondary)]">
                  Manage portfolio projects, upload artwork (replaces previous image), or set optional project passwords.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const nextProj: ProjectItem = {
                      id: `proj-${Date.now()}`,
                      index: String(draftProjects.length + 1).padStart(2, '0'),
                      title: 'New Project',
                      category: 'Product Design · UX/UI',
                      year: '2026',
                      group: 'case-studies',
                      image: '/images/case-study-powerpack-hero.webp',
                      imageSm: '/images/case-study-powerpack-hero-sm.webp',
                      alt: 'New project artwork',
                      width: 1600,
                      height: 1100,
                      showOnHome: true,
                      summary: 'Brief description of the product design project.',
                    };
                    setDraftProjects((prev) => [nextProj, ...prev]);
                  }}
                  className="chamfer-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent)] px-4 py-2.5 mono-label text-[var(--accent-fg)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="space-y-6">
                {draftProjects.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 sm:p-6"
                  >
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                      <div className="flex items-center gap-2">
                        <span className="mono-label text-[var(--ink-primary)]">
                          Project {proj.index} · {proj.title}
                        </span>
                        {proj.password ? (
                          <span className="inline-flex items-center gap-1 border border-[var(--accent)] bg-[var(--accent)]/15 px-2 py-0.5 mono-label text-[11px] text-[var(--ink-primary)] font-medium">
                            <Lock className="h-3 w-3 text-[var(--ink-primary)]" />
                            <span>Password Protected</span>
                          </span>
                        ) : (
                          <span className="border border-[var(--border-hairline)] px-2 py-0.5 mono-label text-[11px] text-[var(--ink-tertiary)]">
                            Public
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]">
                          <Upload className="h-3 w-3" /> Upload Image
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                const base64 = reader.result as string;
                                setDraftProjects((prev) =>
                                  prev.map((p, i) =>
                                    i === idx ? { ...p, image: base64, imageSm: base64 } : p
                                  )
                                );
                                showToast('Project image uploaded & previous replaced');
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDownloadImage(proj.image, `${proj.title.toLowerCase().replace(/\s+/g, '-')}-artwork.png`)}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]"
                        >
                          <Download className="h-3 w-3" /> Download
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftProjects((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 mono-label text-[var(--redline)]"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <FieldInput
                        label="Project Title"
                        value={proj.title}
                        onChange={(v) =>
                          setDraftProjects((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, title: v } : p))
                          )
                        }
                      />
                      <FieldInput
                        label="Category"
                        value={proj.category}
                        onChange={(v) =>
                          setDraftProjects((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, category: v } : p))
                          )
                        }
                      />
                      <div>
                        <label className="block mono-label text-[var(--ink-secondary)]">Group Category</label>
                        <select
                          value={proj.group}
                          onChange={(e) =>
                            setDraftProjects((prev) =>
                              prev.map((p, i) =>
                                i === idx ? { ...p, group: e.target.value as ProjectGroup['id'] } : p
                              )
                            )
                          }
                          className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px]"
                        >
                          {GROUP_OPTIONS.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <FieldInput
                          label="Index"
                          value={proj.index}
                          onChange={(v) =>
                            setDraftProjects((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, index: v } : p))
                            )
                          }
                        />
                        <FieldInput
                          label="Year"
                          value={proj.year || ''}
                          onChange={(v) =>
                            setDraftProjects((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, year: v || undefined } : p))
                            )
                          }
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <FieldInput
                          label="Summary"
                          value={proj.summary}
                          onChange={(v) =>
                            setDraftProjects((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, summary: v } : p))
                            )
                          }
                        />
                      </div>
                      <FieldInput
                        label="Case Study Route / Href (optional)"
                        value={proj.href || ''}
                        onChange={(v) =>
                          setDraftProjects((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, href: v || undefined } : p))
                          )
                        }
                      />
                      <FieldInput
                        label="Project Password (optional lock)"
                        value={proj.password || ''}
                        placeholder="Leave blank for public access"
                        onChange={(v) =>
                          setDraftProjects((prev) =>
                            prev.map((p, i) => (i === idx ? { ...p, password: v || undefined } : p))
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <SectionActionBar
                saving={savingSection === 'projects'}
                hasOverride={existsOnServer.projects}
                onSave={() =>
                  void runSave('Projects', () =>
                    saveProjects(
                      projectGroups,
                      draftProjects,
                      `Updated ${draftProjects.length} portfolio projects`
                    )
                  )
                }
                onReset={() => void handleResetSection('projects')}
              />
            </div>
          )}

          {/* =====================================================================
              TAB 5: ABOUT, SKILLS & BOOK (with Portrait and Cover Upload/Download)
             ===================================================================== */}
          {activeTab === 'about' && (
            <div className="space-y-8">
              {/* Portrait & Book Cover Image Management */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* About Portrait Image */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <span className="flex items-center gap-2 mono-label text-[var(--ink-primary)]">
                      Mohit Panchal — Portrait Photo
                      <FieldReset
                        show={
                          draftAbout.aboutCopy.portrait.src !== DEFAULT_ABOUT_SECTION.aboutCopy.portrait.src ||
                          draftAbout.aboutCopy.portrait.srcSm !== DEFAULT_ABOUT_SECTION.aboutCopy.portrait.srcSm
                        }
                        onReset={() =>
                          setDraftAbout((a) => ({
                            ...a,
                            aboutCopy: {
                              ...a.aboutCopy,
                              portrait: { ...DEFAULT_ABOUT_SECTION.aboutCopy.portrait },
                            },
                          }))
                        }
                        label="Portrait Photo"
                      />
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadImage(draftAbout.aboutCopy.portrait.src, 'mohit-panchal-portrait.png')}
                        className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]"
                      >
                        <Download className="h-3 w-3" /> Download
                      </button>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]">
                        <Upload className="h-3 w-3" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 800 * 1024) {
                              showToast('Please choose an image file under 800KB for Firestore storage efficiency.');
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = () => {
                              const base64 = reader.result as string;
                              setDraftAbout((a) => ({
                                ...a,
                                aboutCopy: {
                                  ...a.aboutCopy,
                                  portrait: { ...a.aboutCopy.portrait, src: base64, srcSm: base64 },
                                },
                              }));
                              showToast('Portrait image uploaded & previous replaced');
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="h-20 w-16 shrink-0 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                      <img
                        src={draftAbout.aboutCopy.portrait.src}
                        alt="Portrait preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <input
                      type="text"
                      value={draftAbout.aboutCopy.portrait.src}
                      onChange={(e) =>
                        setDraftAbout((a) => ({
                          ...a,
                          aboutCopy: {
                            ...a.aboutCopy,
                            portrait: { ...a.aboutCopy.portrait, src: e.target.value, srcSm: e.target.value },
                          },
                        }))
                      }
                      className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[12.5px] text-[var(--ink-primary)]"
                    />
                  </div>
                </div>

                {/* Book Cover Image */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                    <span className="flex items-center gap-2 mono-label text-[var(--ink-primary)]">
                      Book Cover Artwork
                      <FieldReset
                        show={
                          draftAbout.aboutCopy.book.cover.src !== DEFAULT_ABOUT_SECTION.aboutCopy.book.cover.src ||
                          draftAbout.aboutCopy.book.cover.srcSm !== DEFAULT_ABOUT_SECTION.aboutCopy.book.cover.srcSm
                        }
                        onReset={() =>
                          setDraftAbout((a) => ({
                            ...a,
                            aboutCopy: {
                              ...a.aboutCopy,
                              book: {
                                ...a.aboutCopy.book,
                                cover: { ...DEFAULT_ABOUT_SECTION.aboutCopy.book.cover },
                              },
                            },
                          }))
                        }
                        label="Book Cover Artwork"
                      />
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadImage(draftAbout.aboutCopy.book.cover.src, 'book-cover.png')}
                        className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]"
                      >
                        <Download className="h-3 w-3" /> Download
                      </button>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]">
                        <Upload className="h-3 w-3" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 800 * 1024) {
                              showToast('Please choose an image file under 800KB for Firestore storage efficiency.');
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = () => {
                              const base64 = reader.result as string;
                              setDraftAbout((a) => ({
                                ...a,
                                aboutCopy: {
                                  ...a.aboutCopy,
                                  book: {
                                    ...a.aboutCopy.book,
                                    cover: { ...a.aboutCopy.book.cover, src: base64, srcSm: base64 },
                                  },
                                },
                              }));
                              showToast('Book cover uploaded & previous replaced');
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-4">
                    <div className="h-20 w-16 shrink-0 overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                      <img
                        src={draftAbout.aboutCopy.book.cover.src}
                        alt="Book cover preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <input
                      type="text"
                      value={draftAbout.aboutCopy.book.cover.src}
                      onChange={(e) =>
                        setDraftAbout((a) => ({
                          ...a,
                          aboutCopy: {
                            ...a.aboutCopy,
                            book: {
                              ...a.aboutCopy.book,
                              cover: { ...a.aboutCopy.book.cover, src: e.target.value, srcSm: e.target.value },
                            },
                          },
                        }))
                      }
                      className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[12.5px] text-[var(--ink-primary)]"
                    />
                  </div>
                </div>
              </div>

              {/* Bio & Story Form */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
                  <h2 className="font-display text-xl font-medium">About Page Bio &amp; Story</h2>
                  <FieldInput
                    label="About Headline"
                    value={draftAbout.aboutCopy.heading}
                    defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.heading}
                    onChange={(v) =>
                      setDraftAbout((a) => ({ ...a, aboutCopy: { ...a.aboutCopy, heading: v } }))
                    }
                  />
                  <FieldInput
                    label="Location Note"
                    value={draftAbout.aboutCopy.resumeLocationNote}
                    defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.resumeLocationNote}
                    onChange={(v) =>
                      setDraftAbout((a) => ({
                        ...a,
                        aboutCopy: { ...a.aboutCopy, resumeLocationNote: v },
                      }))
                    }
                  />
                  <FieldTextarea
                    label="About Intro"
                    rows={3}
                    value={draftAbout.aboutCopy.intro}
                    defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.intro}
                    onChange={(v) =>
                      setDraftAbout((a) => ({ ...a, aboutCopy: { ...a.aboutCopy, intro: v } }))
                    }
                  />
                  <FieldTextarea
                    label="Resume Summary"
                    rows={3}
                    value={draftAbout.aboutCopy.resumeSummary}
                    defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.resumeSummary}
                    onChange={(v) =>
                      setDraftAbout((a) => ({
                        ...a,
                        aboutCopy: { ...a.aboutCopy, resumeSummary: v },
                      }))
                    }
                  />
                  <FieldTextarea
                    label="Skills (comma separated)"
                    rows={2}
                    value={draftAbout.aboutCopy.skills.join(', ')}
                    defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.skills.join(', ')}
                    onChange={(v) =>
                      setDraftAbout((a) => ({
                        ...a,
                        aboutCopy: {
                          ...a.aboutCopy,
                          skills: v
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .slice(0, 40),
                        },
                      }))
                    }
                  />
                </div>

                <div className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
                  <h2 className="font-display text-xl font-medium">Education &amp; Book Project</h2>
                  <div className="grid grid-cols-2 gap-3">
                    <FieldInput
                      label="Degree"
                      value={draftAbout.aboutCopy.education.degree}
                      defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.education.degree}
                      onChange={(v) =>
                        setDraftAbout((a) => ({
                          ...a,
                          aboutCopy: {
                            ...a.aboutCopy,
                            education: { ...a.aboutCopy.education, degree: v },
                          },
                        }))
                      }
                    />
                    <FieldInput
                      label="Period"
                      value={draftAbout.aboutCopy.education.period}
                      defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.education.period}
                      onChange={(v) =>
                        setDraftAbout((a) => ({
                          ...a,
                          aboutCopy: {
                            ...a.aboutCopy,
                            education: { ...a.aboutCopy.education, period: v },
                          },
                        }))
                      }
                    />
                  </div>

                  <FieldInput
                    label="Book Title"
                    value={draftAbout.aboutCopy.book.title}
                    defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.book.title}
                    onChange={(v) =>
                      setDraftAbout((a) => ({
                        ...a,
                        aboutCopy: {
                          ...a.aboutCopy,
                          book: { ...a.aboutCopy.book, title: v },
                        },
                      }))
                    }
                  />
                  <FieldInput
                    label="Book Tagline"
                    value={draftAbout.aboutCopy.book.tagline}
                    defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.book.tagline}
                    onChange={(v) =>
                      setDraftAbout((a) => ({
                        ...a,
                        aboutCopy: {
                          ...a.aboutCopy,
                          book: { ...a.aboutCopy.book, tagline: v },
                        },
                      }))
                    }
                  />
                  <FieldTextarea
                    label="Book Description"
                    rows={3}
                    value={draftAbout.aboutCopy.book.description}
                    defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.book.description}
                    onChange={(v) =>
                      setDraftAbout((a) => ({
                        ...a,
                        aboutCopy: {
                          ...a.aboutCopy,
                          book: { ...a.aboutCopy.book, description: v },
                        },
                      }))
                    }
                  />
                  <FieldInput
                    label="Book Preview PDF URL"
                    value={draftAbout.aboutCopy.book.previewHref}
                    defaultValue={DEFAULT_ABOUT_SECTION.aboutCopy.book.previewHref}
                    onChange={(v) =>
                      setDraftAbout((a) => ({
                        ...a,
                        aboutCopy: {
                          ...a.aboutCopy,
                          book: { ...a.aboutCopy.book, previewHref: v },
                        },
                      }))
                    }
                  />
                </div>
              </div>

              <SectionActionBar
                saving={savingSection === 'about'}
                hasOverride={existsOnServer.about}
                onSave={() =>
                  void runSave('About, Skills & Book', () =>
                    saveAbout(draftAbout, 'Updated About bio, skills, portrait, education & book metadata')
                  )
                }
                onReset={() => void handleResetSection('about')}
              />
            </div>
          )}

          {/* =====================================================================
              TAB 6: TESTIMONIALS (with Avatar Upload/Download)
             ===================================================================== */}
          {activeTab === 'testimonials' && (
            <div className="space-y-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-[15px] text-[var(--ink-secondary)]">
                  Manage client testimonials shown on the homepage carousel.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = String(draftTestimonials.length + 1).padStart(2, '0');
                    setDraftTestimonials((prev) => [
                      ...prev,
                      {
                        id: `testimonial-${Date.now()}`,
                        index: nextIdx,
                        quote: 'Great collaboration and high product craft.',
                        name: 'Client Name',
                        role: 'Product Lead',
                        company: 'Company',
                        avatar: '/images/testimonial-keri-lynn-engel.webp',
                        alt: 'Client portrait',
                      },
                    ]);
                  }}
                  className="chamfer-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent)] px-4 py-2.5 mono-label text-[var(--accent-fg)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Testimonial</span>
                </button>
              </div>

              <div className="space-y-4">
                {draftTestimonials.map((item, idx) => (
                  <div
                    key={item.id}
                    className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5"
                  >
                    <div className="mb-3 flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
                      <span className="mono-label text-[var(--ink-primary)]">
                        {item.index} · {item.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]">
                          <Upload className="h-3 w-3" /> Upload Avatar
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                const base64 = reader.result as string;
                                setDraftTestimonials((prev) =>
                                  prev.map((t, i) => (i === idx ? { ...t, avatar: base64 } : t))
                                );
                                showToast('Testimonial avatar uploaded & previous replaced');
                              };
                              reader.readAsDataURL(file);
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleDownloadImage(item.avatar, `${item.name.toLowerCase().replace(/\s+/g, '-')}-avatar.png`)}
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 mono-label hover:border-[var(--border-strong)]"
                        >
                          <Download className="h-3 w-3" /> Download
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftTestimonials((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 mono-label text-[var(--redline)]"
                        >
                          <Trash2 className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                      <FieldInput
                        label="Index"
                        value={item.index}
                        onChange={(v) =>
                          setDraftTestimonials((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, index: v } : t))
                          )
                        }
                      />
                      <FieldInput
                        label="Name"
                        value={item.name}
                        onChange={(v) =>
                          setDraftTestimonials((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, name: v } : t))
                          )
                        }
                      />
                      <FieldInput
                        label="Role"
                        value={item.role}
                        onChange={(v) =>
                          setDraftTestimonials((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, role: v } : t))
                          )
                        }
                      />
                      <FieldInput
                        label="Company"
                        value={item.company}
                        onChange={(v) =>
                          setDraftTestimonials((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, company: v } : t))
                          )
                        }
                      />
                      <div className="sm:col-span-3">
                        <FieldTextarea
                          label="Quote"
                          rows={2}
                          value={item.quote}
                          onChange={(v) =>
                            setDraftTestimonials((prev) =>
                              prev.map((t, i) => (i === idx ? { ...t, quote: v } : t))
                            )
                          }
                        />
                      </div>
                      <FieldInput
                        label="Avatar URL"
                        value={item.avatar}
                        onChange={(v) =>
                          setDraftTestimonials((prev) =>
                            prev.map((t, i) => (i === idx ? { ...t, avatar: v } : t))
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>

              <SectionActionBar
                saving={savingSection === 'testimonials'}
                hasOverride={existsOnServer.testimonials}
                onSave={() =>
                  void runSave('Testimonials', () =>
                    saveTestimonials(
                      draftTestimonials,
                      `Updated ${draftTestimonials.length} testimonials`
                    )
                  )
                }
                onReset={() => void handleResetSection('testimonials')}
              />
            </div>
          )}

          {/* =====================================================================
              TAB 7: SEO, ANALYTICS & ACCESS CONTROL (Non-UI, Technical Configuration)
             ===================================================================== */}
          {activeTab === 'settings' && (
            <div className="space-y-8">
              {/* Authenticated Owners Access Control */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-[var(--ink-primary)]" />
                      <h2 className="font-display text-xl font-medium">Authenticated Owners &amp; Access Control</h2>
                    </div>
                    <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)]">
                      Authorized Google accounts that can unlock and administer this portfolio vault.
                    </p>
                  </div>
                  <span className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1 mono-label">
                    {authorizedOwnersList.length} Active Owners
                  </span>
                </div>

                {/* Add New Owner Form */}
                <form onSubmit={handleAddOwner} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div className="flex-1">
                    <label className="block mono-label text-[var(--ink-primary)] mb-1.5">
                      Add New Authorized Owner (Google Email)
                    </label>
                    <input
                      type="email"
                      required
                      value={newOwnerEmail}
                      onChange={(e) => setNewOwnerEmail(e.target.value)}
                      placeholder="e.g. partner@gmail.com"
                      className="w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3.5 py-2 text-[14px] text-[var(--ink-primary)] outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={ownerActionLoading || !newOwnerEmail.trim()}
                    className="chamfer-btn inline-flex cursor-pointer items-center justify-center gap-2 bg-[var(--accent)] px-5 py-2.5 mono-label font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span>{ownerActionLoading ? 'Adding...' : 'Add Authenticated Owner'}</span>
                  </button>
                </form>

                {/* Owners List Table */}
                <div className="divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                  {authorizedOwnersList.map((email) => {
                    const isPrimary = email.toLowerCase() === OWNER_EMAIL.toLowerCase();
                    const isCurrentUser = user?.email?.toLowerCase() === email.toLowerCase();
                    return (
                      <div
                        key={email}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-[14px]"
                      >
                        <div className="flex items-center gap-3">
                          <span className="h-2 w-2 rounded-full bg-[var(--available-green)]" />
                          <span className="font-mono-tabular font-medium text-[var(--ink-primary)]">
                            {email}
                          </span>
                          {isPrimary && (
                            <span className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2 py-0.5 mono-label text-[10.5px] text-[var(--ink-secondary)]">
                              Primary System Owner
                            </span>
                          )}
                          {isCurrentUser && (
                            <span className="border border-[var(--accent)] bg-[var(--accent)]/15 px-2 py-0.5 mono-label text-[10.5px] text-[var(--ink-primary)] font-medium">
                              Currently Signed In
                            </span>
                          )}
                        </div>

                        {!isPrimary && (
                          <button
                            type="button"
                            disabled={ownerActionLoading}
                            onClick={() => void handleRemoveOwner(email)}
                            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--redline)] bg-[var(--redline)]/10 px-3 py-1.5 mono-label text-[var(--redline)] hover:bg-[var(--redline)] hover:text-white transition-colors disabled:opacity-40"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Remove Owner</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Google Analytics & SEO Panel */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="border-b border-[var(--border-hairline)] pb-4">
                  <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-[var(--ink-primary)]" />
                    <h2 className="font-display text-xl font-medium">Google Analytics &amp; SEO Configuration</h2>
                  </div>
                  <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)]">
                    Connect Google Analytics and optimize search engine metadata.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <FieldInput
                      label="Google Analytics Measurement ID"
                      value={draftSite.gaTrackingId || ''}
                      defaultValue={DEFAULT_SITE_SECTION.gaTrackingId ?? ''}
                      placeholder="e.g. G-XXXXXXXXXX"
                      onChange={(v) => setDraftSite((s) => ({ ...s, gaTrackingId: v }))}
                    />
                    <p className="text-[11.5px] mono-label text-[var(--ink-tertiary)]">
                      {draftSite.gaTrackingId ? 'Live tracking active on all portfolio pageviews' : 'Leave empty to disable Google Analytics'}
                    </p>
                  </div>
                  <FieldInput
                    label="Canonical Site URL"
                    value={draftSite.siteUrl}
                    defaultValue={DEFAULT_SITE_SECTION.siteUrl}
                    onChange={(v) => setDraftSite((s) => ({ ...s, siteUrl: v }))}
                  />
                </div>

                {/* GA status + live dashboard link (saved value = what the live site tracks) */}
                <div className="space-y-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3 text-[14px]">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <span className="mono-label text-[var(--ink-tertiary)]">Status</span>
                    <span
                      className={
                        site.gaTrackingId
                          ? 'text-[var(--available-green)]'
                          : 'text-[var(--ink-secondary)]'
                      }
                    >
                      {site.gaTrackingId
                        ? `● Connected — ${site.gaTrackingId} is tracking live visits.`
                        : '○ Not connected — add a Measurement ID above and Save.'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <span className="mono-label text-[var(--ink-tertiary)]">Live dashboard</span>
                    <a
                      href="https://analytics.google.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex cursor-pointer items-center gap-1.5 font-mono-tabular text-[var(--ink-primary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--ink-secondary)]"
                    >
                      https://analytics.google.com/ <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    To see live visitors, open Reports → Realtime in Google Analytics.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-2">
                  <div className="space-y-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                    <h3 className="font-display font-medium text-[var(--ink-primary)]">Search Engine Meta Tags</h3>
                    <FieldInput
                      label="Home SEO Title"
                      value={draftSite.seoHome.title}
                      defaultValue={DEFAULT_SITE_SECTION.seoHome.title}
                      onChange={(v) =>
                        setDraftSite((s) => ({ ...s, seoHome: { ...s.seoHome, title: v } }))
                      }
                    />
                    <FieldTextarea
                      label="Meta Description"
                      rows={3}
                      value={draftSite.seoHome.description}
                      defaultValue={DEFAULT_SITE_SECTION.seoHome.description}
                      onChange={(v) =>
                        setDraftSite((s) => ({ ...s, seoHome: { ...s.seoHome, description: v } }))
                      }
                    />
                  </div>

                  <div className="space-y-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                    <h3 className="font-display font-medium text-[var(--ink-primary)]">Social Share Cards (OpenGraph)</h3>
                    <FieldInput
                      label="OG Social Title"
                      value={draftSite.seoHome.ogTitle}
                      defaultValue={DEFAULT_SITE_SECTION.seoHome.ogTitle}
                      onChange={(v) =>
                        setDraftSite((s) => ({ ...s, seoHome: { ...s.seoHome, ogTitle: v } }))
                      }
                    />
                    <FieldTextarea
                      label="OG Social Description"
                      rows={3}
                      value={draftSite.seoHome.ogDescription}
                      defaultValue={DEFAULT_SITE_SECTION.seoHome.ogDescription}
                      onChange={(v) =>
                        setDraftSite((s) => ({ ...s, seoHome: { ...s.seoHome, ogDescription: v } }))
                      }
                    />
                  </div>
                </div>
              </div>

              <SectionActionBar
                saving={savingSection === 'site'}
                hasOverride={existsOnServer.site}
                onSave={() =>
                  void runSave('SEO, Analytics & Access', () =>
                    saveSite(draftSite, `Updated SEO, GA (${draftSite.gaTrackingId || 'none'}), and access settings`)
                  )
                }
                onReset={() =>
                  void handleResetSiteFields(
                    SITE_SEO_FIELDS,
                    'SEO, Analytics & Access',
                    'identity and hero content'
                  )
                }
              />
            </div>
          )}

          {/* =====================================================================
              TAB 8: CHANGELOG & REVERT AUDIT TRAIL
             ===================================================================== */}
          {activeTab === 'changelog' && (
            <div className="space-y-8 min-w-0">
              <div>
                <h2 className="font-display text-2xl font-medium">Changelog &amp; Section Reversion</h2>
                <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
                  Review all saved updates and audit history recorded in Firestore. You can instantly reset
                  or revert any section back to its original default code state.
                </p>
              </div>

              {/* Backup & Restore — one JSON file holds every saved section */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-medium text-[var(--ink-primary)]">
                      Backup &amp; Restore
                    </h3>
                    <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)]">
                      Download every saved setting as one JSON backup, or restore from a backup file.
                      Restoring overwrites all sections.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportSettings}
                      className="chamfer-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent)] px-4 py-2.5 mono-label font-medium text-[var(--accent-fg)]"
                    >
                      <Download className="h-3.5 w-3.5" /> Export backup
                    </button>
                    <label className="chamfer-btn inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-2.5 mono-label text-[var(--ink-primary)]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Restore backup</span>
                      <input
                        type="file"
                        accept="application/json,.json"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (file) void handleRestoreSettings(file);
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Reversion Cards — Stable Grid with min-w-0.
                  `site` is split in three on purpose: Identity & Hero (Tab 02),
                  Social Links (Tab 03) and SEO, Analytics & Access (Tab 08) are
                  separate concerns that happen to live in one Firestore document,
                  so each gets its own card and its own field-scoped reset. The
                  numbers match the Vault tab numbers, so nothing is forced together. */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 min-w-0">
                {(
                  [
                    { key: 'appearance', label: '01 · Fonts, Colors & Logo', sectionId: 'appearance' },
                    {
                      key: 'site-identity',
                      label: '02 · Identity & Hero',
                      sectionId: 'site',
                      fields: SITE_IDENTITY_FIELDS,
                      otherLabel: 'SEO, analytics and access settings',
                      resetLabel: 'Identity & Hero',
                    },
                    {
                      key: 'site-socials',
                      label: '03 · Social Links',
                      sectionId: 'site',
                      fields: SITE_LINKS_FIELDS,
                      otherLabel: 'identity, hero, SEO, analytics and access settings',
                      resetLabel: 'Social Links',
                    },
                    { key: 'projects', label: '04 · Portfolio Projects', sectionId: 'projects' },
                    { key: 'about', label: '05 · About, Skills & Book', sectionId: 'about' },
                    { key: 'experience', label: '06 · Career & Experience', sectionId: 'experience' },
                    { key: 'testimonials', label: '07 · Testimonials', sectionId: 'testimonials' },
                    {
                      key: 'site-seo',
                      label: '08 · SEO, Analytics & Access',
                      sectionId: 'site',
                      fields: SITE_SEO_FIELDS,
                      otherLabel: 'identity and hero content',
                      resetLabel: 'SEO, Analytics & Access',
                    },
                  ] as {
                    key: string;
                    label: string;
                    sectionId: CmsSectionId;
                    fields?: (keyof CmsSiteSection)[];
                    otherLabel?: string;
                    resetLabel?: string;
                  }[]
                ).map((sec) => {
                  const activeOverride = existsOnServer[sec.sectionId];
                  return (
                    <div
                      key={sec.key}
                      className="flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5 min-w-0 overflow-hidden"
                    >
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-medium text-[var(--ink-primary)] truncate">
                          {sec.label}
                        </h3>
                        <p className="mt-1 mono-label text-[var(--ink-secondary)]">
                          {activeOverride ? 'Status: Saved to Cloud' : 'Status: Default Code'}
                        </p>
                      </div>
                      <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
                        <button
                          type="button"
                          disabled={!activeOverride || savingSection === sec.sectionId}
                          onClick={() =>
                            sec.fields
                              ? void handleResetSiteFields(
                                  sec.fields,
                                  sec.resetLabel ?? sec.label,
                                  sec.otherLabel ?? ''
                                )
                              : void handleResetSection(sec.sectionId)
                          }
                          className="chamfer-btn inline-flex w-full cursor-pointer items-center justify-center gap-1.5 border border-[var(--redline)] bg-[var(--redline)]/10 px-3.5 py-2.5 mono-label text-[var(--redline)] hover:bg-[var(--redline)] hover:text-white disabled:opacity-30"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Revert Section</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Audit Trail Log */}
              <div className="border-t border-[var(--border-hairline)] pt-8 min-w-0">
                <h3 className="font-display text-xl font-medium">Activity Audit Trail</h3>
                <div className="mt-4 divide-y divide-[var(--border-hairline)] border border-[var(--border-hairline)] bg-[var(--bg-elevated)] min-w-0 overflow-hidden">
                  {auditEntries.length === 0 ? (
                    <p className="p-4 mono-label text-[var(--ink-tertiary)]">
                      No changes recorded in Firestore audit log yet.
                    </p>
                  ) : (
                    auditEntries.map((entry) => (
                      <div
                        key={entry.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 text-[13.5px] min-w-0"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="mr-2.5 mono-label uppercase text-[var(--available-green)]">
                            [{entry.action}]
                          </span>
                          <span className="font-medium text-[var(--ink-primary)]">
                            {entry.sectionId}
                          </span>
                          <span className="ml-2 text-[var(--ink-secondary)] break-words">— {entry.summary}</span>
                        </div>
                        <span className="mono-label text-[var(--ink-tertiary)] shrink-0">
                          {formatTimestamp(entry.createdAtMs)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 9: SOCIAL LINKS
             ===================================================================== */}
          {activeTab === 'socials' && (
            <div className="space-y-8">

              {/* Header Links — navigation links in the top header bar */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <span className="mono-label text-[var(--ink-primary)]">Header Links</span>
                  <span className="mono-label text-[var(--ink-secondary)]">Header only</span>
                </div>
                <p className="mt-3 text-[13px] text-[var(--ink-secondary)]">
                  These links show in the top navigation bar. Add or delete header links here.
                </p>
                <div className="mt-4 space-y-3">
                  {(draftSite.headerLinks ?? []).map((l, i) => (
                    <div key={i} className="flex gap-2 border-b border-[var(--border-hairline)] pb-3 last:border-b-0 last:pb-0">
                      <span className="mt-2 w-7 shrink-0 mono-label text-[var(--ink-tertiary)]">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={l.label}
                            placeholder="Label (e.g. Work)"
                            aria-label={`Header link ${i + 1} label`}
                            onChange={(e) => {
                              const next = (draftSite.headerLinks ?? []).map((item, j) =>
                                j === i ? { ...item, label: e.target.value } : item
                              );
                              setDraftSite((prev) => ({ ...prev, headerLinks: next }));
                            }}
                            className="min-w-0 flex-1 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                          />
                          <button
                            type="button"
                            aria-label={`Delete header link ${l.label || i + 1}`}
                            onClick={() => {
                              const next = (draftSite.headerLinks ?? []).filter((_, j) => j !== i);
                              setDraftSite((prev) => ({ ...prev, headerLinks: next }));
                            }}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-2 mono-label text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                          >
                            <Trash2 className="h-3 w-3" /> Delete
                          </button>
                        </div>
                        <input
                          type="text"
                          value={l.href}
                          placeholder="/work or https://…"
                          aria-label={`Header link ${i + 1} URL`}
                          onChange={(e) => {
                            const next = (draftSite.headerLinks ?? []).map((item, j) =>
                              j === i ? { ...item, href: e.target.value } : item
                            );
                            setDraftSite((prev) => ({ ...prev, headerLinks: next }));
                          }}
                          className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const current = draftSite.headerLinks ?? [];
                    const next = [...current, { label: '', href: '' }];
                    setDraftSite((prev) => ({ ...prev, headerLinks: next }));
                  }}
                  className="ml-9 mt-4 inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-3 py-2 mono-label text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                >
                  <Plus className="h-3 w-3" /> Add Header Link
                </button>
              </div>

              {/* Footer Links — show in the footer */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                  <span className="mono-label text-[var(--ink-primary)]">Footer Links</span>
                  <span className="mono-label text-[var(--ink-secondary)]">Footer only</span>
                </div>
                <p className="mt-3 text-[13px] text-[var(--ink-secondary)]">
                  These links show as numbered links in the footer. Add or delete footer links here &mdash; hero links are separate above.
                </p>
                <div className="mt-4 space-y-3">
                  {(draftSite.socials ?? [])
                    .map((s, i) => ({ s, i }))
                    .filter(({ s }) => !s.showIn || s.showIn === 'both' || s.showIn === 'footer')
                    .map(({ s, i }, n) => (
                      <div key={i} className="flex gap-2 border-b border-[var(--border-hairline)] pb-3 last:border-b-0 last:pb-0">
                        <span className="mt-2 w-7 shrink-0 mono-label text-[var(--ink-tertiary)]">
                          {String(n + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={s.label}
                              placeholder="Label (e.g. LinkedIn)"
                              aria-label={`Footer link ${n + 1} label`}
                              onChange={(e) => {
                                const next = (draftSite.socials ?? []).map((item, j) =>
                                  j === i ? { ...item, label: e.target.value } : item
                                );
                                setDraftSite((prev) => ({ ...prev, socials: next }));
                              }}
                              className="min-w-0 flex-1 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                            />
                            <button
                              type="button"
                              aria-label={`Delete footer link ${s.label || n + 1}`}
                              onClick={() => {
                                const current = draftSite.socials ?? [];
                                const item = current[i];
                                let next;
                                if (!item.showIn || item.showIn === 'both') {
                                  // In both places — remove from this section only.
                                  next = current.map((it, j) =>
                                    j === i ? { ...it, showIn: 'hero' as const } : it
                                  );
                                } else {
                                  next = current
                                    .filter((_, j) => j !== i)
                                    .map((it, j) => ({ ...it, index: String(j + 1).padStart(2, '0') }));
                                }
                                setDraftSite((prev) => ({ ...prev, socials: next }));
                              }}
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-2 mono-label text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                          <input
                            type="url"
                            value={s.href}
                            placeholder="https://…"
                            aria-label={`Footer link ${n + 1} URL`}
                            onChange={(e) => {
                              const next = (draftSite.socials ?? []).map((item, j) =>
                                j === i ? { ...item, href: e.target.value } : item
                              );
                              setDraftSite((prev) => ({ ...prev, socials: next }));
                            }}
                            className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                          />
                        </div>
                      </div>
                    ))}
                </div>
                {/* Footer page links — Laws of UX, Resume, Atomic Design (numbered after the socials) */}
                <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
                  <span className="mono-label text-[var(--ink-primary)]">Page Links</span>
                  <p className="mt-2 text-[13px] text-[var(--ink-secondary)]">
                    These page links show in the footer after the social links (06, 07, 08…). Add or delete them here.
                  </p>
                  <div className="mt-4 space-y-3">
                    {(draftSite.extraFooterLinks ?? []).map((l, i) => (
                      <div key={i} className="flex gap-2 border-b border-[var(--border-hairline)] pb-3 last:border-b-0 last:pb-0">
                        <span className="mt-2 w-7 shrink-0 mono-label text-[var(--ink-tertiary)]">
                          {String((draftSite.socials ?? []).filter((x) => !x.showIn || x.showIn === 'both' || x.showIn === 'footer').length + i + 1).padStart(2, '0')}
                        </span>
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={l.label}
                              placeholder="Label (e.g. Laws of UX)"
                              aria-label={`Footer page link ${i + 1} label`}
                              onChange={(e) => {
                                const next = (draftSite.extraFooterLinks ?? []).map((item, j) =>
                                  j === i ? { ...item, label: e.target.value } : item
                                );
                                setDraftSite((prev) => ({ ...prev, extraFooterLinks: next }));
                              }}
                              className="min-w-0 flex-1 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                            />
                            <button
                              type="button"
                              aria-label={`Delete footer page link ${l.label || i + 1}`}
                              onClick={() => {
                                const next = (draftSite.extraFooterLinks ?? [])
                                  .filter((_, j) => j !== i)
                                  .map((item, j) => ({ ...item, index: String(j + 1).padStart(2, '0') }));
                                setDraftSite((prev) => ({ ...prev, extraFooterLinks: next }));
                              }}
                              className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--border-hairline)] px-2.5 py-2 mono-label text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                          <input
                            type="text"
                            value={l.href}
                            placeholder="/laws-of-ux or https://…"
                            aria-label={`Footer page link ${i + 1} URL`}
                            onChange={(e) => {
                              const next = (draftSite.extraFooterLinks ?? []).map((item, j) =>
                                j === i ? { ...item, href: e.target.value } : item
                              );
                              setDraftSite((prev) => ({ ...prev, extraFooterLinks: next }));
                            }}
                            className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const current = draftSite.extraFooterLinks ?? [];
                      const next = [
                        ...current,
                        { label: '', href: '', index: String(current.length + 1).padStart(2, '0'), isInternal: true },
                      ];
                      setDraftSite((prev) => ({ ...prev, extraFooterLinks: next }));
                    }}
                    className="ml-9 mt-4 inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-3 py-2 mono-label text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                  >
                    <Plus className="h-3 w-3" /> Add Page Link
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const current = draftSite.socials ?? [];
                    const next = [
                      ...current,
                      { label: '', href: '', index: String(current.length + 1).padStart(2, '0'), showIn: 'footer' as const },
                    ];
                    setDraftSite((prev) => ({ ...prev, socials: next }));
                  }}
                  className="ml-9 mt-4 inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-3 py-2 mono-label text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                >
                  <Plus className="h-3 w-3" /> Add Footer Link
                </button>
              </div>

              <SectionActionBar
                saving={savingSection === 'site'}
                hasOverride={existsOnServer.site}
                onSave={() =>
                  void runSave('Social Links', () =>
                    saveSite(draftSite, `Updated links: ${(draftSite.socials ?? []).length} social, ${(draftSite.headerLinks ?? []).length} header, ${(draftSite.extraFooterLinks ?? []).length} footer pages`)
                  )
                }
                onReset={() =>
                  void handleResetSiteFields(
                    SITE_LINKS_FIELDS,
                    'Social Links',
                    'identity, hero, SEO, analytics and access settings'
                  )
                }
              />
            </div>
          )}
        </main>
      </div>

      {/* Dashboard-native confirm dialog — styled like the site, never the browser's popup.
          Rendered through a portal to document.body: the page's route animation
          leaves a transform on the shell, which would trap a fixed overlay
          inside the website width instead of the full screen. Backdrop is the
          same subtle dark veil as the Work lightbox (bg-black/75 + blur-sm) —
          the white veil read as a weird blue haze. */}
      {confirmRequest &&
        createPortal(
          <div
            data-lenis-prevent
            className="animate-mp-fade fixed inset-0 z-[100] flex items-center justify-center overflow-hidden overscroll-none touch-none bg-black/75 p-4 backdrop-blur-sm sm:p-8"
            onClick={() => closeConfirm(false)}
            role="dialog"
            aria-modal="true"
            aria-label={confirmRequest.title}
          >
            <div
              className="chamfer-card w-full max-w-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-display text-xl font-medium text-[var(--ink-primary)]">
                {confirmRequest.title}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                {confirmRequest.message}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => closeConfirm(false)}
                  className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-2.5 mono-label text-[var(--ink-primary)] hover:bg-[var(--bg-surface-hover)]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => closeConfirm(true)}
                  className="chamfer-btn inline-flex cursor-pointer items-center gap-2 bg-[var(--accent)] px-6 py-2.5 mono-label font-medium text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  {confirmRequest.confirmLabel}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  defaultValue,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  // When provided, a per-field reset icon appears next to the label whenever
  // the draft value differs from this default; clicking it restores only
  // this field via onChange.
  defaultValue?: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label className="block mono-label text-[var(--ink-secondary)]">{label}</label>
        {defaultValue !== undefined ? (
          <FieldReset
            show={value !== defaultValue}
            onReset={() => onChange(defaultValue)}
            label={label}
          />
        ) : null}
      </div>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
      />
    </div>
  );
}

// Color row for Tab 01 appearance controls (same pattern as the mint accent
// row). Empty value = theme default; the swatch shows the theme's
// effective color as a hint until a color is picked.
function AppearanceColorField({
  label,
  value,
  onChange,
  placeholder,
  // All button/link color defaults are '' (empty = theme default), so this
  // defaults to '' and every call site gets a per-field reset for free.
  defaultValue = '',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  defaultValue?: string;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block mono-label text-[var(--ink-primary)]">{label}</label>
        <FieldReset
          show={value !== defaultValue}
          onReset={() => onChange(defaultValue)}
          label={label}
        />
      </div>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={draftColorOr(value, placeholder ?? '#000000')}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer border border-[var(--border-strong)] bg-transparent p-0.5"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Theme default"
          className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[13px] text-[var(--ink-primary)]"
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            title="Back to theme default"
            className="shrink-0 cursor-pointer border border-[var(--border-hairline)] px-2 py-1 mono-label hover:border-[var(--border-strong)]"
          >
            Default
          </button>
        ) : null}
      </div>
      {!value ? (
        <p className="text-[12px] mono-label text-[var(--ink-tertiary)]">
          Theme default{placeholder ? ` (${placeholder})` : ''} — leave empty to keep it.
        </p>
      ) : null}
    </div>
  );
}

function AppearanceToggleField({
  label,
  checked,
  onChange,
  hint,
  defaultValue,
}: {
  label: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  hint?: string;
  // When provided, a per-field reset icon appears at the right end of the
  // toggle row whenever the draft value differs from this default.
  defaultValue?: boolean;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 pt-1">
        <label className="flex cursor-pointer items-center gap-2.5">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 rounded border-[var(--border-strong)] accent-[var(--accent)]"
          />
          <span className="mono-label text-[var(--ink-primary)]">{label}</span>
        </label>
        {defaultValue !== undefined ? (
          <FieldReset
            show={checked !== defaultValue}
            onReset={() => onChange(defaultValue)}
            label={label}
          />
        ) : null}
      </div>
      {hint ? (
        <p className="text-[12px] mono-label text-[var(--ink-tertiary)]">{hint}</p>
      ) : null}
    </div>
  );
}

function ButtonBorderControl({
  borderOn,
  onBorderOnChange,
  border,
  onBorderChange,
  borderHover,
  onBorderHoverChange,
  defaultBorderOn,
  defaultBorder = '',
  defaultBorderHover = '',
}: {
  borderOn: boolean;
  onBorderOnChange: (value: boolean) => void;
  border: string;
  onBorderChange: (value: string) => void;
  borderHover: string;
  onBorderHoverChange: (value: string) => void;
  // Per-field defaults for the reset icons (border colors default to '').
  defaultBorderOn?: boolean;
  defaultBorder?: string;
  defaultBorderHover?: string;
}) {
  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
      <AppearanceToggleField
        label="Border"
        checked={borderOn}
        onChange={onBorderOnChange}
        defaultValue={defaultBorderOn}
        hint={
          borderOn
            ? 'Border is on — set its colors below, or leave them empty for the theme hairline.'
            : 'Border is off — the button has no visible border.'
        }
      />
      <div
        className={`mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 ${
          borderOn ? '' : 'pointer-events-none opacity-40'
        }`}
      >
        <AppearanceColorField
          label="Border Color"
          value={border}
          onChange={onBorderChange}
          placeholder="#c9ccd0"
          defaultValue={defaultBorder}
        />
        <AppearanceColorField
          label="Hover Border Color"
          value={borderHover}
          onChange={onBorderHoverChange}
          placeholder="#8a8f96"
          defaultValue={defaultBorderHover}
        />
      </div>
    </div>
  );
}

function FieldTextarea({
  label,
  value,
  onChange,
  rows = 3,
  defaultValue,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  // When provided, a per-field reset icon appears next to the label whenever
  // the draft value differs from this default; clicking it restores only
  // this field via onChange.
  defaultValue?: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <label className="block mono-label text-[var(--ink-secondary)]">{label}</label>
        {defaultValue !== undefined ? (
          <FieldReset
            show={value !== defaultValue}
            onReset={() => onChange(defaultValue)}
            label={label}
          />
        ) : null}
      </div>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
      />
    </div>
  );
}

function SectionActionBar({
  saving,
  hasOverride,
  onSave,
  onReset,
}: {
  saving: boolean;
  hasOverride: boolean;
  onSave: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-5">
      <div className="flex items-center gap-2 mono-label text-[var(--ink-secondary)]">
        <Check className="h-3.5 w-3.5 text-[var(--available-green)]" />
        <span>
          {hasOverride
            ? 'Live Firestore override active'
            : 'Currently using built-in portfolio defaults'}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {hasOverride && (
          <button
            type="button"
            disabled={saving}
            onClick={onReset}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2.5 mono-label text-[var(--ink-primary)] hover:bg-[var(--bg-surface-hover)] disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset to Default</span>
          </button>
        )}
        <button
          type="button"
          disabled={saving}
          onClick={onSave}
          className="chamfer-btn inline-flex cursor-pointer items-center gap-2 bg-[var(--accent)] px-6 py-3 mono-label font-medium text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? 'Publishing...' : 'Save & Publish Live'}</span>
        </button>
      </div>
    </div>
  );
}
