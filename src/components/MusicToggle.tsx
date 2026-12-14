"use client";

type Props = {
  playing: boolean;
  onToggle: () => void;
};

/** Floating round play/pause control for the background music. */
export function MusicToggle({ playing, onToggle }: Props) {
  return (
    <button
      type="button"
      className={`music-toggle ${playing ? "is-playing" : ""}`}
      onClick={onToggle}
      aria-label={playing ? "Pause background music" : "Play background music"}
      aria-pressed={playing}
    >
      {playing ? (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="6.5" cy="18" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="16.5" cy="16" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden>
          <path d="M9 18V6l10-2v12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="6.5" cy="18" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="16.5" cy="16" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M3 3l18 18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )}
      <span className="music-rings" aria-hidden />
    </button>
  );
}
