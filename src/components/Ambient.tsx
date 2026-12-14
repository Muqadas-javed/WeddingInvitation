"use client";

import { useEffect, useRef } from "react";

/* Deterministic petal positions (no Math.random during render → SSR-safe) */
const PETALS = Array.from({ length: 14 }, (_, i) => ({
  left: (i * 71.9) % 100,
  delay: (i * 1.37) % 14,
  duration: 12 + (i % 6) * 1.6,
  size: 10 + (i % 4) * 4,
  drift: i % 2 === 0 ? 60 : -60,
}));

/**
 * Fixed background layers: soft ivory gradients, falling petals,
 * interactive gold dust (canvas), film grain and a soft cursor glow. Listens for the "invite:burst" window
 * event to fire a burst of gold confetti from the centre of the screen.
 */
export function Ambient() {
  return (
    <div className="ambient" aria-hidden>
      <div className="petals">
        {PETALS.map((p, i) => (
          <span
            key={i}
            style={
              {
                left: `${p.left}%`,
                width: p.size,
                height: p.size * 1.3,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
                "--drift": `${p.drift}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <GoldDust />
      <CursorGlow />
      <div className="grain" />
    </div>
  );
}

type Dust = { x: number; y: number; vx: number; vy: number; r: number; a: number; tw: number };
type Confetti = {
  x: number; y: number; vx: number; vy: number;
  w: number; h: number; rot: number; vr: number; life: number; color: string;
};

const CONFETTI_COLORS = ["#d8b56c", "#c19a4b", "#9a7330", "#ead39a", "#ecc9c3"];

function makeSprite() {
  const s = document.createElement("canvas");
  s.width = s.height = 64;
  const g = s.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,246,216,1)");
  grad.addColorStop(0.22, "rgba(214,178,100,0.95)");
  grad.addColorStop(0.5, "rgba(193,154,75,0.3)");
  grad.addColorStop(1, "rgba(193,154,75,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return s;
}

function GoldDust() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sprite = makeSprite();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const dust: Dust[] = Array.from({ length: w < 640 ? 40 : 80 }, () => ({
      x: rand(0, w),
      y: rand(0, h),
      vx: rand(-0.12, 0.12),
      vy: rand(-0.4, -0.08),
      r: rand(1.5, 5),
      a: rand(0, Math.PI * 2),
      tw: rand(0.01, 0.04),
    }));
    let confetti: Confetti[] = [];
    const pointer = { x: -9999, y: -9999 };

    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -9999;
    };
    const onBurst = () => {
      for (let i = 0; i < 160; i++) {
        const ang = rand(0, Math.PI * 2);
        const sp = rand(3, 11);
        confetti.push({
          x: w / 2,
          y: h / 2,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 3,
          w: rand(4, 9),
          h: rand(8, 14),
          rot: rand(0, Math.PI),
          vr: rand(-0.25, 0.25),
          life: 1,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        });
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("invite:burst", onBurst);

    let raf = 0;
    const frame = () => {
      ctx.clearRect(0, 0, w, h);

      for (const p of dust) {
        p.a += p.tw;
        p.x += p.vx;
        p.y += p.vy;
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) {
          const d = Math.sqrt(d2) || 1;
          const f = ((130 - d) / 130) * 2.2;
          p.x += (dx / d) * f;
          p.y += (dy / d) * f;
        }
        if (p.y < -20) {
          p.y = h + 20;
          p.x = rand(0, w);
        }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;
        ctx.globalAlpha = 0.15 + 0.7 * (0.5 + 0.5 * Math.sin(p.a));
        const s = p.r * 4;
        ctx.drawImage(sprite, p.x - s / 2, p.y - s / 2, s, s);
      }

      if (confetti.length) {
        confetti = confetti.filter((c) => c.life > 0 && c.y < h + 40);
        for (const c of confetti) {
          c.vx *= 0.985;
          c.vy = c.vy * 0.985 + 0.12;
          c.x += c.vx;
          c.y += c.vy;
          c.rot += c.vr;
          c.life -= 0.0055;
          ctx.globalAlpha = Math.max(0, Math.min(1, c.life * 1.4));
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.rotate(c.rot);
          // fake 3D flip: squash the width with the rotation
          ctx.scale(Math.cos(c.rot * 2), 1);
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    if (!reduce) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("invite:burst", onBurst);
    };
  }, []);

  return <canvas ref={ref} className="gold-dust" />;
}

function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    let raf = 0;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let x = tx;
    let y = ty;
    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    const loop = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <div ref={ref} className="cursor-glow" />;
}
