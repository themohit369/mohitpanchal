import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Ambient sound for the portfolio — plays the pad loop file
 * (public/sounds/ambient-pad.mp3, the rendered Cmaj9 pad).
 * On by default, low volume, remembered across refreshes, starts on the
 * first click/keypress (browsers block sound until a user gesture), and a
 * wave toggle in the header to switch it off manually.
 */
const STORAGE_KEY = 'mp-ambient-sound';
const SRC = '/sounds/ambient-pad.mp3';
const VOLUME = 0.12;

export function AmbientSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== 'off';
    } catch {
      return true;
    }
  });
  const [playing, setPlaying] = useState(false);
  const enabledRef = useRef(enabled);

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const tryPlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !enabledRef.current) return;
    audio.volume = VOLUME;
    void audio
      .play()
      .then(() => setPlaying(true))
      .catch(() => {
        // Not allowed yet (no user gesture) — the first-click listener retries.
      });
  }, []);

  // Auto-start: try at once, and again on the first click/keypress —
  // browsers block sound until a user gesture, so the first interaction
  // is what actually starts it.
  useEffect(() => {
    if (!enabled) return;
    tryPlay();
    window.addEventListener('pointerdown', tryPlay, { once: true });
    window.addEventListener('keydown', tryPlay, { once: true });
    return () => {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };
  }, [enabled, tryPlay]);

  // Pause while the tab is hidden, resume when visible again.
  useEffect(() => {
    const onVis = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        audio.pause();
        setPlaying(false);
      } else if (enabledRef.current) {
        tryPlay();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [tryPlay]);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      // Storage unavailable — the toggle still works for this visit.
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (next) tryPlay();
    else {
      audio.pause();
      setPlaying(false);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={SRC}
        loop
        preload="auto"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={enabled ? 'Turn ambient sound off' : 'Turn ambient sound on'}
        title={enabled ? 'Ambient sound on — click to mute' : 'Ambient sound off — click to play'}
        className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-[var(--border-hairline)] bg-[var(--bg-elevated)] text-[var(--ink-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]"
      >
        <span
          className={`block h-4 w-4 overflow-hidden ${playing ? '' : 'opacity-40'}`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 48 24"
            className={`h-4 w-8 ${playing ? 'mp-sound-wave-flow' : ''}`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M0 12 Q2 0 4 12 T8 12 T12 12 T16 12 T20 12 T24 12 T28 12 T32 12 T36 12 T40 12 T44 12 T48 12" />
          </svg>
        </span>
      </button>
    </>
  );
}
