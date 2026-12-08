import type { Stroke } from '../../shared/engine';

export type Glyphs = Record<string, Stroke[]>;

type GlyphProps = {
  strokes: Stroke[] | undefined;
  size: number;
  /** Traces the glyph stroke by stroke, like a constellation being drawn. */
  draw?: boolean;
  /** Seconds to wait before tracing starts. */
  delay?: number;
};

/** One glyph, drawn from its recipe. Stroke width stays constant on screen at any size. */
export const Glyph = ({ strokes, size, draw, delay = 0 }: GlyphProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 80 80"
    fill="none"
    stroke="currentColor"
    strokeWidth={Math.max(2, size / 14)}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {(strokes ?? []).map((s, i) => (
      <path
        key={i}
        d={s.path}
        transform={s.transform}
        vectorEffect="non-scaling-stroke"
        {...(draw === true
          ? { pathLength: 1, className: 'draw', style: { animationDelay: `${delay + i * 0.18}s` } }
          : {})}
      />
    ))}
  </svg>
);

/** A sentence in glyphs. With `draw`, the glyphs are traced one after the other. */
export const GlyphLine = ({
  ids,
  glyphs,
  size,
  draw,
}: {
  ids: string[];
  glyphs: Glyphs;
  size: number;
  draw?: boolean;
}) => (
  <span className="inline-flex items-center" style={{ gap: size / 6 }}>
    {ids.map((id, i) => (
      <Glyph key={i} strokes={glyphs[id]} size={size} {...(draw === true ? { draw, delay: 0.25 + i * 0.28 } : {})} />
    ))}
  </span>
);

/** A tile or token. English words and word ids can be spelled alike ('watch'), so the caller says which it is. */
export const Token = ({
  value,
  glyphs,
  size,
  asGlyph,
}: {
  value: string;
  glyphs: Glyphs;
  size: number;
  asGlyph: boolean;
}) => (asGlyph ? <Glyph strokes={glyphs[value]} size={size} /> : <span>{value}</span>);
