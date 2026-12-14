/* Misty, out-of-focus foliage in deep sage greens, like a softly blurred garden photo.
   Pure SVG (deterministic, no image request). */

type Branch = { d: string; leaves: [number, number, number, number][]; tone: number; blur: number };

// leaves: [x, y, rotation, size]
const BRANCHES: Branch[] = [
  {
    d: "M-20 60 C60 90 120 70 190 120",
    leaves: [[20, 72, -20, 22], [60, 84, 25, 26], [98, 80, -30, 24], [140, 96, 30, 28], [178, 112, -15, 22]],
    tone: 0,
    blur: 6,
  },
  {
    d: "M420 30 C340 70 300 60 230 110",
    leaves: [[392, 44, 200, 24], [350, 62, 150, 28], [310, 70, 210, 26], [268, 90, 160, 24]],
    tone: 1,
    blur: 5,
  },
  {
    d: "M-30 420 C50 380 110 400 170 350",
    leaves: [[10, 406, -40, 26], [52, 392, 20, 30], [96, 394, -25, 28], [140, 372, 30, 26]],
    tone: 1,
    blur: 7,
  },
  {
    d: "M430 470 C350 420 300 440 250 390",
    leaves: [[400, 452, 220, 30], [356, 432, 160, 26], [312, 428, 210, 28], [272, 404, 150, 24]],
    tone: 0,
    blur: 8,
  },
  {
    d: "M-10 250 C40 230 70 240 110 215",
    leaves: [[16, 244, -10, 18], [48, 236, 30, 20], [86, 228, -20, 18]],
    tone: 2,
    blur: 3,
  },
  {
    d: "M410 260 C370 240 340 250 300 225",
    leaves: [[388, 252, 190, 18], [354, 244, 150, 20], [320, 236, 200, 18]],
    tone: 2,
    blur: 3,
  },
];

const TONES = ["#2f3a2a", "#465540", "#6f8160"];

export function ForestBackdrop() {
  return (
    <div className="forest-backdrop" aria-hidden>
      <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="mist-a" cx="50%" cy="30%" r="60%">
            <stop offset="0%" stopColor="#c9d4bd" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#c9d4bd" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="mist-b" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8e2d4" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#e8e2d4" stopOpacity="0" />
          </radialGradient>
          {[3, 5, 6, 7, 8].map((b) => (
            <filter key={b} id={`fb${b}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation={b} />
            </filter>
          ))}
        </defs>

        {BRANCHES.map((br, i) => (
          <g key={i} filter={`url(#fb${br.blur})`} className={`forest-branch fb-${i % 3}`}>
            <path d={br.d} fill="none" stroke={TONES[br.tone]} strokeWidth="3" strokeLinecap="round" />
            {br.leaves.map(([x, y, r, s], k) => (
              <ellipse
                key={k}
                cx={x}
                cy={y}
                rx={s * 0.42}
                ry={s}
                fill={TONES[(br.tone + k) % 3]}
                opacity={0.85}
                transform={`rotate(${r} ${x} ${y})`}
              />
            ))}
          </g>
        ))}

        <rect width="400" height="500" fill="url(#mist-a)" />
        <ellipse className="forest-mist" cx="200" cy="260" rx="260" ry="120" fill="url(#mist-b)" />
      </svg>
    </div>
  );
}
