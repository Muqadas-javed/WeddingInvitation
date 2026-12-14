"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { PetalBurst } from "./Petals";

const BRUSH = 20; // scratch radius in CSS px
const DONE_AT = 0.6; // fraction cleared before the rest fades away

/** Covers its children with a pearly scratch-off layer (canvas). */
export function ScratchReveal({ children, label = "Scratch to reveal" }: { children: ReactNode; label?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [started, setStarted] = useState(false);
  const [done, setDone] = useState(false);
  const startedRef = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const moves = useRef(0);

  // Paint the cover, sized to the content
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    let painted = false;

    const paint = () => {
      const { width, height } = wrap.getBoundingClientRect();
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";

      // pearly white surface
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, "#fdfbf7");
      g.addColorStop(0.45, "#f3ece3");
      g.addColorStop(0.55, "#fbf8f3");
      g.addColorStop(1, "#ebe2d6");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(0, 0, width, height, 16);
      ctx.fill();

      // fine speckle so it reads as a foil/paper surface
      for (let i = 0; i < (width * height) / 60; i++) {
        const x = (i * 97.13) % width;
        const y = (i * 57.71 + (i % 7) * 13) % height;
        ctx.fillStyle = i % 2 ? "rgba(122,140,106,0.07)" : "rgba(255,255,255,0.6)";
        ctx.fillRect(x, y, 1, 1);
      }

      // thin inner border
      ctx.strokeStyle = "rgba(122,140,106,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(7.5, 7.5, width - 15, height - 15, 11);
      ctx.stroke();

      // label
      const font = getComputedStyle(document.body).fontFamily;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#5e5e52";
      ctx.font = `600 ${width < 400 ? 11 : 12}px ${font}`;
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "3px";
      ctx.fillText(label.toUpperCase(), width / 2, height / 2 - 10);
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = "0px";
      ctx.fillStyle = "#7a8c6a";
      ctx.font = `italic 500 ${width < 400 ? 16 : 18}px ${font}`;
      ctx.fillText("the days until we say “qubool hai”", width / 2, height / 2 + 14);

      // small sprig marks either side of the label
      ctx.strokeStyle = "#9caf88";
      ctx.beginPath();
      ctx.moveTo(width / 2 - 120, height / 2 - 10);
      ctx.lineTo(width / 2 - 92, height / 2 - 10);
      ctx.moveTo(width / 2 + 92, height / 2 - 10);
      ctx.lineTo(width / 2 + 120, height / 2 - 10);
      ctx.stroke();
      painted = true;
    };

    const ro = new ResizeObserver(() => {
      // repaint on size changes until someone starts scratching
      if (!painted || !startedRef.current) paint();
    });
    ro.observe(wrap);
    document.fonts?.ready.then(() => {
      if (!startedRef.current) paint();
    });
    return () => ro.disconnect();
  }, [label]);

  const scratchAt = (x: number, y: number) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = BRUSH * 2;
    ctx.beginPath();
    const from = last.current ?? { x, y };
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    last.current = { x, y };
  };

  const clearedFraction = () => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return 0;
    const { data } = ctx.getImageData(0, 0, c.width, c.height);
    let clear = 0;
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * 32) {
      total++;
      if (data[i] < 40) clear++;
    }
    return total ? clear / total : 0;
  };

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const finish = () => {
    setDone(true);
    navigator.vibrate?.(30);
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (done) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!startedRef.current) {
      startedRef.current = true;
      setStarted(true);
    }
    last.current = null;
    const { x, y } = point(e);
    scratchAt(x, y);
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (done || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { x, y } = point(e);
    scratchAt(x, y);
    if (++moves.current % 12 === 0 && clearedFraction() >= DONE_AT) finish();
  };

  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    last.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!done && clearedFraction() >= DONE_AT) finish();
  };

  return (
    <div ref={wrapRef} className={`scratch ${started ? "is-started" : ""} ${done ? "is-done" : ""}`}>
      {children}
      <canvas
        ref={canvasRef}
        className="scratch-cover"
        aria-hidden
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      />
      {!done && (
        <>
          <span className="scratch-sheen" aria-hidden />
          <span className="scratch-hint" aria-hidden>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
              <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5c0 3.6-2.4 6.5-6 6.5-2.3 0-3.7-1-5-2.8L4.6 14.4a1.5 1.5 0 0 1 2.3-1.9L9 14" />
            </svg>
          </span>
          <button type="button" className="sr-only" onClick={finish}>
            Reveal the countdown
          </button>
        </>
      )}
      <PetalBurst />
    </div>
  );
}
