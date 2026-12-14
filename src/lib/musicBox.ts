/* A small original music-box waltz, synthesised live with the Web Audio API.
   No audio file to download: used whenever /public/music.mp3 is not present. */

export type Player = {
  play: () => Promise<void>;
  pause: () => void;
  dispose: () => void;
};

const BEAT = 0.78; // seconds per beat (~77 bpm, 3/4 time)
const BAR = BEAT * 3;

// Chords for a 16-bar loop in D major: [root midi note, is minor]
const CHORDS: [number, boolean][] = [
  [50, false], [47, true], [43, false], [45, false],
  [50, false], [42, true], [43, false], [45, false],
  [50, false], [47, true], [43, false], [45, false],
  [47, true], [43, false], [45, false], [50, false],
];

// Melody per bar: [midi note, length in beats]
const MELODY: [number, number][][] = [
  [[78, 2], [76, 1]],
  [[74, 2], [78, 1]],
  [[79, 2], [78, 1]],
  [[76, 3]],
  [[78, 1], [81, 1], [78, 1]],
  [[76, 1], [73, 1], [76, 1]],
  [[74, 1], [76, 1], [79, 1]],
  [[76, 2], [73, 1]],
  [[81, 2], [79, 1]],
  [[78, 2], [74, 1]],
  [[76, 1], [78, 1], [79, 1]],
  [[81, 3]],
  [[78, 2], [76, 1]],
  [[74, 2], [71, 1]],
  [[73, 1], [76, 1], [79, 1]],
  [[74, 3]],
];

const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function makeReverb(ctx: AudioContext, seconds = 3) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
  }
  const conv = ctx.createConvolver();
  conv.buffer = ir;
  return conv;
}

export function createMusicBox(): Player {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();

  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const dry = ctx.createGain();
  dry.gain.value = 0.75;
  dry.connect(master);

  const reverb = makeReverb(ctx);
  const wet = ctx.createGain();
  wet.gain.value = 0.45;
  reverb.connect(wet).connect(master);

  const bus = ctx.createGain();
  bus.connect(dry);
  bus.connect(reverb);

  /** Music-box tine: sine with a bell-like overtone and a fast decay. */
  const tine = (midi: number, t: number, gain: number, decay: number) => {
    const f = freq(midi);
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(gain, t + 0.005);
    out.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    out.connect(bus);
    for (const [mult, amp] of [[1, 1], [2, 0.28], [3.98, 0.1]] as const) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = f * mult;
      g.gain.value = amp;
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + decay + 0.05);
    }
  };

  /** Soft sustained pad under each bar. */
  const pad = (notes: number[], t: number, len: number) => {
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.03, t + len * 0.4);
    g.gain.linearRampToValueAtTime(0, t + len + 0.6);
    lp.connect(g).connect(bus);
    for (const n of notes) {
      for (const detune of [-4, 4]) {
        const o = ctx.createOscillator();
        o.type = "triangle";
        o.frequency.value = freq(n);
        o.detune.value = detune;
        o.connect(lp);
        o.start(t);
        o.stop(t + len + 0.7);
      }
    }
  };

  const scheduleBar = (i: number, t: number) => {
    const [root, minor] = CHORDS[i];
    const third = root + (minor ? 3 : 4);
    // Waltz arpeggio in eighth notes
    const arp = [root, root + 7, root + 12, third + 12, root + 19, third + 12];
    arp.forEach((n, k) => tine(n, t + k * (BEAT / 2), k === 0 ? 0.08 : 0.05, 1.4));
    pad([root + 12, third + 12, root + 19], t, BAR);
    let beat = 0;
    for (const [n, len] of MELODY[i]) {
      tine(n, t + beat * BEAT, 0.16, 1.2 + len * 0.6);
      beat += len;
    }
  };

  let bar = 0;
  let nextBar = 0;
  let timer: number | undefined;

  const tick = () => {
    while (nextBar < ctx.currentTime + 1.2) {
      scheduleBar(bar, nextBar);
      nextBar += BAR;
      bar = (bar + 1) % CHORDS.length;
    }
  };

  return {
    async play() {
      await ctx.resume();
      if (!nextBar) nextBar = ctx.currentTime + 0.1;
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.6, now + 1.5);
      tick();
      window.clearInterval(timer);
      timer = window.setInterval(tick, 250);
    },
    pause() {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0, now + 0.4);
      window.clearInterval(timer);
      window.setTimeout(() => {
        if (master.gain.value < 0.01) void ctx.suspend();
      }, 450);
    },
    dispose() {
      window.clearInterval(timer);
      void ctx.close();
    },
  };
}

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
