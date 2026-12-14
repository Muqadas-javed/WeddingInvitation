import type { CSSProperties } from "react";

/* Deterministic values (no Math.random) so server and client render the same markup. */

type Kind = "petal" | "bud" | "blossom";
const KINDS: Kind[] = ["petal", "bud", "blossom", "petal", "bud"];

const FALLING = Array.from({ length: 16 }, (_, i) => ({
  kind: KINDS[i % KINDS.length],
  left: (i * 61.8) % 100,
  size: 7 + ((i * 5) % 9),
  duration: 16 + ((i * 7) % 10),
  delay: -((i * 3.7) % 20),
  sway: 6 + (i % 4) * 2,
  opacity: 0.45 + ((i * 3) % 4) * 0.1,
}));

function Shape({ kind }: { kind: Kind }) {
  if (kind === "petal") {
    return (
      <svg viewBox="0 0 20 20" aria-hidden>
        <path d="M10 1 C16 5 16 14 10 19 C4 14 4 5 10 1 Z" fill="#e3c8c1" stroke="#c9a39b" strokeWidth="0.6" />
      </svg>
    );
  }
  if (kind === "bud") {
    return (
      <svg viewBox="0 0 20 20" aria-hidden>
        <circle cx="10" cy="10" r="6" fill="#f8f2ea" stroke="#9caf88" strokeWidth="1" />
        <circle cx="10" cy="10" r="2" fill="#9caf88" opacity="0.6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="10" cy="5.5" rx="2.6" ry="4.2" fill="#f8efec" stroke="#9caf88" strokeWidth="0.6" transform={`rotate(${a} 10 10)`} />
      ))}
      <circle cx="10" cy="10" r="1.6" fill="#7a8c6a" opacity="0.7" />
    </svg>
  );
}

/** Slowly drifting petals and baby's-breath buds behind the invitation. */
export function FallingPetals() {
  return (
    <div className="petals" aria-hidden>
      {FALLING.map((p, i) => (
        <span
          key={i}
          className="petal"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
              "--sway": `${p.sway}s`,
            } as CSSProperties
          }
        >
          <span className="petal-inner">
            <Shape kind={p.kind} />
          </span>
        </span>
      ))}
    </div>
  );
}

const BURST = Array.from({ length: 18 }, (_, i) => {
  const ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.15;
  const dist = 90 + ((i * 37) % 80);
  return {
    kind: KINDS[i % KINDS.length],
    tx: +(Math.cos(ang) * dist).toFixed(1),
    ty: +(Math.sin(ang) * dist - 30).toFixed(1),
    rot: (i * 47) % 360,
    size: 13 + (i % 4) * 4,
    delay: (i % 5) * 40,
  };
});

/** A one-off burst of petals from the wax seal as the envelope opens. */
export function PetalBurst() {
  return (
    <div className="burst" aria-hidden>
      {BURST.map((p, i) => (
        <span
          key={i}
          style={
            {
              width: p.size,
              height: p.size,
              "--tx": `${p.tx}px`,
              "--ty": `${p.ty}px`,
              "--rot": `${p.rot}deg`,
              animationDelay: `${p.delay}ms`,
            } as CSSProperties
          }
        >
          <Shape kind={p.kind} />
        </span>
      ))}
    </div>
  );
}
