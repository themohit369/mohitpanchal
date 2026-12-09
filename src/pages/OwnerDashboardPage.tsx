import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  ExternalLink,
  History,
  Lock,
  LogOut,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ExperienceRole } from '../data/site';
import { ProjectGroup, ProjectItem } from '../data/projects';
import { TestimonialItem } from '../data/testimonials';
import { CmsSectionId, useCmsContent } from '../hooks/useCmsContent';
import { usePortfolioState, useSeoHead } from '../hooks/usePortfolioState';
import { OWNER_EMAIL, SECRET_DASHBOARD_PATH } from '../lib/firebase';

type TabId =
  | 'appearance'
  | 'site'
  | 'experience'
  | 'projects'
  | 'about'
  | 'testimonials'
  | 'settings'
  | 'changelog';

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

  const { showToast, theme, toggleTheme } = usePortfolioState();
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

  const [activeTab, setActiveTab] = useState<TabId>('appearance');
  const [statusError, setStatusError] = useState<string | null>(null);

  const [draftAppearance, setDraftAppearance] = useState(appearance);
  const [draftSite, setDraftSite] = useState(site);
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

  const handleResetSection = async (secId: CmsSectionId) => {
    if (!window.confirm(`Are you sure you want to revert/reset "${secId}" back to default code values?`)) {
      return;
    }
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

  const handleImageUpload = (
    setter: (cb: (prev: any) => any) => void,
    fieldPath: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) {
      alert('Please choose an image file under 800KB for Firestore storage efficiency.');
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
    if (!window.confirm(`Are you sure you want to remove access for "${email}"?`)) {
      return;
    }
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
          <div className="flex justify-end mb-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-hairline)] px-2.5 py-1 mono-label text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            >
              {theme === 'dark' ? <Sun className="h-3 w-3 text-[var(--accent)]" /> : <Moon className="h-3 w-3" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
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
    { id: 'appearance', label: '01 · Fonts, Colors & Logo' },
    { id: 'site', label: '02 · Identity & Hero Content' },
    { id: 'experience', label: `03 · Career & Experience (${draftExperience.length})` },
    { id: 'projects', label: `04 · Projects & Passwords (${draftProjects.length})` },
    { id: 'about', label: '05 · About, Skills & Book' },
    { id: 'testimonials', label: `06 · Testimonials (${draftTestimonials.length})` },
    { id: 'settings', label: `07 · SEO, Analytics & Access (${authorizedOwnersList.length})` },
    { id: 'changelog', label: `08 · Changelog & Revert (${auditEntries.length})` },
  ];

  return (
    <div className="animate-mp-route site-shell min-h-[101vh] py-10 sm:py-14 w-full min-w-0">
      {/* Top Bar */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
        <div>
          <div className="flex items-center gap-2 mono-label text-[var(--ink-primary)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--available-green)]" />
            <span>Authenticated Owner · {user?.email}</span>
          </div>
          <h1 className="mt-2 font-display text-[clamp(2rem,4vw,3.1rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[var(--ink-primary)]">
            Portfolio Control Studio
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Dashboard Theme Switcher */}
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 mono-label text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)]"
            title="Switch between Light and Dark mode"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>Theme: Dark</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                <span>Theme: Light</span>
              </>
            )}
          </button>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3.5 py-2 mono-label text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
          >
            <span>View Live Site</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => void signOutOwner()}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--ink-primary)] px-3.5 py-2 mono-label text-[var(--bg-canvas)] hover:opacity-90"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Lock &amp; Sign Out</span>
          </button>
        </div>
      </div>

      {statusError && (
        <div className="mb-6 border border-[var(--redline)] bg-[var(--redline)]/10 p-4 text-[14px] text-[var(--redline)]">
          {statusError}
        </div>
      )}

      {/* Sidebar Layout — Stable Flexbox with Fixed Sidebar Width (Prevents Width Shifts) */}
      <div className="flex flex-col lg:flex-row items-start gap-8 w-full min-w-0">
        {/* Left Sidebar Navigation — Fixed Width (w-72 shrink-0) */}
        <aside className="w-full lg:w-72 lg:shrink-0" aria-label="Dashboard navigation">
          <div className="sticky top-8 space-y-1.5 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-3">
            <p className="px-3 py-2 mono-label text-[var(--ink-tertiary)] border-b border-[var(--border-hairline)] mb-2">
              Studio Navigation
            </p>
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as TabId)}
                  className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-3 text-left mono-label transition-colors truncate ${
                    active
                      ? 'border border-[var(--ink-primary)] bg-[var(--accent)] font-medium text-[var(--accent-fg)] shadow-sm'
                      : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Content Area — Flexible, Non-Collapsing Width */}
        <div className="w-full flex-1 min-w-0 space-y-8">

          {/* =====================================================================
              TAB 1: FONTS, COLORS & LOGO (with Mint Accent #b2ffe1 customization)
             ===================================================================== */}
          {activeTab === 'appearance' && (
            <div className="space-y-8">
              {/* Mint & Palette Customizer */}
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <Palette className="h-4 w-4 text-[var(--accent)]" />
                      <h2 className="font-display text-xl font-medium">Mint &amp; Brand Accent Colors</h2>
                    </div>
                    <p className="mt-1 text-[13.5px] text-[var(--ink-secondary)]">
                      Customize the signature mint accent color (<code className="font-mono-tabular">#b2ffe1</code>) and canvas backgrounds.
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

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  {/* Accent Color (#b2ffe1) */}
                  <div className="space-y-2.5">
                    <label className="block mono-label text-[var(--ink-primary)]">
                      Signature Mint / Accent Color
                    </label>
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

                  {/* Light Canvas Background */}
                  <div className="space-y-2.5">
                    <label className="block mono-label text-[var(--ink-primary)]">
                      Light Mode Canvas Background
                    </label>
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

                  {/* Dark Canvas Background */}
                  <div className="space-y-2.5">
                    <label className="block mono-label text-[var(--ink-primary)]">
                      Dark Mode Canvas Background
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={draftAppearance.darkBg}
                        onChange={(e) => setDraftAppearance((p) => ({ ...p, darkBg: e.target.value }))}
                        className="h-10 w-12 cursor-pointer border border-[var(--border-strong)] bg-transparent p-0.5"
                      />
                      <input
                        type="text"
                        value={draftAppearance.darkBg}
                        onChange={(e) => setDraftAppearance((p) => ({ ...p, darkBg: e.target.value }))}
                        placeholder="#0D0E11"
                        className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[13px] text-[var(--ink-primary)]"
                      />
                    </div>
                    <p className="text-[12px] mono-label text-[var(--ink-tertiary)]">
                      Default: #0D0E11 (Deep architectural slate)
                    </p>
                  </div>
                </div>

                {/* Live Preview Box */}
                <div className="mt-4 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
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

              {/* Fonts Grid */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Display Font */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <label className="block mono-label text-[var(--ink-primary)]">
                    Display / Heading Font
                  </label>
                  <input
                    type="text"
                    value={draftAppearance.displayFont}
                    onChange={(e) =>
                      setDraftAppearance((p) => ({ ...p, displayFont: e.target.value }))
                    }
                    placeholder="Google Sans Flex"
                    className="mt-2.5 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                  />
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
                  <label className="block mono-label text-[var(--ink-primary)]">Body Copy Font</label>
                  <input
                    type="text"
                    value={draftAppearance.bodyFont}
                    onChange={(e) => setDraftAppearance((p) => ({ ...p, bodyFont: e.target.value }))}
                    placeholder="Google Sans Flex"
                    className="mt-2.5 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-[14px] text-[var(--ink-primary)]"
                  />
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
                  <label className="block mono-label text-[var(--ink-primary)]">
                    Monospace / UI Labels Font
                  </label>
                  <input
                    type="text"
                    value={draftAppearance.monoFont}
                    onChange={(e) => setDraftAppearance((p) => ({ ...p, monoFont: e.target.value }))}
                    placeholder="SF Mono"
                    className="mt-2.5 w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[13.5px] text-[var(--ink-primary)]"
                  />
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
                </div>
              </div>

              {/* Website Logos with Upload & Download */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Dark Ink Logo (shown on light canvas) */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex items-center justify-between">
                    <span className="mono-label text-[var(--ink-primary)]">
                      Light Mode Logo (Dark Ink)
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
                        alt="Light mode logo preview"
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
                </div>

                {/* Light Ink Logo (shown on dark canvas) */}
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                  <div className="flex items-center justify-between">
                    <span className="mono-label text-[var(--ink-primary)]">
                      Dark Mode Logo (Light Ink)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDownloadImage(draftAppearance.logoLight, 'logo-light.svg')}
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
                          onChange={(e) => handleImageUpload(setDraftAppearance, 'logoLight', e)}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-[var(--border-hairline)] bg-[#0A0A0A] p-2">
                      <img
                        src={draftAppearance.logoLight}
                        alt="Dark mode logo preview"
                        className="h-10 w-10 object-contain"
                      />
                    </div>
                    <input
                      type="text"
                      value={draftAppearance.logoLight}
                      onChange={(e) => setDraftAppearance((p) => ({ ...p, logoLight: e.target.value }))}
                      className="w-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 font-mono-tabular text-[12.5px] text-[var(--ink-primary)]"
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
                      onChange={(v) => setDraftSite((s) => ({ ...s, name: v }))}
                    />
                    <label className="flex cursor-pointer items-center gap-2.5 pt-1">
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
                  </div>
                  <FieldInput
                    label="Email Address"
                    value={draftSite.email}
                    onChange={(v) => setDraftSite((s) => ({ ...s, email: v }))}
                  />
                  <FieldInput
                    label="Mailto CTA Link"
                    value={draftSite.mailtoCta}
                    onChange={(v) => setDraftSite((s) => ({ ...s, mailtoCta: v }))}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FieldInput
                      label="Phone Display"
                      value={draftSite.phoneDisplay}
                      onChange={(v) => setDraftSite((s) => ({ ...s, phoneDisplay: v }))}
                    />
                    <FieldInput
                      label="Phone Href"
                      value={draftSite.phoneHref}
                      onChange={(v) => setDraftSite((s) => ({ ...s, phoneHref: v }))}
                    />
                  </div>
                  <FieldInput
                    label="Resume PDF URL"
                    value={draftSite.resumeHref}
                    onChange={(v) => setDraftSite((s) => ({ ...s, resumeHref: v }))}
                  />
                </div>

                {/* Hero & Marquees */}
                <div className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6">
                  <h2 className="font-display text-xl font-medium">Hero &amp; Headline Copy</h2>
                  <FieldInput
                    label="Hero Eyebrow"
                    value={draftSite.homeCopy.eyebrow}
                    onChange={(v) =>
                      setDraftSite((s) => ({ ...s, homeCopy: { ...s.homeCopy, eyebrow: v } }))
                    }
                  />
                  <FieldInput
                    label="Availability Badge"
                    value={draftSite.homeCopy.availability}
                    onChange={(v) =>
                      setDraftSite((s) => ({ ...s, homeCopy: { ...s.homeCopy, availability: v } }))
                    }
                  />
                  <FieldTextarea
                    label="Hero Lines (one line per title block)"
                    rows={2}
                    value={draftSite.homeCopy.heroLines.join('\n')}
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
                    onChange={(v) =>
                      setDraftSite((s) => ({
                        ...s,
                        homeCopy: { ...s.homeCopy, heroLead: v },
                      }))
                    }
                  />
                  {/* Hero Portrait Image */}
                  <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-5">
                    <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
                      <span className="mono-label text-[var(--ink-primary)]">
                        Hero Portrait Image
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
                  </div>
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
                onReset={() => void handleResetSection('site')}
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
                    <span className="mono-label text-[var(--ink-primary)]">
                      Mohit Panchal — Portrait Photo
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
                    <span className="mono-label text-[var(--ink-primary)]">
                      Book Cover Artwork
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
                    onChange={(v) =>
                      setDraftAbout((a) => ({ ...a, aboutCopy: { ...a.aboutCopy, heading: v } }))
                    }
                  />
                  <FieldInput
                    label="Location Note"
                    value={draftAbout.aboutCopy.resumeLocationNote}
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
                    onChange={(v) =>
                      setDraftAbout((a) => ({ ...a, aboutCopy: { ...a.aboutCopy, intro: v } }))
                    }
                  />
                  <FieldTextarea
                    label="Resume Summary"
                    rows={3}
                    value={draftAbout.aboutCopy.resumeSummary}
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
                      <UserCheck className="h-4 w-4 text-[var(--available-green)]" />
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
                    Connect Google Analytics tracking telemetry and optimize search engine metadata.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <FieldInput
                      label="Google Analytics Measurement ID"
                      value={draftSite.gaTrackingId || ''}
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
                    onChange={(v) => setDraftSite((s) => ({ ...s, siteUrl: v }))}
                  />
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-2">
                  <div className="space-y-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                    <h3 className="font-display font-medium text-[var(--ink-primary)]">Search Engine Meta Tags</h3>
                    <FieldInput
                      label="Home SEO Title"
                      value={draftSite.seoHome.title}
                      onChange={(v) =>
                        setDraftSite((s) => ({ ...s, seoHome: { ...s.seoHome, title: v } }))
                      }
                    />
                    <FieldTextarea
                      label="Meta Description"
                      rows={3}
                      value={draftSite.seoHome.description}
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
                      onChange={(v) =>
                        setDraftSite((s) => ({ ...s, seoHome: { ...s.seoHome, ogTitle: v } }))
                      }
                    />
                    <FieldTextarea
                      label="OG Social Description"
                      rows={3}
                      value={draftSite.seoHome.ogDescription}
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
                onReset={() => void handleResetSection('site')}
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

              {/* Reversion Cards — Stable Grid with min-w-0 */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 min-w-0">
                {(
                  [
                    { id: 'appearance', label: '01 · Fonts, Colors & Logo' },
                    { id: 'site', label: '02 · Identity, Hero & SEO' },
                    { id: 'experience', label: '03 · Career & Experience' },
                    { id: 'projects', label: '04 · Portfolio Projects' },
                    { id: 'about', label: '05 · About, Skills & Book' },
                    { id: 'testimonials', label: '06 · Testimonials' },
                  ] as { id: CmsSectionId; label: string }[]
                ).map((sec) => {
                  const activeOverride = existsOnServer[sec.id];
                  return (
                    <div
                      key={sec.id}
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
                          disabled={!activeOverride || savingSection === sec.id}
                          onClick={() => void handleResetSection(sec.id)}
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
        </div>
      </div>
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block mono-label text-[var(--ink-secondary)]">{label}</label>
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

function FieldTextarea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <div>
      <label className="block mono-label text-[var(--ink-secondary)]">{label}</label>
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
