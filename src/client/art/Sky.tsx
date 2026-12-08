import { rng } from '../../shared/engine/rng';

// Everything here is drawn once from a fixed seed: the same sky for every player, no image files.

type Star = { x: number; y: number; r: number; o: number; twinkle: boolean; bright: boolean };

const STARS: Star[] = (() => {
  const rand = rng('siderane-sky');
  return Array.from({ length: 110 }, (_, i) => ({
    x: rand() * 100,
    y: rand() * 78,
    r: 0.5 + rand() * 1.2,
    o: 0.2 + rand() * 0.55,
    twinkle: i % 4 === 0,
    bright: i % 17 === 0,
  }));
})();

/** The night over Siderane, behind every screen. */
export const Sky = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
    <svg width="100%" height="100%">
      <defs>
        <linearGradient id="sky-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b0d2e" />
          <stop offset="0.45" stopColor="#1b1f4b" />
          <stop offset="0.8" stopColor="#33306f" />
          <stop offset="1" stopColor="#5b4275" />
        </linearGradient>
        <radialGradient id="sky-haze" cx="0.5" cy="1" r="0.75">
          <stop offset="0" stopColor="#c9a24b" stopOpacity="0.28" />
          <stop offset="1" stopColor="#c9a24b" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="100%" height="100%" fill="url(#sky-night)" />
      <rect width="100%" height="100%" fill="url(#sky-haze)" />
      {STARS.map((s, i) => (
        <g key={i} className={s.twinkle ? 'twinkle' : undefined} style={{ animationDelay: `${(i % 7) * 0.6}s` }}>
          <circle cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="#ede6d3" opacity={s.o} />
          {s.bright && (
            <circle cx={`${s.x}%`} cy={`${s.y}%`} r={s.r * 3.2} fill="#ede6d3" opacity={0.12} />
          )}
        </g>
      ))}
    </svg>
    {/* slow veils of light crossing the sky, like the breath of the Rosette */}
    <span className="veil" style={{ left: '-20%', top: '6%', background: 'radial-gradient(closest-side, rgb(74 157 143 / 0.22), transparent)' }} />
    <span className="veil" style={{ left: '30%', top: '34%', animationDelay: '-14s', background: 'radial-gradient(closest-side, rgb(201 162 75 / 0.16), transparent)' }} />
    <span className="veil" style={{ left: '-10%', top: '62%', animationDelay: '-27s', background: 'radial-gradient(closest-side, rgb(138 95 134 / 0.3), transparent)' }} />
    <span className="shoot" style={{ left: '60%', top: '6%', animationDelay: '3s' }} />
    <span className="shoot" style={{ left: '8%', top: '12%' }} />
    <span className="shoot" style={{ left: '38%', top: '31%', animationDelay: '6.5s' }} />
  </div>
);

/** The rose window of the Rosette: the mark of the city and of the game. */
export const RosetteMark = ({ size, glow, bloom }: { size: number; glow?: boolean; bloom?: boolean }) => (
  <svg
    width={size}
    height={size}
    viewBox="-50 -50 100 100"
    aria-hidden="true"
    className={bloom === true ? 'bloom overflow-visible' : 'overflow-visible'}
  >
    {glow === true && <circle r="48" fill="#c9a24b" opacity="0.14" className="center-origin halo" />}
    <g fill="none" stroke="#c9a24b" strokeLinecap="round" className="center-origin spin-mark">
      <circle r="42" strokeWidth="2.5" />
      <circle r="35" strokeWidth="1" opacity="0.7" />
      <circle r="12" strokeWidth="2" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        return (
          <g key={i}>
            <path
              d={`M${cos * 12} ${sin * 12} Q${Math.cos(a + 0.26) * 26} ${Math.sin(a + 0.26) * 26} ${cos * 35} ${sin * 35} Q${Math.cos(a - 0.26) * 26} ${Math.sin(a - 0.26) * 26} ${cos * 12} ${sin * 12}`}
              strokeWidth="1.3"
            />
            <path d={`M${cos * 42} ${sin * 42} L${cos * 46} ${sin * 46}`} strokeWidth="2" />
          </g>
        );
      })}
    </g>
    <circle r="4.5" fill="#ede6d3" />
  </svg>
);

type Roof = 'flat' | 'dome' | 'spire' | 'step';
type Building = { x: number; w: number; h: number; roof: Roof };
const ROOFS: readonly Roof[] = ['flat', 'dome', 'step', 'flat', 'dome', 'spire', 'step'];

const row = (seed: string, minH: number, maxH: number): Building[] => {
  const rand = rng(seed);
  const out: Building[] = [];
  let x = -12;
  while (x < 412) {
    const w = 13 + rand() * 24;
    const roof = ROOFS[Math.floor(rand() * ROOFS.length)] ?? 'flat';
    out.push({ x, w, h: minH + rand() * (maxH - minH), roof });
    x += w - 1;
  }
  return out;
};

const outline = (b: Building, base: number): string => {
  const top = base - b.h;
  const right = b.x + b.w;
  const mid = b.x + b.w / 2;
  const walls = `M${b.x} ${base} V${top}`;
  const close = `V${base} Z`;
  if (b.roof === 'dome') return `${walls} A${b.w / 2} ${b.w / 2} 0 0 1 ${right} ${top} ${close}`;
  if (b.roof === 'spire') return `${walls} L${mid} ${top - b.w * 1.1} L${right} ${top} ${close}`;
  if (b.roof === 'step') {
    return `${walls} H${b.x + b.w * 0.25} V${top - 7} H${b.x + b.w * 0.75} V${top} H${right} ${close}`;
  }
  return `${walls} H${right} ${close}`;
};

const FAR = row('far', 26, 62);
const MID = row('mid', 20, 48);
const NEAR = row('near', 10, 30);

const WINDOWS = (() => {
  const rand = rng('windows');
  return [...MID, ...NEAR].flatMap((b, i) => {
    const base = i < MID.length ? 128 : 140;
    return Array.from({ length: Math.floor(rand() * 3) }, () => ({
      x: b.x + 3 + rand() * Math.max(1, b.w - 8),
      y: base - 6 - rand() * Math.max(2, b.h - 10),
    }));
  });
})();

const FADE = 'linear-gradient(to bottom, transparent, black 30%)';

/** The city at the foot of the sky: three depths of roofs, lit windows, and the Rosette far off. */
export const Skyline = ({ className, plain }: { className?: string; plain?: boolean }) => (
  <svg
    viewBox="0 0 400 140"
    preserveAspectRatio="xMidYMax slice"
    className={className ?? 'w-full'}
    // on a wide screen the far roofs are cropped: let them melt into the haze instead of ending in a line
    style={{ maskImage: FADE, WebkitMaskImage: FADE }}
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="rosette-glow">
        <stop offset="0" stopColor="#f3d98a" stopOpacity="0.55" />
        <stop offset="1" stopColor="#c9a24b" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g fill="#34377c" opacity="0.85">
      {FAR.map((b, i) => (
        <path key={i} d={outline(b, 118)} />
      ))}
    </g>
    {/* the Rosette tower, taller than everything */}
    <g display={plain === true ? 'none' : undefined}>
    <circle cx="286" cy="26" r="44" fill="url(#rosette-glow)" className="center-origin halo" />
    <path d="M276 124 V44 L286 30 L296 44 V124 Z" fill="#2a2d6c" />
    <g transform="translate(286 44)">
      <circle r="13" fill="#1b1f4b" stroke="#c9a24b" strokeWidth="1.6" />
      <circle r="4" fill="#f3d98a" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4;
        return (
          <path
            key={i}
            d={`M${Math.cos(a) * 4} ${Math.sin(a) * 4} L${Math.cos(a) * 13} ${Math.sin(a) * 13}`}
            stroke="#c9a24b"
            strokeWidth="1"
          />
        );
      })}
    </g>
    </g>
    <g fill="#23265f">
      {MID.map((b, i) => (
        <path key={i} d={outline(b, 128)} />
      ))}
    </g>
    {/* the observatory: a slit dome and its glass */}
    <g display={plain === true ? 'none' : undefined}>
      <path d="M70 128 V96 A24 24 0 0 1 118 96 V128 Z" fill="#1c1f52" />
      <path d="M94 72 L98 96 H90 Z" fill="#0f1238" />
      <path d="M96 78 L122 60" stroke="#c9a24b" strokeWidth="2.4" strokeLinecap="round" />
    </g>
    <g fill="#14173f">
      {NEAR.map((b, i) => (
        <path key={i} d={outline(b, 140)} />
      ))}
    </g>
    {WINDOWS.map((w, i) => (
      <rect key={i} x={w.x} y={w.y} width="1.8" height="2.6" fill="#f3d98a" opacity={0.35 + (i % 5) * 0.13} />
    ))}
  </svg>
);
