import { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  X,
} from 'lucide-react';
import {
  atomicDesignMeta,
  atomicStages,
  bookChapters,
  practitionerPrinciples,
} from '../data/atomicDesign';
import { AtomicAssembler } from '../components/AtomicAssembler';
import { ChamferButton } from '../components/ChamferButton';
import { RevealLines } from '../components/Reveal';
import { usePortfolioState, useSeoHead } from '../hooks/usePortfolioState';

type AtomicTab = 'assembler' | 'principles' | 'matrix' | 'chapters';

export function AtomicDesignPage() {
  const [tab, setTab] = useState<AtomicTab>('assembler');
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [copiedFormat, setCopiedFormat] = useState<'json' | 'md' | null>(null);
  const { showToast, setScrollLocked } = usePortfolioState();

  // Freeze the background page (Lenis + body scroll) while the export modal
  // is open, so the wheel scrolls the modal content instead of the page.
  useEffect(() => {
    setScrollLocked(exportModalOpen);
    return () => setScrollLocked(false);
  }, [exportModalOpen, setScrollLocked]);

  useSeoHead({
    title: 'Atomic Design by Brad Frost — Interactive Study Guide & Systems Architecture | Mohit Panchal',
    description:
      'A deep-dive editorial study guide and interactive systems translation of Brad Frost’s Atomic Design book (atomicdesign.bradfrost.com), curated by Mohit Panchal.',
    path: '/atomic-design',
    ogTitle: 'Atomic Design by Brad Frost — Interactive Study Guide & Systems Architecture',
    ogDescription:
      'Explore Atoms, Molecules, Organisms, Templates, and Pages with live component simulations, chapter summaries, and offline export tools.',
  });

  // Markdown export generator
  const generateMarkdownExport = () => {
    let md = `# Atomic Design — Interactive Study Guide & Architecture Manual\n`;
    md += `Based on the seminal methodology and book by ${atomicDesignMeta.author} (${atomicDesignMeta.originalUrl})\n`;
    md += `Curated and adapted by Mohit Panchal (Senior UI/UX & Product Designer)\n`;
    md += `License: ${atomicDesignMeta.license}\n\n`;
    md += `## Introduction & Summary\n${atomicDesignMeta.introSummary}\n\n`;
    md += `## Original Author Attribution\n${atomicDesignMeta.attributionNote}\n\n`;

    md += `## The 5 Stages of Atomic Design\n\n`;
    atomicStages.forEach((stage) => {
      md += `### ${stage.index}. ${stage.name} (${stage.kicker})\n`;
      md += `> ${stage.tagline}\n\n`;
      md += `* **Chemistry Metaphor**: ${stage.chemistryMetaphor}\n`;
      md += `* **UI Definition**: ${stage.uiDefinition}\n`;
      md += `* **Mohit's Practitioner Lens**: ${stage.mohitPerspective}\n`;
      md += `* **Key Principle**: ${stage.keyTakeaway}\n\n`;
      md += `**Real-world Examples:**\n`;
      stage.examples.forEach((ex) => {
        md += `- **${ex.title}** [${ex.badge}]: ${ex.description}\n`;
      });
      md += `\n\`\`\`${stage.tokensOrCode.language}\n${stage.tokensOrCode.code}\n\`\`\`\n\n`;
    });

    md += `## Book Chapters Summary (Brad Frost)\n\n`;
    bookChapters.forEach((ch) => {
      md += `### Chapter ${ch.number}: ${ch.title}\n`;
      md += `${ch.summary}\n\n`;
      md += `**Core Concepts:**\n`;
      ch.coreConcepts.forEach((c) => {
        md += `- ${c}\n`;
      });
      md += `\n**Mohit's Systems Commentary:**\n${ch.mohitNotes}\n\n`;
    });

    md += `## Practitioner Principles: A Senior Systems Perspective\n\n`;
    practitionerPrinciples.forEach((pr) => {
      md += `### ${pr.index}. ${pr.title}\n`;
      md += `${pr.body}\n\n`;
    });

    md += `---\nGenerated from Mohit Panchal's Portfolio Vault (https://mohitpanchal.vercel.app/atomic-design)\n`;
    return md;
  };

  // JSON export generator
  const generateJsonExport = () => {
    return JSON.stringify(
      {
        meta: atomicDesignMeta,
        stages: atomicStages,
        chapters: bookChapters,
        principles: practitionerPrinciples,
        exportedAt: new Date().toISOString(),
      },
      null,
      2
    );
  };

  const handleDownloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${filename} for offline study`);
  };

  const handleCopyText = (text: string, format: 'json' | 'md') => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedFormat(format);
      showToast(`Copied ${format.toUpperCase()} dataset to clipboard`);
      setTimeout(() => setCopiedFormat(null), 2000);
    }).catch(() => {
      showToast('Clipboard copy failed');
    });
  };

  return (
    <div className="animate-mp-route py-12 sm:py-16">
      <div className="site-shell">
        {/* Top Section Header — Identical structure to Laws of UX */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">/07 · Atomic Design</span>
          <span className="mono-label text-[var(--ink-secondary)]">
            5 Stages · Architecture Guide ·{' '}
            <a
              href={atomicDesignMeta.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] hover:underline hover:underline-offset-2"
            >
              Brad Frost Manual
            </a>
          </span>
        </div>

        {/* Hero Section — Identical layout to Laws of UX */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <RevealLines
              as="h1"
              lines={['Atomic Design.']}
              className="font-display text-[clamp(2.5rem,5.5vw,4.9rem)] font-medium leading-[0.96] tracking-[-0.036em] text-[var(--ink-primary)]"
              dataSpec="atomic-heading"
            />
            <p className="mt-4 max-w-2xl text-[17px] leading-[1.55] text-[var(--ink-secondary)]">
              {atomicDesignMeta.heroTagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setExportModalOpen(true)}
              className="chamfer-btn inline-flex cursor-pointer items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5 mono-label text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
            >
              <Download className="h-4 w-4" />
              <span>Export Offline Guide</span>
            </button>
            {/* PDF locked for now — will redirect to Gumroad once uploaded there. */}
            <ChamferButton variant="secondary" size="md" icon="lock" disabled ariaLabel="PDF Guide locked — coming soon on Gumroad">
              Download PDF Guide
            </ChamferButton>
          </div>
        </div>

        {/* Mode Switcher — Identical styling to Laws of UX */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'assembler', label: '01 · 5 Stages Assembler' },
                { id: 'principles', label: '02 · Systems Principles' },
                { id: 'matrix', label: '03 · Component Matrix' },
                { id: 'chapters', label: '04 · Book Chapters' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setTab(m.id)}
                className={`cursor-pointer border px-4 py-2 mono-label transition-colors ${
                  tab === m.id
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <span className="mono-label text-[12px] text-[var(--ink-secondary)]">
            Brad Frost (2016) · CC BY-SA 4.0
          </span>
        </div>

        {/* Tab 01: 5 Stages Assembler + Clean Attribution Card */}
        {tab === 'assembler' && (
          <div className="mt-8 space-y-8">
            {/* Original Author Attribution Callout Banner (Clean typography, no icon, no accent in text) */}
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
                <div>
                  <span className="mono-label text-[var(--ink-tertiary)]">Foundational Attribution &amp; Credits</span>
                  <h3 className="font-display text-lg font-medium text-[var(--ink-primary)]">
                    Original Work by Brad Frost ({atomicDesignMeta.publishedYear})
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={atomicDesignMeta.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 mono-label text-[var(--ink-primary)] hover:border-[var(--border-strong)]"
                  >
                    <span>Read Original Book Free</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={atomicDesignMeta.authorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 mono-label text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    <span>bradfrost.com</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <p className="mt-4 text-[14.5px] leading-[1.6] text-[var(--ink-secondary)]">
                {atomicDesignMeta.attributionNote}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-[12px] mono-label text-[var(--ink-tertiary)]">
                <span>License: {atomicDesignMeta.license}</span>
                <span>·</span>
                <span>Curator: Mohit Panchal · 10+ Years UI/UX Craft</span>
              </div>
            </div>

            {/* Interactive Atomic Assembler */}
            <AtomicAssembler />
          </div>
        )}

        {/* Tab 02: Systems Principles */}
        {tab === 'principles' && (
          <div className="mt-8 space-y-6">
            <div>
              <span className="mono-label text-[var(--ink-tertiary)]">Practical Product Thinking</span>
              <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-[var(--ink-primary)]">
                Systems Perspective: Why Page-Based Design Fails in SaaS
              </h2>
              <p className="mt-2 max-w-3xl text-[15.5px] leading-[1.6] text-[var(--ink-secondary)]">
                Over 10+ years of designing complex software products, WordPress plugin suites, and enterprise design systems, one rule has proven absolute: <strong className="text-[var(--ink-primary)]">Users do not experience pages in isolation; they experience a continuous, living ecosystem of design tokens and stateful patterns.</strong>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {practitionerPrinciples.map((principle) => (
                <div
                  key={principle.index}
                  className="chamfer-card flex flex-col justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6"
                >
                  <div>
                    <span className="font-mono-tabular text-[13px] text-[var(--ink-tertiary)] font-medium">
                      /{principle.index}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-medium leading-[1.2] text-[var(--ink-primary)]">
                      {principle.title}
                    </h3>
                    <p className="mt-3 text-[14.5px] leading-[1.55] text-[var(--ink-secondary)]">
                      {principle.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 03: Component Matrix */}
        {tab === 'matrix' && (
          <div className="mt-8 space-y-6">
            <div>
              <span className="mono-label text-[var(--ink-tertiary)]">System Translation</span>
              <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-[var(--ink-primary)]">
                Mapping Atomic Hierarchy to Modern React &amp; Figma
              </h2>
              <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
                How Brad Frost's 2016 chemical taxonomy translates into contemporary 2026 production workflows.
              </p>
            </div>

            <div className="overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-elevated)]">
              <table className="w-full text-left text-[14px]">
                <thead className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] mono-label text-[11px] text-[var(--ink-tertiary)]">
                  <tr>
                    <th className="p-4">Atomic Level</th>
                    <th className="p-4">Figma Counterpart</th>
                    <th className="p-4">React / Tailwind Counterpart</th>
                    <th className="p-4">Portfolio Example</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  <tr>
                    <td className="p-4 font-mono font-medium text-[var(--ink-primary)]">01 Atoms</td>
                    <td className="p-4 text-[var(--ink-secondary)]">Variables &amp; Style Presets (Colors, Typography, Radii)</td>
                    <td className="p-4 text-[var(--ink-secondary)]">Tailwind tokens (<code className="font-mono text-xs">var(--accent)</code>), &lt;button&gt;</td>
                    <td className="p-4 text-[var(--ink-primary)]">Chamfer Button Primitive, SF Mono font scale</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-mono font-medium text-[var(--ink-primary)]">02 Molecules</td>
                    <td className="p-4 text-[var(--ink-secondary)]">Micro Components with Variants (Input field + helper text)</td>
                    <td className="p-4 text-[var(--ink-secondary)]">Compound components (&lt;FieldInput /&gt;, &lt;Badge /&gt;)</td>
                    <td className="p-4 text-[var(--ink-primary)]">Search Form, Availability status indicator</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-mono font-medium text-[var(--ink-primary)]">03 Organisms</td>
                    <td className="p-4 text-[var(--ink-secondary)]">Large Feature Sections (Global header, card grids)</td>
                    <td className="p-4 text-[var(--ink-secondary)]">&lt;Header /&gt;, &lt;ProjectCard /&gt;, &lt;TestimonialsCarousel /&gt;</td>
                    <td className="p-4 text-[var(--ink-primary)]">TechStackSection, Owner CMS Sidebar</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-mono font-medium text-[var(--ink-primary)]">04 Templates</td>
                    <td className="p-4 text-[var(--ink-secondary)]">Wireframe Layout Grids with slot frames</td>
                    <td className="p-4 text-[var(--ink-secondary)]">Layout shells with props (&lt;AppShell /&gt;, &lt;SiteGrid /&gt;)</td>
                    <td className="p-4 text-[var(--ink-primary)]">CaseStudyPage layout, Two-column Vault Template</td>
                  </tr>
                  <tr>
                    <td className="p-4 font-mono font-medium text-[var(--ink-primary)]">05 Pages</td>
                    <td className="p-4 text-[var(--ink-secondary)]">High-Fidelity Review Mockups with production copy</td>
                    <td className="p-4 text-[var(--ink-secondary)]">Next.js / Vite Route Components (&lt;HomePage /&gt;)</td>
                    <td className="p-4 text-[var(--ink-primary)]">Live PowerPack Case Study, Live Portfolio Homepage</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 04: Book Chapters */}
        {tab === 'chapters' && (
          <div className="mt-8 space-y-6">
            <div>
              <span className="mono-label text-[var(--ink-tertiary)]">Complete Literary Guide</span>
              <h2 className="mt-1 font-display text-2xl font-medium tracking-tight text-[var(--ink-primary)]">
                Brad Frost’s Book: Chapter Summaries &amp; Architectural Notes
              </h2>
              <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
                A comprehensive distillation of the five book chapters published on atomicdesign.bradfrost.com.
              </p>
            </div>

            <div className="space-y-6">
              {bookChapters.map((chapter) => (
                <div
                  key={chapter.slug}
                  className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tabular text-sm text-[var(--ink-secondary)] font-medium">
                        Chapter 0{chapter.number}
                      </span>
                      <span className="text-[var(--ink-tertiary)]">·</span>
                      <h3 className="font-display text-2xl font-medium text-[var(--ink-primary)]">
                        {chapter.title}
                      </h3>
                    </div>
                    <a
                      href={`${atomicDesignMeta.originalUrl}chapter-${chapter.number}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[12px] mono-label text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      <span>Read Original Chapter</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>

                  <p className="text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                    {chapter.summary}
                  </p>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
                    <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2">
                      <span className="mono-label text-[11px] text-[var(--ink-tertiary)] block">
                        Core Concepts from Brad Frost:
                      </span>
                      <ul className="space-y-1.5 text-[13.5px] text-[var(--ink-primary)]">
                        {chapter.coreConcepts.map((concept, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[var(--ink-tertiary)] font-bold">›</span>
                            <span>{concept}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2">
                      <span className="mono-label text-[11px] text-[var(--ink-tertiary)] block">
                        Mohit’s Production Commentary:
                      </span>
                      <p className="text-[13.5px] leading-[1.55] text-[var(--ink-secondary)]">
                        {chapter.mohitNotes}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Offline Export Data Modal */}
      {exportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setExportModalOpen(false)}
        >
          <div
            className="chamfer-card flex max-h-[85vh] w-full max-w-3xl flex-col border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
              <div>
                <span className="mono-label text-[var(--ink-tertiary)]">Offline Export System</span>
                <h3 className="font-display text-xl font-medium text-[var(--ink-primary)]">
                  Atomic Design Complete Dataset
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-[13.5px] text-[var(--ink-secondary)]">
              Copy either Markdown or structured JSON to your clipboard, or save to disk for offline workshops, onboarding, or design documentation.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopyText(generateMarkdownExport(), 'md')}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 mono-label text-[12px] text-[var(--ink-primary)]"
              >
                {copiedFormat === 'md' ? <Check className="h-3.5 w-3.5 text-[var(--available-green)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>Copy Markdown</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopyText(generateJsonExport(), 'json')}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 mono-label text-[12px] text-[var(--ink-primary)]"
              >
                {copiedFormat === 'json' ? <Check className="h-3.5 w-3.5 text-[var(--available-green)]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>Copy JSON</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadFile(generateMarkdownExport(), 'atomic-design-study-guide.md', 'text/markdown')}
                className="chamfer-btn inline-flex cursor-pointer items-center gap-1.5 bg-[var(--accent)] px-3 py-1.5 mono-label text-[12px] text-[var(--accent-fg)] font-medium"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Save .md File</span>
              </button>
            </div>

            <div data-lenis-prevent className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
              <pre className="font-mono text-[11.5px] leading-[1.5] text-[var(--ink-primary)] whitespace-pre-wrap break-words overflow-x-hidden">
                <code className="whitespace-pre-wrap break-words">{generateMarkdownExport()}</code>
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
