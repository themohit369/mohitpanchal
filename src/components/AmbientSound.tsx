import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Ambient sound for the portfolio — plays the pad loop file
 * (public/sounds/ambient-pad.mp3). OFF by default and never auto-loaded:
 * the file stays in the site but is only fetched when the user taps the
 * wave toggle in the header. Low volume, pauses while the tab is hidden,
 * resumes when visible again if it was on.
 */
const STORAGE_KEY = 'mp-ambient-sound';
const SRC = '/sounds/ambient-pad.mp3';
const VOLUME = 0.12;

export function AmbientSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Always off on load — the sound must never auto-load or auto-play.
  const [enabled, setEnabled] = useState<boolean>(false);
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
        // Play is only attempted from the toggle (a user gesture), so this
        // should rarely fail; the next toggle tap retries.
      });
  }, []);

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
    // Sync the ref immediately: tryPlay reads it, and the effect that syncs
    // it runs after render — too late for this tap.
    enabledRef.current = next;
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
        preload="none"
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={enabled ? 'Turn ambient sound off' : 'Turn ambient sound on'}
        title={enabled ? 'Ambient sound on — click to mute' : 'Ambient sound off — click to play'}
        className="inline-flex cursor-pointer items-center justify-center text-[var(--ink-primary)] transition-opacity hover:opacity-70"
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
