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

  let active = false; // true while the visitor wants music on
  let fadingOut = false;

  const restart = () => {
    fadingOut = false;
    a.currentTime = start;
    if (active) {
      void a.play();
      fadeTo(target, 1200);
    }
  };

  // Loop the chosen section (or the whole file), fading out just before the end
  a.addEventListener("timeupdate", () => {
    const stop = end ?? a.duration;
    if (!active || !Number.isFinite(stop)) return;
    const left = stop - a.currentTime;
    if (left <= 1.4 && !fadingOut) {
      fadingOut = true;
      fadeTo(0, Math.max(left, 0.2) * 1000);
    }
    if (end !== null && a.currentTime >= end) restart();
  });
  a.addEventListener("ended", restart);
  a.addEventListener("error", onError);

  return {
    async play() {
      active = true;
      await a.play();
      fadeTo(target, 1500);
    },
    pause() {
      active = false;
      fadeTo(0, 400, () => a.pause());
    },
    dispose() {
      window.clearInterval(fade);
      a.pause();
      a.removeAttribute("src");
    },
  };
}
