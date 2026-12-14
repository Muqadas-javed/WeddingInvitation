"use client";

import { startTransition, useEffect, useState } from "react";

function diff(target: number, now: number) {
  const ms = Math.max(0, target - now);
  return {
    done: ms === 0,
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms / 3_600_000) % 24),
    minutes: Math.floor((ms / 60_000) % 60),
    seconds: Math.floor((ms / 1000) % 60),
  };
}

const DIGITS = "0123456789".split("");

/** Odometer: each digit is a rolling column of 0–9. */
function Odometer({ value }: { value: number }) {
  const text = String(value).padStart(2, "0");
  return (
    <span className="odometer" aria-hidden>
      {[...text].map((d, i) => (
        <span className="digit" key={text.length - i}>
          <span className="digit-col" style={{ transform: `translateY(${-Number(d) * 1.1}em)` }}>
            {DIGITS.map((n) => (
              <span key={n}>{n}</span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

export function Countdown({ dateISO }: { dateISO: string }) {
  const target = new Date(dateISO).getTime();
  // null until mounted: the clock is only read in the browser, after hydration
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => startTransition(() => setNow(Date.now()));
    // short pause so the digits visibly roll up from 00
    const first = window.setTimeout(tick, 400);
    const id = window.setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const t = now === null ? null : diff(target, now);

  if (t?.done) {
    return (
      <p className="countdown-done">
        The celebration has begun
      </p>
    );
  }

  const units: [string, number][] = [
    ["Days", t?.days ?? 0],
    ["Hours", t?.hours ?? 0],
    ["Minutes", t?.minutes ?? 0],
    ["Seconds", t?.seconds ?? 0],
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      <span className="sr-only">
        {t ? `${t.days} days, ${t.hours} hours and ${t.minutes} minutes to go` : ""}
      </span>
      {units.map(([label, value]) => (
        <div key={label} className="count-card">
          <Odometer value={value} />
          <span className="count-label">{label}</span>
        </div>
      ))}
    </div>
  );
}
