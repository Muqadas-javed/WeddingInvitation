"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";

/** Splits text into letters that rise in one by one (screen readers get the plain text). */
export function SplitText({
  text,
  className = "",
  delay = 0,
  step = 45,
}: {
  text: string;
  className?: string;
  delay?: number;
  step?: number;
}) {
  const words = text.split(" ");
  const offsets = words.map((_, i) =>
    words.slice(0, i).reduce((n, w) => n + w.length, 0),
  );

  return (
    <span className={`split ${className}`}>
      <span className="sr-only">{text}</span>
      {words.map((word, wi) => (
        <span key={wi} aria-hidden>
          <span className="word">
            {[...word].map((ch, ci) => (
              <span
                key={ci}
                className="ch"
                style={{ "--delay": `${delay + (offsets[wi] + ci) * step}ms` } as CSSProperties}
              >
                {ch}
              </span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

/** 3D tilt towards the pointer plus a spotlight that follows it. */
export function TiltCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    if (e.pointerType === "mouse") {
      el.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
      el.style.setProperty("--ry", `${(x - 0.5) * 14}deg`);
    }
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div ref={ref} className={`tilt ${className}`} onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </div>
  );
}
