import { useState } from 'react';
import { t } from './i18n';
import { Button } from './ui';

const DOTS = [8, 16, 24, 32, 40, 48, 56, 64, 72];
type Point = [number, number];

const pathOf = (strokes: Point[][]): string =>
  strokes
    .filter((s) => s.length > 1)
    .map((s) => `M${s.map(([x, y]) => `${x} ${y}`).join(' L')}`)
    .join(' ');

/**
 * Draws a sign by joining dots. The first click of a stroke puts the pencil down, each next
 * click draws a line to that dot. Starting to draw replaces the old sign.
 */
export const DrawPad = ({ path, onChange }: { path: string; onChange: (path: string) => void }) => {
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [down, setDown] = useState(false);

  const commit = (next: Point[][]) => {
    setStrokes(next);
    const drawn = pathOf(next);
    if (drawn !== '') onChange(drawn);
  };
  const tap = (p: Point) => {
    const last = strokes.at(-1);
    commit(down && last ? [...strokes.slice(0, -1), [...last, p]] : [...strokes, [p]]);
    setDown(true);
  };
  const undo = () => {
    const last = strokes.at(-1);
    if (!last) return;
    const next = last.length > 1 ? [...strokes.slice(0, -1), last.slice(0, -1)] : strokes.slice(0, -1);
    commit(next);
    setDown(next.length > 0 && last.length > 1);
  };
  const pencil = strokes.at(-1)?.at(-1);

  return (
    <div className="flex flex-col gap-2">
      <svg viewBox="0 0 80 80" className="plaque aspect-square w-full max-w-72 cursor-crosshair rounded-xl" role="img" aria-label={t('Drawing grid')}>
        <path d={strokes.length === 0 ? path : pathOf(strokes)} fill="none" stroke="#ede6d3" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
        {DOTS.flatMap((x) =>
          DOTS.map((y) => (
            <g key={`${x}-${y}`} onClick={() => tap([x, y])}>
              <circle cx={x} cy={y} r="4" fill="transparent" />
              <circle cx={x} cy={y} r="0.9" fill="#ede6d3" opacity="0.4" />
            </g>
          ))
        )}
        {down && pencil && <circle cx={pencil[0]} cy={pencil[1]} r="2.6" fill="none" stroke="#f3d98a" strokeWidth="0.8" />}
      </svg>
      <p className="text-xs text-bone/55">
        {t(
          down
            ? 'Click another dot to draw a line to it.'
            : strokes.length === 0
              ? 'Click a dot to start a new drawing. It will replace this one.'
              : 'Click a dot to start another line.'
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button quiet onClick={() => setDown(false)} disabled={!down}>
          {t('Lift the pencil')}
        </Button>
        <Button quiet onClick={undo} disabled={strokes.length === 0}>
          {t('Undo the last dot')}
        </Button>
      </div>
    </div>
  );
};
