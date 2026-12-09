import React, { useEffect, useRef, useState } from 'react';
import { UxLawItem } from '../data/lawsOfUx';

function ProximityDemo() {
  const [grouped, setGrouped] = useState(true);
  const items = ['Home', 'Work', 'About', 'Figma', 'React', 'CSS'];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mono-label text-[var(--ink-secondary)]">
          {grouped ? 'Tight inner gaps, wide outer gap → 2 clear groups' : 'Equal spacing everywhere → looks like 1 flat list'}
        </span>
        <button
          type="button"
          onClick={() => setGrouped((g) => !g)}
          className="cursor-pointer border border-[var(--border-strong)] bg-[var(--accent)] px-3 py-1.5 mono-label text-[var(--accent-fg)]"
        >
          {grouped ? 'Break grouping (equal gaps)' : 'Apply proximity grouping'}
        </button>
      </div>
      <div
        className={`flex flex-wrap items-center border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 transition-all ${
          grouped ? 'gap-10' : 'gap-4'
        }`}
      >
        <div className={`flex items-center ${grouped ? 'gap-2' : 'gap-4'}`}>
          {items.slice(0, 3).map((label) => (
            <span
              key={label}
              className="border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 mono-label"
            >
              {label}
            </span>
          ))}
        </div>
        <div className={`flex items-center ${grouped ? 'gap-2' : 'gap-4'}`}>
          {items.slice(3).map((label) => (
            <span
              key={label}
              className="border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-1.5 mono-label"
            >
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function SimilarityDemo() {
  const [mode, setMode] = useState<'consistent' | 'confusing'>('consistent');
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mono-label text-[var(--ink-secondary)]">
          {mode === 'consistent'
            ? 'Actions share one solid style; tags share one subtle style'
            : 'Tags styled like primary buttons trick people into tapping'}
        </span>
        <button
          type="button"
          onClick={() => setMode((m) => (m === 'consistent' ? 'confusing' : 'consistent'))}
          className="cursor-pointer border border-[var(--border-strong)] bg-[var(--accent)] px-3 py-1.5 mono-label text-[var(--accent-fg)]"
        >
          {mode === 'consistent' ? 'Mix styles (bad)' : 'Separate styles (good)'}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6">
        <button
          type="button"
          className="bg-[var(--accent)] px-4 py-2 mono-label text-[var(--accent-fg)]"
        >
          Save draft
        </button>
        <button
          type="button"
          className="bg-[var(--accent)] px-4 py-2 mono-label text-[var(--accent-fg)]"
        >
          Publish
        </button>
        <span
          className={
            mode === 'confusing'
              ? 'bg-[var(--accent)] px-4 py-2 mono-label text-[var(--accent-fg)]'
              : 'border border-[var(--border-hairline)] px-2.5 py-1 mono-label text-[var(--ink-secondary)]'
          }
        >
          Status: Ready (not a button)
        </span>
      </div>
    </div>
  );
}

function CommonRegionDemo() {
  const [showBorders, setShowBorders] = useState(true);
  const cols = [
    { name: 'To Do', cards: ['Wireframe hero', 'Audit contrast'] },
    { name: 'Done', cards: ['Ship tokens', 'Compress images'] },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mono-label text-[var(--ink-secondary)]">
          {showBorders
            ? 'Clear container regions define status immediately'
            : 'Remove regions and cards blend together'}
        </span>
        <button
          type="button"
          onClick={() => setShowBorders((b) => !b)}
          className="cursor-pointer border border-[var(--border-strong)] bg-[var(--accent)] px-3 py-1.5 mono-label text-[var(--accent-fg)]"
        >
          {showBorders ? 'Hide boundaries' : 'Show boundaries'}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {cols.map((col) => (
          <div
            key={col.name}
            className={`p-4 transition-colors ${
              showBorders
                ? 'border border-[var(--border-strong)] bg-[var(--bg-canvas)]'
                : 'border border-transparent bg-transparent'
            }`}
          >
            <p className="mb-3 mono-label text-[var(--ink-tertiary)]">{col.name}</p>
            <div className="space-y-2">
              {col.cards.map((card) => (
                <div
                  key={card}
                  className="border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-[14px]"
                >
                  {card}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function VonRestorffDemo() {
  const [allBright, setAllBright] = useState(false);
  const items = ['Starter', 'Team', 'Recommended', 'Agency', 'Enterprise'];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mono-label text-[var(--ink-secondary)]">
          {allBright ? 'When every item shouts, nothing stands out' : 'One isolated item draws the eye instantly'}
        </span>
        <button
          type="button"
          onClick={() => setAllBright((v) => !v)}
          className="cursor-pointer border border-[var(--border-strong)] bg-[var(--accent)] px-3 py-1.5 mono-label text-[var(--accent-fg)]"
        >
          {allBright ? 'Isolate just one' : 'Highlight everything'}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {items.map((label, i) => {
          const highlighted = allBright || i === 2;
          return (
            <div
              key={label}
              className={`border p-3 text-center mono-label ${
                highlighted
                  ? 'border-[var(--ink-primary)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
              }`}
            >
              {label}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FittsDemo() {
  const [size, setSize] = useState<'small' | 'large'>('large');
  const [hits, setHits] = useState(0);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const startRef = useRef<number>(Date.now());

  const triggerHit = () => {
    const now = Date.now();
    setLastMs(now - startRef.current);
    startRef.current = now;
    setHits((h) => h + 1);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mono-label text-[var(--ink-secondary)]">
          Hits: {hits} {lastMs !== null ? `· Last interval: ${lastMs}ms` : ''}
        </span>
        <button
          type="button"
          onClick={() => setSize((s) => (s === 'large' ? 'small' : 'large'))}
          className="cursor-pointer border border-[var(--border-strong)] bg-[var(--accent)] px-3 py-1.5 mono-label text-[var(--accent-fg)]"
        >
          Target size: {size === 'large' ? 'Large' : 'Tiny (18px)'}
        </button>
      </div>
      <div className="flex h-36 items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
        <button
          type="button"
          onClick={triggerHit}
          className={`cursor-pointer bg-[var(--accent)] font-mono-tabular text-[var(--accent-fg)] transition-all ${
            size === 'large' ? 'h-14 px-8 text-[14px]' : 'h-[18px] px-2 text-[9px]'
          }`}
        >
          Tap target
        </button>
      </div>
    </div>
  );
}

function HickDemo() {
  const [count, setCount] = useState<3 | 12>(3);
  const [picked, setPicked] = useState<string | null>(null);
  const options = Array.from({ length: count }, (_, i) => `Plan 0${i + 1}`);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mono-label text-[var(--ink-secondary)]">
          {picked ? `Selected: ${picked}` : `Choose from ${count} options`}
        </span>
        <button
          type="button"
          onClick={() => {
            setPicked(null);
            setCount((c) => (c === 3 ? 12 : 3));
          }}
          className="cursor-pointer border border-[var(--border-strong)] bg-[var(--accent)] px-3 py-1.5 mono-label text-[var(--accent-fg)]"
        >
          Switch to {count === 3 ? '12 choices' : '3 choices'}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setPicked(opt)}
            className={`cursor-pointer border px-2 py-2 mono-label ${
              picked === opt
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function ParkinsonDemo() {
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, secondsLeft]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5">
      <div>
        <p className="mono-label text-[var(--ink-tertiary)]">Bounded decision window</p>
        <p className="mt-1 font-mono-tabular text-2xl font-medium">
          00:{String(secondsLeft).padStart(2, '0')}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          className="cursor-pointer bg-[var(--accent)] px-3.5 py-2 mono-label text-[var(--accent-fg)]"
        >
          {running ? 'Pause' : 'Start 10s timer'}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setSecondsLeft(10);
          }}
          className="cursor-pointer border border-[var(--border-hairline)] px-3.5 py-2 mono-label"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

function MillerDemo() {
  const [chunked, setChunked] = useState(true);
  const raw = '492817304912';
  const formatted = chunked ? '4928 · 1730 · 4912' : raw;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="mono-label text-[var(--ink-secondary)]">
          12 digits — notice which version you can recall at a glance
        </span>
        <button
          type="button"
          onClick={() => setChunked((c) => !c)}
          className="cursor-pointer border border-[var(--border-strong)] bg-[var(--accent)] px-3 py-1.5 mono-label text-[var(--accent-fg)]"
        >
          {chunked ? 'Show unchunked' : 'Chunk into groups of 4'}
        </button>
      </div>
      <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 text-center font-mono-tabular text-2xl tracking-wider">
        {formatted}
      </div>
    </div>
  );
}

function SerialDemo() {
  const [active, setActive] = useState(0);
  const items = ['Home (First)', 'Work', 'Case Studies', 'Process', 'Blog', 'Contact (Last)'];
  return (
    <div className="space-y-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5">
      <p className="mono-label text-[var(--ink-secondary)]">
        First and last slots command highest recall; middle slots fade.
      </p>
      <div className="flex flex-wrap gap-2">
        {items.map((label, i) => {
          const isEdge = i === 0 || i === items.length - 1;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setActive(i)}
              className={`cursor-pointer border px-3 py-1.5 mono-label ${
                active === i
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : isEdge
                    ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] font-medium'
                    : 'border-[var(--border-hairline)] text-[var(--ink-tertiary)]'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ZeigarnikDemo() {
  const [doneSteps, setDoneSteps] = useState<number[]>([0, 1]);
  const steps = ['Create account', 'Add portfolio link', 'Upload avatar', 'Publish profile'];
  const pct = Math.round((doneSteps.length / steps.length) * 100);

  const toggle = (idx: number) => {
    setDoneSteps((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5">
      <div className="flex items-center justify-between mono-label">
        <span>Profile completion</span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 w-full bg-[var(--border-hairline)]">
        <div
          className="h-full bg-[var(--accent)] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {steps.map((step, i) => {
          const done = doneSteps.includes(i);
          return (
            <button
              key={step}
              type="button"
              onClick={() => toggle(i)}
              className="flex cursor-pointer items-center justify-between border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-3 py-2 text-left mono-label"
            >
              <span className={done ? 'line-through opacity-60' : ''}>{step}</span>
              <span>{done ? 'Done' : 'Open'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DohertyDemo() {
  const [delayMs, setDelayMs] = useState<80 | 1400>(80);
  const [status, setStatus] = useState('Click test to feel response speed');
  const [loading, setLoading] = useState(false);

  const trigger = () => {
    setLoading(true);
    setStatus('Waiting...');
    window.setTimeout(() => {
      setLoading(false);
      setStatus(`Responded in ${delayMs}ms ${delayMs <= 400 ? '(Feels instant <400ms)' : '(Feels sluggish >400ms)'}`);
    }, delayMs);
  };

  return (
    <div className="space-y-4 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setDelayMs(80)}
          className={`cursor-pointer border px-3 py-1.5 mono-label ${
            delayMs === 80
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
              : 'border-[var(--border-hairline)]'
          }`}
        >
          80ms (Fast)
        </button>
        <button
          type="button"
          onClick={() => setDelayMs(1400)}
          className={`cursor-pointer border px-3 py-1.5 mono-label ${
            delayMs === 1400
              ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
              : 'border-[var(--border-hairline)]'
          }`}
        >
          1400ms (Lag)
        </button>
        <button
          type="button"
          onClick={trigger}
          disabled={loading}
          className="ml-auto cursor-pointer bg-[var(--accent)] px-4 py-1.5 mono-label text-[var(--accent-fg)] disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Run action'}
        </button>
      </div>
      <p className="mono-label text-[var(--ink-secondary)]">{status}</p>
    </div>
  );
}

function PostelDemo() {
  const [rawInput, setRawInput] = useState('12 Jan 2027');
  const trimmed = rawInput.replace(/[^\da-zA-Z]/g, ' ').trim();
  const normalized = trimmed
    ? `Accepted & normalized: "${trimmed.replace(/\s+/g, '-')}"`
    : 'Type any phone or date format (spaces, dashes, slashes)';
  return (
    <div className="space-y-3 border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5">
      <label className="block mono-label text-[var(--ink-secondary)]">
        Try messy spacing, slashes, or dashes:
      </label>
      <input
        type="text"
        value={rawInput}
        onChange={(e) => setRawInput(e.target.value)}
        className="w-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-3 py-2 font-mono-tabular text-[14px] text-[var(--ink-primary)]"
      />
      <p className="mono-label text-[var(--ink-primary)]">{normalized}</p>
    </div>
  );
}

const VISUAL_SUMMARIES: Record<NonNullable<UxLawItem['visual']>, { leftLabel: string; leftText: string; rightLabel: string; rightText: string }> = {
  pragnanz: {
    leftLabel: 'Cluttered shape',
    leftText: 'Overlapping strokes, extra labels, and competing containers force the eye to decode parts individually.',
    rightLabel: 'Reduced form',
    rightText: 'Two interlocking geometric forms merge into one unmistakable symbol read in a single glance.',
  },
  jakob: {
    leftLabel: 'Reinvention tax',
    leftText: 'Hiding search bottom-left or moving cart controls forces returning visitors to re-learn basic navigation.',
    rightLabel: 'Familiar grammar',
    rightText: 'Logo top-left, search centered, primary utility top-right lets people act immediately.',
  },
  goalgradient: {
    leftLabel: '0% start',
    leftText: 'Starting completely blank makes progress feel distant and increases early drop-off.',
    rightLabel: 'Head start',
    rightText: 'Showing Step 2 of 5 already complete pulls people toward the finish line faster.',
  },
  peakend: {
    leftLabel: 'Flat ending',
    leftText: 'Dropping users on a blank confirmation leaves a dull final impression despite smooth steps.',
    rightLabel: 'Clear celebratory finish',
    rightText: 'One memorable peak + confident completion receipt anchors positive recall.',
  },
  pareto: {
    leftLabel: 'Diluted polish',
    leftText: 'Spending equal engineering time on rarely opened preferences slows critical workflows.',
    rightLabel: 'Focused 20%',
    rightText: 'Polishing the core 20% of flows removes ~80% of daily friction for users.',
  },
  cognitiveload: {
    leftLabel: 'Dense overload',
    leftText: 'Five simultaneous popups, upsells, and walls of copy exhaust working memory.',
    rightLabel: 'Single clear task',
    rightText: 'One decision per screen with quiet hierarchy keeps user attention available.',
  },
  tesler: {
    leftLabel: 'Exposed wiring',
    leftText: 'Dumping manual settings onto end users passes system complexity onto their shoulders.',
    rightLabel: 'Absorbed by design',
    rightText: 'Sensible automation carries complexity on the engineering side so one tap works.',
  },
  occam: {
    leftLabel: 'Unnecessary chrome',
    leftText: 'Extra decorative cards and redundant controls obscure the primary path.',
    rightLabel: 'Essential only',
    rightText: 'Removing everything that does not serve the task reveals the cleanest solution.',
  },
  aesthetic: {
    leftLabel: 'Rough & hurried',
    leftText: 'Cramped margins and broken alignment make reliable code feel fragile and untrustworthy.',
    rightLabel: 'Crafted calm',
    rightText: 'Intentional typography and alignment earn patience and higher perceived usability.',
  },
};

export function LawInteractiveDemo({ law }: { law: UxLawItem }) {
  if (law.demo === 'visual' && law.visual) {
    const v = VISUAL_SUMMARIES[law.visual];
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
          <span className="mono-label text-[var(--ink-tertiary)]">Avoid · {v.leftLabel}</span>
          <p className="mt-2 text-[14.5px] leading-[1.55] text-[var(--ink-secondary)]">{v.leftText}</p>
        </div>
        <div className="border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-4">
          <span className="mono-label text-[var(--ink-primary)]">Apply · {v.rightLabel}</span>
          <p className="mt-2 text-[14.5px] leading-[1.55] text-[var(--ink-primary)]">{v.rightText}</p>
        </div>
      </div>
    );
  }

  switch (law.demo) {
    case 'proximity':
      return <ProximityDemo />;
    case 'similarity':
      return <SimilarityDemo />;
    case 'commonregion':
      return <CommonRegionDemo />;
    case 'vonrestorff':
      return <VonRestorffDemo />;
    case 'fitts':
      return <FittsDemo />;
    case 'hick':
      return <HickDemo />;
    case 'parkinson':
      return <ParkinsonDemo />;
    case 'miller':
      return <MillerDemo />;
    case 'serial':
      return <SerialDemo />;
    case 'zeigarnik':
      return <ZeigarnikDemo />;
    case 'doherty':
      return <DohertyDemo />;
    case 'postel':
      return <PostelDemo />;
    default:
      return null;
  }
}
