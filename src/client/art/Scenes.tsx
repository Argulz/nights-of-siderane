import type { Scene, StepType } from '../../shared/engine';

// Each night opens on a small painted scene. Light comes from the lamps, so every figure is a
// dark shape with a warm edge on the side that faces them.
const INK = '#0a0c2a';
const STONE = '#2b2e6e';
const WARM = '#f3d98a';
const RIM = { stroke: '#e6c475', strokeWidth: 0.9, strokeOpacity: 0.8 };
const FOLD = { fill: 'none', stroke: '#e6c475', strokeWidth: 0.6, strokeOpacity: 0.3, strokeLinecap: 'round' as const };

type Pose = 'stand' | 'lift' | 'kneel';
type TravelerProps = { x: number; y: number; scale?: number; pose?: Pose; flip?: boolean };

/** The same traveler, down on one knee: the lantern set on the ground, a hand out to the marks. */
const Kneeling = () => (
  <>
    <ellipse cx="24" cy="72.5" rx="27" ry="2.6" fill="#05061a" opacity="0.55" />
    <path d="M-8 71 L30 69" stroke="#8a6f33" strokeWidth="1.8" strokeLinecap="round" />
    <ellipse cx="50" cy="72" rx="14" ry="2.4" fill={WARM} opacity="0.2" />
    <circle cx="50" cy="66" r="11" fill={WARM} opacity="0.2" className="center-origin halo" />
    <rect x="47.4" y="63" width="5.2" height="7" rx="1.2" fill={WARM} />
    <path d="M47 63 H53 L50 60 Z" fill="#8a6f33" />
    <rect x="0" y="40" width="12" height="17" rx="4" fill={INK} {...RIM} />
    <path d="M22 33 C11 36 5 52 2 72 H42 C41 60 37 42 22 33 Z" fill={INK} {...RIM} />
    <path d="M14 46 C12 56 11 64 10 72 M26 46 C28 56 30 64 31 72" {...FOLD} />
    <path d="M30 46 L43 50" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <path d="M30 46 L43 50" stroke="#e6c475" strokeWidth="0.7" strokeOpacity="0.6" strokeLinecap="round" />
    <g transform="translate(5 19) rotate(8 20 10)">
      <path d="M11 13 C9 0 31 0 29 13 C27 20 13 20 11 13 Z" fill={INK} {...RIM} />
      <path d="M15 12 C15 6 25 6 25 12 C24 16 16 16 15 12 Z" fill="#05061a" />
    </g>
  </>
);

/** You: hooded, a pack on the back, a crook with a small lantern that lights your way. */
export const Traveler = ({ x, y, scale = 1, pose = 'stand', flip }: TravelerProps) => (
  <g transform={`translate(${x} ${y}) scale(${scale})${flip === true ? ' translate(40 0) scale(-1 1)' : ''}`}>
    {pose === 'kneel' ? <Kneeling /> : <Standing lift={pose === 'lift'} />}
  </g>
);

const Standing = ({ lift }: { lift: boolean }) => (
  <>
    <ellipse cx="20" cy="72.5" rx="20" ry="2.6" fill="#05061a" opacity="0.55" />
    <rect x="3" y="24" width="12" height="19" rx="4" fill={INK} {...RIM} />
    {/* lifted: the crook swings forward to throw its light on what is being read */}
    <g transform={lift ? 'rotate(16 38 44)' : undefined}>
      <path d="M36 12 L40 72" stroke="#8a6f33" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M36 12 Q35 3 42 3 Q48 3 47 9" fill="none" stroke="#8a6f33" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="47" cy="14" r={lift ? 13 : 9} fill={WARM} opacity="0.2" className="center-origin halo" />
      <g className="top-origin sway">
        <path d="M47 9 V11" stroke="#8a6f33" strokeWidth="0.8" />
        <rect x="44.6" y="11" width="4.8" height="6" rx="1.2" fill={WARM} />
      </g>
    </g>
    <path
      d="M20 16 C12 20 8 34 6 50 C5 60 4 66 2 72 H38 C36 62 35 52 33 40 C31 28 28 20 20 16 Z"
      fill={INK}
      {...RIM}
    />
    <path d="M14 30 C13 46 11 60 10 72 M24 32 C25 48 26 60 27 72 M19 44 C19 54 18 64 18 72" {...FOLD} />
    <path d="M26 30 L36 34" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <path d="M26 30 L36 34" stroke="#e6c475" strokeWidth="0.7" strokeOpacity="0.6" strokeLinecap="round" />
    <path d="M11 13 C9 0 31 0 29 13 C27 20 13 20 11 13 Z" fill={INK} {...RIM} />
    <path d="M15 12 C15 6 25 6 25 12 C24 16 16 16 15 12 Z" fill="#05061a" />
  </>
);

/** The lamplighter: a long coat, a tall hat, and a pole that reaches the stars. */
const Lamplighter = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="20" cy="74.5" rx="19" ry="2.6" fill="#05061a" opacity="0.55" />
    <circle cx="48" cy="-34" r="15" fill={WARM} opacity="0.2" className="center-origin halo" />
    <path d="M30 24 L47 -30" stroke="#c9a24b" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M48 -43 L50.6 -36.6 L57 -34 L50.6 -31.4 L48 -25 L45.4 -31.4 L39 -34 L45.4 -36.6 Z" fill={WARM} />
    <path d="M20 16 C11 22 9 52 6 74 H36 C33 52 31 22 20 16 Z" fill={INK} {...RIM} />
    <path d="M15 30 C14 48 12 62 11 74 M25 30 C26 48 28 62 29 74" {...FOLD} />
    <path d="M12 44 H29" stroke="#e6c475" strokeWidth="0.8" strokeOpacity="0.5" />
    <path d="M25 24 L31 23" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
    <circle cx="20" cy="9" r="6" fill={INK} {...RIM} />
    <path d="M9 5 H31 L27 -9 H13 Z" fill={INK} {...RIM} />
    <path d="M12.5 1 H27.5" stroke="#e6c475" strokeWidth="1" strokeOpacity="0.6" />
  </g>
);

/** The keeper of hours: hooded, carrying a ringed sphere that tells the night's time. */
const Keeper = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="20" cy="76.5" rx="22" ry="2.8" fill="#05061a" opacity="0.55" />
    <path d="M20 14 C6 22 4 54 0 76 H40 C36 54 34 22 20 14 Z" fill={INK} {...RIM} />
    <path d="M12 32 C10 50 8 64 6 76 M28 32 C30 50 32 64 34 76 M20 40 V76" {...FOLD} />
    <path d="M9 13 C8 -3 32 -3 31 13 C28 6 12 6 9 13 Z" fill={INK} {...RIM} />
    <circle cx="20" cy="10" r="5.5" fill="#05061a" />
    <circle cx="-7" cy="40" r="17" fill={WARM} opacity="0.13" className="center-origin halo" />
    <g transform="translate(-7 40)" fill="none" stroke="#c9a24b" strokeLinecap="round">
      <circle r="11" strokeWidth="1.6" />
      <g className="center-origin spin-mark">
        <ellipse rx="11" ry="4" strokeWidth="1" />
        <ellipse rx="4" ry="11" strokeWidth="1" />
      </g>
      <circle r="2.2" fill={WARM} stroke="none" />
    </g>
  </g>
);

/** The observatory gate: a domed arch, two closed leaves, and a flame on each side. */
const Gate = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-46 70 V4 A46 46 0 0 1 46 4 V70 Z" fill="#1a1d50" {...RIM} />
    <path d="M-40 70 V5 A40 40 0 0 1 40 5 V70" fill="none" stroke="#e6c475" strokeWidth="0.6" strokeOpacity="0.35" />
    <path d="M-30 -34 A30 30 0 0 1 30 -34 Z" fill="#1a1d50" {...RIM} />
    <path d="M0 -64 V-50 M-5 -58 H5" stroke="#c9a24b" strokeWidth="1.4" strokeLinecap="round" />
    <path d="M-32 70 V8 A32 32 0 0 1 32 8 V70 Z" fill={INK} />
    <path d="M0 -24 V70" stroke="#c9a24b" strokeWidth="0.8" opacity="0.6" />
    <g fill="none" stroke="#c9a24b" strokeWidth="1.3">
      <circle cx="-9" cy="34" r="4.5" />
      <circle cx="9" cy="34" r="4.5" />
      <path d="M-32 8 A32 32 0 0 1 32 8" opacity="0.5" />
      <path d="M-22 70 V14 M22 70 V14" strokeWidth="0.6" opacity="0.35" />
    </g>
    {[-62, 62].map((bx) => (
      <g key={bx} transform={`translate(${bx} 44)`}>
        <circle cy="-8" r="15" fill="#d9694a" opacity="0.2" className="center-origin halo" />
        <path d="M-6 0 H6 L3.5 26 H-3.5 Z" fill={INK} {...RIM} />
        <g className="base-origin flicker" style={{ animationDelay: `${bx > 0 ? 0.35 : 0}s` }}>
          <path d="M0 -17 C7 -8 5 -3 0 0 C-5 -3 -7 -8 0 -17 Z" fill={WARM} />
          <path d="M0 -9 C3 -5 2 -2 0 0 C-2 -2 -3 -5 0 -9 Z" fill="#d9694a" />
        </g>
      </g>
    ))}
  </g>
);

/** A milestone whose carved marks catch the lamplight: the kind the traveler stops to read. */
const Milestone = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="14" cy="46" rx="20" ry="2.6" fill="#05061a" opacity="0.55" />
    <circle cx="14" cy="22" r="26" fill={WARM} opacity="0.1" className="center-origin halo" />
    <path d="M-3 46 H31 V41 H-3 Z" fill="#1c1f52" {...RIM} />
    <path d="M0 41 V13 A14 14 0 0 1 28 13 V41 Z" fill={STONE} {...RIM} />
    <path d="M22 4 A14 14 0 0 1 28 13 V41 H23 Z" fill="#3a3d86" opacity="0.7" />
    <g fill="none" stroke={WARM} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 8 V16 M10 12 H18 M11 9 L17 15 M17 9 L11 15" />
      <path d="M8 23 Q14 17 20 23" />
      <path d="M9 30 L14 26 L19 30 M9 35 H19" opacity="0.8" />
    </g>
  </g>
);

/** A street lamp on a curved iron arm, throwing a pool of light on the road. */
const StreetLamp = ({ x, y, flip, out }: { x: number; y: number; flip?: boolean; out?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip === true ? -1 : 1} 1)`}>
    {out !== true && (
      <>
        <path d="M12 -44 L36 6 H-14 Z" fill={WARM} opacity="0.07" />
        <ellipse cx="11" cy="1" rx="26" ry="3.4" fill={WARM} opacity="0.16" />
        <circle cx="12" cy="-48" r="16" fill={WARM} opacity="0.17" className="center-origin halo" />
      </>
    )}
    {/* a lamp just put out still smokes */}
    {out === true && (
      <path d="M12 -62 q-4 -6 0 -11 q4 -5 0 -11" fill="none" stroke="#8a5f86" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
    )}
    <path d="M-3 0 H3 L1.6 -8 H-1.6 Z" fill={INK} />
    <path d="M0 -6 V-52 Q0 -62 9 -62 H12 V-56" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M7.5 -56 H16.5 L15 -44 H9 Z" fill={out === true ? '#34377c' : WARM} />
    <path d="M6.5 -56 H17.5 L12 -60 Z M8.5 -44 H15.5" fill={INK} stroke={INK} strokeWidth="1.2" />
  </g>
);

/** A few written marks: what the traveler has come to read tonight. */
const Marks = ({ x, y, scale = 1, ink = WARM }: { x: number; y: number; scale?: number; ink?: string }) => (
  <g
    transform={`translate(${x} ${y}) scale(${scale})`}
    fill="none"
    stroke={ink}
    strokeWidth="1.3"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M0 -4 V4 M-4 0 H4 M-3 -3 L3 3 M3 -3 L-3 3" />
    <path d="M9 3 Q14 -5 19 3" />
    <path d="M24 3 L28 -3 L32 3 M24 -4 H32" />
  </g>
);

const SHADE = '#3a3d86';

/** The great arch at the edge of the city, with the marks cut above its opening. */
const Arch = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cy="1" rx="58" ry="3" fill="#05061a" opacity="0.5" />
    <path d="M-24 0 V-34 A24 24 0 0 1 24 -34 V0 Z" fill={WARM} opacity="0.12" />
    <path d="M-46 0 V-78 H46 V0 H24 V-34 A24 24 0 0 0 -24 -34 V0 Z" fill={STONE} {...RIM} />
    <path d="M34 0 V-78 H46 V0 Z" fill={SHADE} opacity="0.6" />
    <path d="M-50 -78 H50 V-84 H-50 Z" fill="#1c1f52" {...RIM} />
    <path d="M-30 -34 A30 30 0 0 1 30 -34 M-46 -56 H46" fill="none" stroke="#e6c475" strokeWidth="0.6" strokeOpacity="0.4" />
    <circle cy="-67" r="24" fill={WARM} opacity="0.12" className="center-origin halo" />
    <Marks x={-16} y={-67} />
  </g>
);

/** A tower leaning over the street, with writing on its base. */
const Tower = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="-4" cy="1" rx="34" ry="3" fill="#05061a" opacity="0.5" />
    <g transform="rotate(-8)">
      <path d="M-19 0 L-14 -130 H14 L19 0 Z" fill={STONE} {...RIM} />
      <path d="M8 -130 H14 L19 0 H11 Z" fill={SHADE} opacity="0.6" />
      <path d="M-17.5 -40 H17.5 M-16 -84 H16" stroke="#e6c475" strokeWidth="0.6" strokeOpacity="0.4" />
      {[-98, -68, -52].map((wy) => (
        <path key={wy} d={`M-3 ${wy} v-6 a3 3 0 0 1 6 0 v6 Z`} fill={WARM} opacity={wy === -68 ? 0.9 : 0.5} />
      ))}
      <path d="M-24 0 H24 V-7 H-24 Z" fill="#1c1f52" {...RIM} />
      <circle cy="-22" r="22" fill={WARM} opacity="0.12" className="center-origin halo" />
      <Marks x={-13} y={-22} scale={0.8} />
    </g>
  </g>
);

/** A house front with a closed shutter, and a notice nailed to it. */
const Shutter = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-66 0 V-124 H66 V0 Z" fill="#191b50" stroke="#34377c" strokeWidth="0.8" />
    <path d="M-66 -96 H-40 M-52 -88 H-30 M40 -40 H66 M30 -32 H56 M-60 -12 H-36" stroke="#34377c" strokeWidth="0.7" />
    <path d="M-32 -88 H32 V-24 H-32 Z" fill={INK} {...RIM} />
    <g stroke="#34377c" strokeWidth="0.9">
      {[-82, -75, -68, -61, -54, -47, -40, -33].map((sy) => (
        <path key={sy} d={`M-29 ${sy} H-3 M3 ${sy} H29`} />
      ))}
    </g>
    <path d="M0 -88 V-24" stroke="#e6c475" strokeWidth="0.8" strokeOpacity="0.6" />
    <path d="M-36 -24 H36 V-19 H-36 Z" fill="#1c1f52" {...RIM} />
    <g transform="translate(-1 -57) rotate(-5)">
      <circle r="26" fill={WARM} opacity="0.1" className="center-origin halo" />
      <path d="M-15 -18 H15 V18 H-15 Z" fill="#ede6d3" />
      <circle cy="-14.5" r="1.3" fill={INK} />
      <Marks x={-10} y={-5} scale={0.6} ink={INK} />
      <path d="M-10 6 H-2 M-10 11 H-4" stroke={INK} strokeWidth="0.9" strokeLinecap="round" />
      <path d="M4 4 L10 13 M10 4 L4 13" stroke="#d9694a" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  </g>
);

/** The observatory steps: the dome behind, and a brass plate set into the stone. */
const Steps = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-40 -24 V-56 A40 40 0 0 1 40 -56 V-24 Z" fill="#1a1d50" {...RIM} />
    <path d="M-3 -95 H3 L5 -56 H-5 Z" fill={INK} />
    <path d="M-12 -24 V-44 A12 12 0 0 1 12 -44 V-24 Z" fill={INK} />
    {[-30, 22].map((cx) => (
      <path key={cx} d={`M${cx} -24 V-56 H${cx + 8} V-24 Z`} fill={STONE} {...RIM} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <path
        key={i}
        d={`M${-68 + i * 9} ${-i * 6} H${68 - i * 9} V${-i * 6 - 6} H${-68 + i * 9} Z`}
        fill={i % 2 === 0 ? STONE : '#1c1f52'}
        {...RIM}
      />
    ))}
    <circle cy="-10" r="26" fill={WARM} opacity="0.14" className="center-origin halo" />
    <path d="M-22 -18 H22 V-3 H-22 Z" fill="#c9a24b" stroke={WARM} strokeWidth="0.8" />
    <path d="M-22 -18 H22 V-15 H-22 Z" fill={WARM} opacity="0.5" />
    <Marks x={-13} y={-9.5} scale={0.8} ink={INK} />
  </g>
);

const FIGURES: [number, number][][] = [
  [[-14, -46], [-5, -56], [5, -44], [14, -54]],
  [[-12, -44], [-3, -57], [11, -52], [3, -41], [-12, -44]],
  [[-13, -55], [-2, -48], [4, -58], [13, -42]],
];

/** A long wall with the sky painted on it, and a line of writing under each figure. */
const ChartWall = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-98 0 V-70 H120 V0 Z" fill="#20235c" stroke="#34377c" strokeWidth="0.8" />
    <path d="M-102 -70 H120 V-76 H-102 Z" fill="#1c1f52" {...RIM} />
    <path d="M-98 -30 H120" stroke="#34377c" strokeWidth="0.7" />
    {FIGURES.map((points, i) => (
      <g key={i} transform={`translate(${-64 + i * 58} 0)`}>
        <path
          d={`M${points.map(([px, py]) => `${px} ${py}`).join(' L')}`}
          fill="none"
          stroke="#ede6d3"
          strokeWidth="0.7"
          opacity="0.6"
        />
        {points.map(([px, py], j) => (
          <circle key={j} cx={px} cy={py} r={j === 1 ? 2 : 1.4} fill="#ede6d3" className={j === 1 ? 'twinkle' : undefined} />
        ))}
        <Marks x={-11} y={-17} scale={0.7} />
      </g>
    ))}
  </g>
);

/** A bench in the dark, with words scratched into its back. */
const Bench = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y}) scale(1.25)`}>
    <ellipse cy="1" rx="42" ry="2.6" fill="#05061a" opacity="0.55" />
    <path d="M-32 -11 V0 M32 -11 V0 M-32 -36 V-16 M32 -36 V-16" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M-36 -36 H36 V-22 H-36 Z" fill={STONE} {...RIM} />
    <path d="M-40 -16 H40 V-11 H-40 Z" fill={STONE} {...RIM} />
    <circle cy="-29" r="20" fill={WARM} opacity="0.1" className="center-origin halo" />
    <Marks x={-13} y={-29} scale={0.8} />
  </g>
);

type House = { x: number; w: number; h: number; roof: 'gable' | 'dome' | 'flat'; lit: [number, number][] };

// The street behind the traveler: a few houses drawn by hand, with lit windows and arched doors.
const STREET: House[] = [
  { x: -8, w: 44, h: 46, roof: 'gable', lit: [[10, 16], [26, 16], [26, 30]] },
  { x: 40, w: 30, h: 42, roof: 'dome', lit: [[11, 12], [11, 26]] },
  { x: 74, w: 48, h: 38, roof: 'flat', lit: [[9, 12], [36, 12]] },
  { x: 126, w: 34, h: 54, roof: 'gable', lit: [[12, 18], [12, 34]] },
  { x: 164, w: 52, h: 42, roof: 'flat', lit: [[8, 14], [24, 14], [40, 14]] },
  { x: 220, w: 30, h: 70, roof: 'dome', lit: [[11, 22], [11, 46]] },
  { x: 254, w: 46, h: 44, roof: 'gable', lit: [[10, 16], [30, 16]] },
  { x: 304, w: 36, h: 58, roof: 'flat', lit: [[13, 16], [13, 34]] },
  { x: 344, w: 30, h: 40, roof: 'gable', lit: [[10, 14]] },
];

const houseShape = (h: House, base: number): string => {
  const top = base - h.h;
  const right = h.x + h.w;
  const mid = h.x + h.w / 2;
  if (h.roof === 'gable') return `M${h.x} ${base} V${top} L${mid} ${top - h.w * 0.34} L${right} ${top} V${base} Z`;
  if (h.roof === 'dome') {
    return `M${h.x} ${base} V${top} A${h.w / 2} ${h.w / 2} 0 0 1 ${right} ${top} V${base} Z M${mid} ${top - h.w / 2} v-7`;
  }
  return `M${h.x} ${base} V${top} h${h.w * 0.2} v-4 h${h.w * 0.2} v4 h${h.w * 0.2} v-4 h${h.w * 0.2} v4 H${right} V${base} Z`;
};

/** Sky, moon, the far city in haze, the street and the paved road: shared by every scene. */
type Setting = {
  /** Where the moon hangs. */
  moon: [number, number];
  /** The street seen from the other side. */
  mirror?: boolean;
  /** Where the Rosette stands and how near it looks; left out when something hides it. */
  rosette?: [number, number];
};

const Backdrop = ({ open, dark, moon, mirror, rosette }: Setting & { open: boolean; dark: boolean }) => (
  <>
    <defs>
      <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#070922" />
        <stop offset="0.55" stopColor="#25276a" />
        <stop offset="1" stopColor="#6a4a7c" />
      </linearGradient>
      <linearGradient id="scene-haze" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#6a4a7c" stopOpacity="0" />
        <stop offset="1" stopColor="#8a5f86" stopOpacity="0.55" />
      </linearGradient>
      <linearGradient id="scene-road" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2a2a62" />
        <stop offset="1" stopColor="#0d0f34" />
      </linearGradient>
      <radialGradient id="scene-moon">
        <stop offset="0" stopColor="#f6ecc9" stopOpacity="0.5" />
        <stop offset="1" stopColor="#f6ecc9" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="360" height="120" fill="url(#scene-sky)" />
    <g transform={`translate(${moon[0] - 62} ${moon[1] - 26})`}>
      <circle cx="62" cy="26" r="34" fill="url(#scene-moon)" className="center-origin halo" />
      <path d="M70 12 A15 15 0 1 0 70 40 A11.5 11.5 0 1 1 70 12 Z" fill="#f6ecc9" />
    </g>
    <g fill="#ede6d3">
      {[[20, 14], [112, 9], [150, 26], [186, 12], [232, 22], [274, 8], [318, 18], [340, 34], [128, 40], [296, 40]].map(
        ([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 1.1 : 0.7} opacity={0.5 + (i % 4) * 0.12} className={i % 2 === 0 ? 'twinkle' : undefined} />
        )
      )}
    </g>
    {/* the sky is alive: slow clouds, a flight of night birds, a falling star */}
    <g className="drift" style={{ animationDuration: '70s', animationDelay: '-20s' }} fill="#8f88cf" opacity="0.14">
      <ellipse cx="0" cy="30" rx="38" ry="4.5" />
      <ellipse cx="20" cy="26" rx="22" ry="4.5" />
    </g>
    <g className="drift" style={{ animationDuration: '95s', animationDelay: '-60s' }} fill="#8f88cf" opacity="0.1">
      <ellipse cx="0" cy="50" rx="46" ry="5" />
      <ellipse cx="-24" cy="46" rx="24" ry="4" />
    </g>
    <g className="drift" style={{ animationDuration: '34s', animationDelay: '-9s' }}>
      <path
        className="flap"
        d="M0 40 q3 -3 6 0 q3 -3 6 0 M15 46 q2.5 -2.5 5 0 q2.5 -2.5 5 0 M-8 47 q2 -2 4 0 q2 -2 4 0"
        fill="none"
        stroke="#05061a"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </g>
    <g transform={`translate(${moon[0] > 180 ? 70 : 230} 6)`}>
      <path className="scene-shoot" d="M0 0 l-18 -6" stroke={WARM} strokeWidth="1" strokeLinecap="round" opacity="0" />
    </g>
    {/* far towers, pale in the haze, and the Rosette shining among them */}
    <g fill="#4a4690" opacity="0.75" transform={mirror === true ? 'translate(360 0) scale(-1 1)' : undefined}>
      <path d="M0 96 V70 h14 v-10 h10 v14 h12 V58 l8 -12 l8 12 v22 h16 V64 a10 10 0 0 1 20 0 v16 h14 V52 h12 v30 h20 V66 l9 -14 l9 14 v16 h18 V60 h14 v24 h16 V70 a12 12 0 0 1 24 0 v12 h12 V56 h10 v28 h18 V66 l8 -12 l8 12 v18 h20 V72 h16 v24 Z" />
    </g>
    {rosette && (
      <g transform={`translate(${rosette[0]} 96) scale(${rosette[1]}) translate(-204 -96)`}>
        <circle cx="204" cy="34" r="22" fill={WARM} opacity="0.2" className="center-origin halo" />
    <path d="M198 96 V42 L204 30 L210 42 V96 Z" fill="#4a4690" opacity="0.95" />
    <circle cx="204" cy="42" r="6" fill="#1b1f4b" stroke="#e6c475" strokeWidth="1.1" />
    <path className="center-origin spin-mark" d="M204 36 V48 M198 42 H210 M199.8 37.8 L208.2 46.2 M208.2 37.8 L199.8 46.2" stroke="#e6c475" strokeWidth="0.6" />
    <circle cx="204" cy="42" r="6" fill="none" stroke={WARM} strokeWidth="0.8" className="center-origin ping-slow" />
    <circle cx="204" cy="42" r="1.8" fill={WARM} />
      </g>
    )}
    <rect y="60" width="360" height="40" fill="url(#scene-haze)" />
    {/* outside the walls: bare hills, a dead tree, mist on the ground */}
    {open && (
      <>
        <path d="M0 100 V90 Q50 76 110 88 T230 86 T360 82 V100 Z" fill="#191b50" stroke="#34377c" strokeWidth="0.8" />
        <path
          d="M62 100 V72 M62 86 L52 74 M62 80 L73 66 M62 72 L58 60 M52 74 L46 71 M73 66 L80 65"
          fill="none"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
        />
        <rect y="90" width="360" height="12" fill="#8a5f86" opacity="0.22" />
      </>
    )}
    {/* the street */}
    <g display={open ? 'none' : undefined} transform={mirror === true ? 'translate(360 0) scale(-1 1)' : undefined}>
      {STREET.map((h, i) => (
        <g key={i}>
          <path d={houseShape(h, 100)} fill="#191b50" stroke="#34377c" strokeWidth="0.8" />
          {h.lit.map(([wx, wy], j) => (
            <path
              key={j}
              d={`M${h.x + wx} ${100 - h.h + wy + 7} v-5 a2.5 2.5 0 0 1 5 0 v5 Z`}
              fill={WARM}
              opacity={dark ? ((i + j) % 4 === 0 ? 0.5 : 0) : (i + j) % 3 === 0 ? 0.9 : 0.5}
              className={!dark && (i * 2 + j) % 3 === 1 ? 'window-flick' : undefined}
              style={{ animationDelay: `${-((i * 5 + j * 3) % 11)}s` }}
            />
          ))}
          <path d={`M${h.x + h.w / 2 - 4} 100 v-9 a4 4 0 0 1 8 0 v9 Z`} fill="#0a0c2a" />
        </g>
      ))}
    </g>
    {/* the paved road, running toward us */}
    <path d="M0 99 H360 V120 H0 Z" fill="url(#scene-road)" />
    <g stroke="#4a4690" strokeWidth="0.7" opacity="0.5" fill="none">
      <path d="M0 104 H360 M0 111 H360" />
      <path d="M20 99 L8 120 M70 99 L52 120 M122 99 L110 120 M180 99 V120 M238 99 L250 120 M290 99 L308 120 M340 99 L352 120" />
    </g>
    <g className="mist" fill="#b9a3d6">
      <ellipse cx="80" cy="101" rx="96" ry="4.5" opacity="0.13" />
      <ellipse cx="290" cy="104" rx="110" ry="5" opacity="0.1" />
    </g>
    <g fill={WARM}>
      {[30, 74, 118, 160, 206, 248, 292, 330].map((mx, i) => (
        <circle
          key={mx}
          cx={mx}
          cy={98 - (i % 3) * 4}
          r={i % 2 === 0 ? 1.3 : 0.9}
          opacity="0"
          className="mote"
          style={{ animationDelay: `${-(i * 1.7)}s`, animationDuration: `${7 + (i % 4)}s` }}
        />
      ))}
    </g>
  </>
);

/** A dark arch at the edge of the picture: we watch the scene from the shadow of a doorway. */
const Doorway = () => (
  <path d="M0 0 H30 Q10 22 10 60 V120 H0 Z M360 0 H334 Q352 26 352 64 V120 H360 Z" fill="#05061a" opacity="0.9" />
);

const DEFAULT_SCENE: Record<StepType, Scene> = { walk: 'milestone', encounter: 'lamplighter', trial: 'gate' };

// Night after night the traveler crosses the city: the moon moves, the street turns, the Rosette grows.
const SETTINGS: Record<Scene, Setting> = {
  milestone: { moon: [286, 24], rosette: [112, 0.6] },
  arch: { moon: [296, 22], mirror: true, rosette: [158, 0.78] },
  tower: { moon: [62, 26], rosette: [318, 0.85] },
  lamplighter: { moon: [62, 20], mirror: true, rosette: [236, 0.9] },
  shutter: { moon: [290, 18] },
  steps: { moon: [62, 26], mirror: true },
  wall: { moon: [316, 24] },
  gate: { moon: [300, 24], mirror: true },
  bench: { moon: [300, 34], rosette: [180, 1.15] },
  keeper: { moon: [40, 22], mirror: true, rosette: [290, 1.25] },
};

/** The picture at the top of a night: where the traveler is, and who or what is in front of them. */
export const Vignette = ({ type, scene: chosen, art }: { type: StepType; scene: Scene | undefined; art?: string | undefined }) => {
  // the admin's own picture: as an image, the browser runs no script it may hold, yet its own animations play
  if (art !== undefined) {
    const source = /\sxmlns=/.test(art) ? art : art.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    return (
      <div className="relative h-32 w-full overflow-hidden rounded-xl border border-brass/35 shadow-[0_6px_18px_rgb(5_6_26/0.6)]">
        <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`} alt="" className="h-full w-full object-cover" />
      </div>
    );
  }
  const scene = chosen ?? DEFAULT_SCENE[type];
  return (
    <div
      className="relative h-32 w-full overflow-hidden rounded-xl border border-brass/35 shadow-[0_6px_18px_rgb(5_6_26/0.6)]"
      aria-hidden="true"
    >
      <svg viewBox="0 0 360 120" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <Backdrop open={scene === 'milestone'} dark={scene === 'bench'} {...SETTINGS[scene]} />
        {/* waking by the road: on one knee before the stone */}
        {scene === 'milestone' && (
          <>
            <Milestone x={214} y={60} />
            <Traveler x={152} y={34} pose="kneel" />
          </>
        )}
        {/* coming in from the right, the Rosette framed by the arch */}
        {scene === 'arch' && (
          <>
            <Arch x={96} y={104} />
            <StreetLamp x={196} y={104} flip />
            <Traveler x={238} y={34} flip />
          </>
        )}
        {/* small under the tower, lantern raised to its base */}
        {scene === 'tower' && (
          <>
            <StreetLamp x={44} y={104} />
            <g transform="translate(300 0) scale(-1 1)">
              <Tower x={150} y={104} />
            </g>
            <Traveler x={212} y={48} scale={0.8} pose="lift" flip />
          </>
        )}
        {/* the house wall fills the left; the lantern goes up to the notice */}
        {scene === 'shutter' && (
          <>
            <Shutter x={96} y={104} />
            <StreetLamp x={306} y={104} flip />
            <Traveler x={176} y={34} pose="lift" flip />
          </>
        )}
        {/* kneeling on the steps, face to the plate */}
        {scene === 'steps' && (
          <>
            <StreetLamp x={84} y={104} />
            <StreetLamp x={330} y={104} flip />
            <Steps x={212} y={106} />
            <Traveler x={112} y={36} pose="kneel" />
          </>
        )}
        {/* walking along the wall, light on the painted sky */}
        {scene === 'wall' && (
          <>
            <ChartWall x={128} y={104} />
            <Traveler x={252} y={34} pose="lift" flip />
          </>
        )}
        {/* in the dark, crouched at the bench: only the lantern and the Rosette still burn */}
        {scene === 'bench' && (
          <>
            <rect width="360" height="120" fill="#05061a" opacity="0.32" />
            <StreetLamp x={48} y={104} out />
            <StreetLamp x={318} y={104} flip out />
            <Bench x={130} y={105} />
            <Traveler x={196} y={34} pose="kneel" flip />
          </>
        )}
        {scene === 'lamplighter' && (
          <>
            <Traveler x={270} y={34} flip />
            <Lamplighter x={120} y={30} />
            {/* the stars he has just lit, climbing */}
            <g fill={WARM}>
              {[[190, 40], [202, 24], [218, 12]].map(([sx, sy], n) => (
                <path
                  key={n}
                  d={`M${sx} ${(sy ?? 0) - 4} l1.2 2.8 l2.8 1.2 l-2.8 1.2 l-1.2 2.8 l-1.2 -2.8 l-2.8 -1.2 l2.8 -1.2 Z`}
                  className="twinkle"
                  style={{ animationDelay: `${n * 0.5}s` }}
                />
              ))}
            </g>
          </>
        )}
        {/* the last night: the Rosette towers over both of them */}
        {scene === 'keeper' && (
          <>
            <Traveler x={66} y={34} />
            <Keeper x={176} y={28} />
          </>
        )}
        {/* small before the great gate, lantern raised */}
        {scene === 'gate' && (
          <>
            <g transform="translate(196 54) scale(0.74)">
              <Gate x={0} y={0} />
            </g>
            <Traveler x={74} y={50} scale={0.76} pose="lift" />
          </>
        )}
        <Doorway />
      </svg>
    </div>
  );
};
