/* Fine-line gypsophila (baby's breath) and small wildflowers, drawn as inline SVG.
   Everything is deterministic (no Math.random) so it renders identically on server and client. */

type Pt = [number, number];

/** A puff of baby's breath: tiny twigs radiating from a point, each ending in a dot. */
function Cluster({ at: [x, y], seed, size = 1 }: { at: Pt; seed: number; size?: number }) {
  const n = 5 + (seed % 3);
  const twigs = Array.from({ length: n }, (_, i) => {
    const ang = (i / n) * Math.PI * 2 + seed * 0.7;
    const len = (5 + ((seed * 7 + i * 13) % 5)) * size;
    const ex = +(x + Math.cos(ang) * len).toFixed(2);
    const ey = +(y + Math.sin(ang) * len).toFixed(2);
    const r = +((1.25 + ((i + seed) % 3) * 0.35) * Math.sqrt(size)).toFixed(2);
    return { ex, ey, r };
  });
  return (
    <g>
      {twigs.map((t, i) => (
        <path key={i} className="bot-twig" d={`M${x} ${y} L${t.ex} ${t.ey}`} />
      ))}
      {twigs.map((t, i) => (
        <circle key={`d${i}`} className="bot-bud" cx={t.ex} cy={t.ey} r={t.r} />
      ))}
      <circle className="bot-bud" cx={x} cy={y} r={1.4 * Math.sqrt(size)} />
    </g>
  );
}

/** A tiny five-petal wildflower. */
function Flower({ at: [x, y], r = 4, turn = 0 }: { at: Pt; r?: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} className="bot-petal" cx={0} cy={-r * 0.62} rx={r * 0.38} ry={r * 0.62} transform={`rotate(${a})`} />
      ))}
      <circle className="bot-heart" r={r * 0.24} />
    </g>
  );
}

/** A slender leaf pointing along `angle` degrees. */
function Leaf({ at: [x, y], angle, len = 12 }: { at: Pt; angle: number; len?: number }) {
  const w = len * 0.28;
  return (
    <path
      className="bot-leaf"
      transform={`translate(${x} ${y}) rotate(${angle})`}
      d={`M0 0 Q${len * 0.45} ${-w} ${len} 0 Q${len * 0.45} ${w} 0 0 Z M0 0 L${len * 0.85} 0`}
    />
  );
}

function Stem({ d }: { d: string }) {
  return <path className="bot-stem" d={d} pathLength={1} />;
}

/** Corner spray, growing from the top-left of its box. Mirror it with the `flip` prop. */
export function CornerSprig({ flip = false, className = "" }: { flip?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 170 230" className={`botanical ${className}`} aria-hidden>
      <g transform={flip ? "translate(170 0) scale(-1 1)" : undefined}>
        {/* main stem falling down the side */}
        <Stem d="M2 2 C30 40 52 82 70 152" />
        <Stem d="M18 26 C34 24 46 18 58 10" />
        <Stem d="M30 52 C48 50 66 46 84 34" />
        <Stem d="M44 84 C62 86 82 82 100 70" />
        <Stem d="M57 114 C70 120 86 122 98 118" />
        <Stem d="M24 40 C22 56 16 70 8 84" />
        <Stem d="M50 98 C44 112 38 126 34 138" />
        {/* secondary stem running along the top edge */}
        <Stem d="M2 8 C40 20 92 24 150 12" />
        <Stem d="M44 20 C48 14 52 10 58 4" />
        <Stem d="M74 22 C78 28 82 32 88 38" />
        <Stem d="M104 20 C108 14 112 10 118 6" />
        <Stem d="M128 16 C132 22 136 26 142 30" />

        <Leaf at={[12, 16]} angle={52} len={14} />
        <Leaf at={[38, 72]} angle={160} len={12} />
        <Leaf at={[64, 132]} angle={30} len={11} />
        <Leaf at={[60, 21]} angle={-12} len={13} />
        <Leaf at={[96, 22]} angle={14} len={11} />

        <Cluster at={[58, 10]} seed={1} />
        <Cluster at={[84, 34]} seed={2} size={1.1} />
        <Cluster at={[100, 70]} seed={3} />
        <Cluster at={[98, 118]} seed={4} size={0.9} />
        <Cluster at={[8, 84]} seed={5} size={0.9} />
        <Cluster at={[34, 138]} seed={6} />
        <Cluster at={[70, 152]} seed={7} size={1.15} />
        <Cluster at={[58, 4]} seed={8} size={0.8} />
        <Cluster at={[88, 38]} seed={9} size={0.8} />
        <Cluster at={[118, 6]} seed={10} size={0.9} />
        <Cluster at={[142, 30]} seed={11} size={0.85} />
        <Cluster at={[150, 12]} seed={12} />

        <Flower at={[30, 30]} r={4.6} turn={12} />
        <Flower at={[74, 98]} r={3.8} turn={40} />
        <Flower at={[124, 22]} r={3.6} turn={-20} />
      </g>
    </svg>
  );
}

/** A low garland for the bottom edge: two sprays meeting in the middle. */
export function BottomGarland({ className = "" }: { className?: string }) {
  const half = (
    <>
      <Stem d="M160 62 C120 58 70 52 12 40" />
      <Stem d="M132 58 C128 48 124 42 118 36" />
      <Stem d="M100 54 C96 62 92 66 86 68" />
      <Stem d="M76 50 C72 40 66 34 58 30" />
      <Stem d="M44 46 C40 54 34 58 26 60" />
      <Leaf at={[146, 60]} angle={-172} len={13} />
      <Leaf at={[88, 52]} angle={-150} len={11} />
      <Leaf at={[52, 47]} angle={-200} len={10} />
      <Cluster at={[118, 36]} seed={3} />
      <Cluster at={[86, 68]} seed={5} size={0.85} />
      <Cluster at={[58, 30]} seed={7} size={1.05} />
      <Cluster at={[26, 60]} seed={9} size={0.85} />
      <Cluster at={[12, 40]} seed={11} />
      <Flower at={[104, 46]} r={3.8} turn={18} />
    </>
  );
  return (
    <svg viewBox="0 0 320 76" className={`botanical ${className}`} aria-hidden>
      <g>{half}</g>
      <g transform="translate(320 0) scale(-1 1)">{half}</g>
      <Flower at={[160, 60]} r={5} />
    </svg>
  );
}

/** A tiny sprig used as a section ornament. */
export function MiniSprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 28" className={`botanical mini-sprig ${className}`} aria-hidden>
      <Stem d="M6 20 C26 14 54 14 74 20" />
      <Stem d="M28 16 C30 10 32 8 34 6" />
      <Stem d="M52 16 C50 10 48 8 46 6" />
      <Leaf at={[18, 18]} angle={-160} len={8} />
      <Leaf at={[62, 18]} angle={-20} len={8} />
      <Cluster at={[34, 6]} seed={2} size={0.6} />
      <Cluster at={[46, 6]} seed={4} size={0.6} />
      <Flower at={[40, 15]} r={3} />
    </svg>
  );
}
