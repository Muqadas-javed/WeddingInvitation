/* Background music player for the song file in /public. */

export type Player = {
  play: () => Promise<void>;
  pause: () => void;
  dispose: () => void;
};

/** Wraps an <audio> file in the same Player interface. Optionally loops only start–end (seconds). */
export function createFilePlayer(
  src: string,
  onError: () => void,
  { start = 0, end = null }: { start?: number; end?: number | null } = {},
): Player {
  const a = new Audio(src);
  a.volume = 0;
  const target = 0.5;
  let fade: number | undefined;

  const fadeTo = (to: number, ms: number, done?: () => void) => {
    window.clearInterval(fade);
    const from = a.volume;
    const t0 = performance.now();
    fade = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      a.volume = from + (to - from) * k;
      if (k === 1) {
        window.clearInterval(fade);
        done?.();
      }
    }, 40);
  };

  // Jump to the chosen start once the file's length is known
  const seekStart = () => {
    if (start > 0 && start < a.duration) a.currentTime = start;
  };
  if (start > 0) a.addEventListener("loadedmetadata", seekStart, { once: true });

  // Loop the chosen section (or the whole file)
  a.addEventListener("timeupdate", () => {
    if (end !== null && a.currentTime >= end) a.currentTime = start;
  });
  a.addEventListener("ended", () => {
    a.currentTime = start;
    void a.play();
  });
  a.addEventListener("error", onError);

  return {
    async play() {
      await a.play();
      fadeTo(target, 1500);
    },
    pause() {
      fadeTo(0, 400, () => a.pause());
    },
    dispose() {
      window.clearInterval(fade);
      a.pause();
      a.removeAttribute("src");
    },
  };
}
