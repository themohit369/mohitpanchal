import { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, RotateCcw, Search } from 'lucide-react';
import { UxLawCategoryId, uxLawCategories, uxLawsData } from '../data/lawsOfUx';
import { useSeoHead } from '../hooks/usePortfolioState';
import { RevealLines } from '../components/Reveal';
import { ChamferButton } from '../components/ChamferButton';
import { LawInteractiveDemo } from '../components/LawsInteractiveDemos';

type PageTab = 'explore' | 'quiz' | 'match';

function PracticeQuiz() {
  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const questions = useMemo(() => {
    return uxLawsData.slice(0, 8).map((law, idx) => {
      const distractors = uxLawsData
        .filter((other) => other.id !== law.id)
        .slice(idx % 5, (idx % 5) + 3);
      const options = [law, ...distractors].sort((a, b) => a.name.localeCompare(b.name));
      return { law, options };
    });
  }, []);

  const current = questions[qIdx];
  const finished = qIdx >= questions.length;

  const choose = (id: string) => {
    if (selected) return;
    setSelected(id);
    if (id === current.law.id) {
      setScore((s) => s + 1);
    }
  };

  const nextQuestion = () => {
    setSelected(null);
    setQIdx((i) => i + 1);
  };

  const restart = () => {
    setQIdx(0);
    setSelected(null);
    setScore(0);
  };

  if (finished) {
    return (
      <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-8 text-center">
        <p className="mono-label text-[var(--ink-tertiary)]">Practice Complete</p>
        <h2 className="mt-2 font-display text-3xl font-medium">
          Score: {score} / {questions.length}
        </h2>
        <button
          type="button"
          onClick={restart}
          className="mt-6 inline-flex cursor-pointer items-center gap-2 bg-[var(--accent)] px-5 py-2.5 mono-label text-[var(--accent-fg)]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8">
      <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-4 mono-label text-[var(--ink-secondary)]">
        <span>
          Question 0{qIdx + 1} / 0{questions.length}
        </span>
        <span>Score: {score}</span>
      </div>

      <p className="mt-6 font-display text-2xl font-medium leading-[1.25] tracking-[-0.02em] text-[var(--ink-primary)]">
        &ldquo;{current.law.plain}&rdquo;
      </p>

      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {current.options.map((opt) => {
          const isPicked = selected === opt.id;
          const isCorrect = selected && opt.id === current.law.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => choose(opt.id)}
              disabled={Boolean(selected)}
              className={`cursor-pointer border p-4 text-left transition-colors ${
                isCorrect
                  ? 'border-[var(--available-green)] bg-[var(--available-green)]/10 text-[var(--ink-primary)]'
                  : isPicked
                    ? 'border-[var(--ink-primary)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span className="font-display text-lg font-medium">{opt.name}</span>
            </button>
          );
        })}
      </div>

      {selected && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-4">
          <span className="mono-label text-[var(--ink-secondary)]">
            {selected === current.law.id ? 'Correct!' : `Answer: ${current.law.name}`} ·{' '}
            {current.law.credit}
          </span>
          <button
            type="button"
            onClick={nextQuestion}
            className="cursor-pointer bg-[var(--accent)] px-4 py-2 mono-label text-[var(--accent-fg)]"
          >
            {qIdx + 1 === questions.length ? 'Finish' : 'Next question'}
          </button>
        </div>
      )}
    </div>
  );
}

function MatchDefinitionGame() {
  const sample = useMemo(() => uxLawsData.slice(0, 6), []);
  const shuffledDefs = useMemo(
    () => [...sample].sort((a, b) => a.plain.localeCompare(b.plain)),
    [sample]
  );

  const [pickedLawId, setPickedLawId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);

  const handlePickDef = (defLawId: string) => {
    if (!pickedLawId || matchedIds.includes(defLawId)) return;
    if (pickedLawId === defLawId) {
      setMatchedIds((prev) => [...prev, defLawId]);
      setPickedLawId(null);
    } else {
      setPickedLawId(null);
    }
  };

  return (
    <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
        <span className="mono-label text-[var(--ink-secondary)]">
          Matched {matchedIds.length} / {sample.length} — Select a law on the left, then tap its
          plain description
        </span>
        <button
          type="button"
          onClick={() => {
            setMatchedIds([]);
            setPickedLawId(null);
          }}
          className="cursor-pointer border border-[var(--border-hairline)] px-3 py-1 mono-label"
        >
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-2.5">
          {sample.map((law) => {
            const matched = matchedIds.includes(law.id);
            const active = pickedLawId === law.id;
            return (
              <button
                key={law.id}
                type="button"
                disabled={matched}
                onClick={() => setPickedLawId(law.id)}
                className={`flex w-full cursor-pointer items-center justify-between border px-4 py-3 text-left transition-colors ${
                  matched
                    ? 'border-[var(--border-hairline)] opacity-45'
                    : active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span className="font-display text-lg font-medium">{law.name}</span>
                {matched && <CheckCircle2 className="h-4 w-4" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {shuffledDefs.map((law) => {
            const matched = matchedIds.includes(law.id);
            return (
              <button
                key={law.id}
                type="button"
                disabled={matched || !pickedLawId}
                onClick={() => handlePickDef(law.id)}
                className={`block w-full cursor-pointer border px-4 py-3 text-left text-[14.5px] leading-[1.45] transition-colors ${
                  matched
                    ? 'border-[var(--available-green)] bg-[var(--available-green)]/10 opacity-60'
                    : pickedLawId
                      ? 'border-[var(--border-strong)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-hover)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                }`}
              >
                {law.plain}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function LawsOfUxPage() {
  const [tab, setTab] = useState<PageTab>('explore');
  const [category, setCategory] = useState<UxLawCategoryId>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(uxLawsData[0].id);

  useSeoHead({
    title: 'Laws of UX — 21 Laws Explained with Examples & Demos | Mohit Panchal',
    description:
      'Interactive field guide to 21 Laws of UX with real-world product examples, live interactive demos, and practice quizzes curated by Mohit Panchal.',
    path: '/laws-of-ux',
  });

  const filteredLaws = useMemo(() => {
    const q = query.trim().toLowerCase();
    return uxLawsData.filter((item) => {
      const catMatch = category === 'all' || item.category === category;
      const queryMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.plain.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [category, query]);

  const activeLaw =
    filteredLaws.find((l) => l.id === selectedId) || filteredLaws[0] || uxLawsData[0];

  const activeCategoryMeta = uxLawCategories.find((c) => c.id === category);

  return (
    <div className="animate-mp-route py-12 sm:py-16">
      <div className="site-shell">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-4">
          <span className="mono-label text-[var(--ink-primary)]">/06 · Laws of UX</span>
          <span className="mono-label text-[var(--ink-secondary)]">
            21 Principles · Interactive Demos · Practice
          </span>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <RevealLines
              as="h1"
              lines={['Laws of UX.']}
              className="font-display text-[clamp(2.5rem,5.5vw,4.9rem)] font-medium leading-[0.96] tracking-[-0.036em] text-[var(--ink-primary)]"
              dataSpec="laws-heading"
            />
            <p className="mt-4 max-w-2xl text-[17px] leading-[1.55] text-[var(--ink-secondary)]">
              Practical design psychology explained in plain words, paired with live interactive
              demos, real product examples, and practice exercises.
            </p>
            <p className="mono-label mt-3 text-[var(--ink-tertiary)]">
              Based on{' '}
              <a
                href="https://lawsofux.com"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--ink-primary)]"
              >
                Laws of UX
              </a>{' '}
              by{' '}
              <a
                href="https://jonyablonski.com"
                target="_blank"
                rel="noreferrer"
                className="text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--ink-primary)]"
              >
                Jon Yablonski
              </a>
            </p>
          </div>

          {/* PDF locked for now — will redirect to Gumroad once uploaded there. */}
          <ChamferButton variant="secondary" size="md" icon="lock" disabled ariaLabel="PDF Guide locked — coming soon on Gumroad">
            Download PDF Guide
          </ChamferButton>
        </div>

        {/* Mode Switcher */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'explore', label: '01 · Explore 21 Laws' },
                { id: 'quiz', label: '02 · Quick Quiz' },
                { id: 'match', label: '03 · Match Definition' },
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

          {tab === 'explore' && (
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[var(--ink-tertiary)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search principles..."
                aria-label="Search UX laws"
                className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] py-2 pr-3 pl-8 font-mono-tabular text-[13px] text-[var(--ink-primary)] placeholder:text-[var(--ink-tertiary)]"
              />
            </label>
          )}
        </div>

        {tab === 'quiz' && (
          <div className="mt-8">
            <PracticeQuiz />
          </div>
        )}

        {tab === 'match' && (
          <div className="mt-8">
            <MatchDefinitionGame />
          </div>
        )}

        {tab === 'explore' && (
          <div className="mt-8">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {uxLawCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`cursor-pointer border px-3 py-1.5 mono-label transition-colors ${
                    category === cat.id
                      ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[var(--bg-canvas)]'
                      : 'border-[var(--border-hairline)] bg-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            {activeCategoryMeta?.blurb && (
              <p className="mt-3 text-[15px] text-[var(--ink-secondary)]">
                {activeCategoryMeta.blurb}
              </p>
            )}

            {/* Master-Detail Explorer */}
            <div className="site-grid mt-8 gap-y-8">
              {/* Left Index List */}
              <div className="col-span-4 divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] sm:col-span-8 lg:col-span-4">
                {filteredLaws.length === 0 ? (
                  <p className="py-8 mono-label text-[var(--ink-tertiary)]">
                    No matching principles found.
                  </p>
                ) : (
                  filteredLaws.map((law, i) => {
                    const isSelected = activeLaw.id === law.id;
                    return (
                      <button
                        key={law.id}
                        type="button"
                        onClick={() => setSelectedId(law.id)}
                        className={`flex w-full cursor-pointer items-baseline justify-between gap-3 px-3 py-3.5 text-left transition-colors ${
                          isSelected
                            ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'hover:bg-[var(--bg-surface)]'
                        }`}
                      >
                        <span className="font-display text-[17px] font-medium">{law.name}</span>
                        <span className="font-mono-tabular text-[11px] opacity-70">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Right Active Principle Detail */}
              <div className="col-span-4 sm:col-span-8 lg:col-span-8">
                <div className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-6 sm:p-10">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-4">
                    <span className="mono-label text-[var(--ink-tertiary)]">
                      {uxLawCategories.find((c) => c.id === activeLaw.category)?.label}
                    </span>
                    <span className="mono-label text-[var(--ink-secondary)]">
                      {activeLaw.credit}
                    </span>
                  </div>

                  <h2 className="mt-5 font-display text-[clamp(2rem,3.5vw,3rem)] font-medium leading-[1.03] tracking-[-0.03em]">
                    {activeLaw.name}
                  </h2>

                  <p className="mt-4 text-[19px] font-medium leading-[1.45] text-[var(--ink-primary)]">
                    {activeLaw.plain}
                  </p>

                  {/* Interactive Demo Area */}
                  <div className="mt-7 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
                    <p className="mb-3 mono-label text-[var(--ink-tertiary)]">Interactive Demo</p>
                    <LawInteractiveDemo law={activeLaw} />
                  </div>

                  {/* Use it / Watch out */}
                  <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="border-t border-[var(--border-hairline)] pt-4">
                      <p className="mono-label text-[var(--ink-primary)]">Use it</p>
                      <p className="mt-2 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                        {activeLaw.designer}
                      </p>
                    </div>
                    <div className="border-t border-[var(--border-hairline)] pt-4">
                      <p className="mono-label text-[var(--ink-primary)]">Watch out for</p>
                      <p className="mt-2 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
                        {activeLaw.watchOut}
                      </p>
                    </div>
                  </div>

                  {/* In the wild example & external live links */}
                  <div className="mt-7 border-t border-[var(--border-hairline)] pt-5">
                    <p className="mono-label text-[var(--ink-tertiary)]">In the wild</p>
                    <p className="mt-2 text-[15.5px] leading-[1.6] text-[var(--ink-secondary)]">
                      {activeLaw.example}
                    </p>
                    <div className="mt-4 flex flex-col gap-2">
                      {activeLaw.live.map((link) => (
                        <a
                          key={link.url + link.label}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="editorial-link inline-flex w-fit items-center gap-1.5 mono-label text-[var(--ink-primary)]"
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Formal Definition */}
                  <div className="mt-7 border-t border-[var(--border-hairline)] pt-4">
                    <p className="mono-label text-[var(--ink-tertiary)]">Formal definition</p>
                    <p className="mt-1.5 text-[14.5px] italic text-[var(--ink-secondary)]">
                      &ldquo;{activeLaw.definition}&rdquo;
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
