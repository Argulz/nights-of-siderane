import { layoutMap } from './map';
import type { MapNode, MapStep } from './map';

const Star = ({ node }: { node: MapNode }) => {
  const lit = node.state !== 'ahead';
  const color = lit ? 'var(--color-brass)' : 'var(--color-bone)';
  const opacity = lit ? 1 : 0.45;
  const { x, y } = node;
  return (
    <g opacity={opacity}>
      {node.state === 'current' && (
        <>
          <circle cx={x} cy={y} r="11" fill="none" stroke="var(--color-bone)" strokeWidth="1" />
          <circle
            cx={x}
            cy={y}
            r="11"
            fill="none"
            stroke="var(--color-brass)"
            strokeWidth="1.2"
            className="center-origin ping"
          />
        </>
      )}
      {node.type === 'walk' && <circle cx={x} cy={y} r="3" fill={color} />}
      {node.type === 'encounter' && (
        <path d={`M${x} ${y - 6} L${x + 6} ${y} L${x} ${y + 6} L${x - 6} ${y} Z`} fill={color} />
      )}
      {node.type === 'trial' && (
        <path
          d={`M${x} ${y - 7} L${x + 6.5} ${y + 5} L${x - 6.5} ${y + 5} Z`}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
    </g>
  );
};

/** The traveler's road, drawn as a constellation that lights up step by step. */
export const SkyMap = ({
  steps,
  current,
  width,
  height,
}: {
  steps: MapStep[];
  current: number;
  width: number;
  height: number;
}) => {
  const nodes = layoutMap(steps, current, width, height);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full overflow-visible"
      role="img"
      aria-label={`The road through Siderane: step ${Math.min(current, steps.length)} of ${steps.length}`}
    >
      {nodes.slice(1).map((node, i) => {
        const from = nodes[i];
        if (!from) return null;
        const walked = node.state !== 'ahead';
        return (
          <line
            key={node.id}
            x1={from.x}
            y1={from.y}
            x2={node.x}
            y2={node.y}
            stroke={walked ? 'var(--color-brass)' : 'var(--color-bone)'}
            strokeWidth="1"
            strokeDasharray={walked ? undefined : '2 5'}
            opacity={walked ? 0.8 : 0.3}
            {...(walked ? { pathLength: 1, className: 'draw', style: { animationDelay: `${i * 0.16}s` } } : {})}
          />
        );
      })}
      {nodes.map((node) => (
        <Star key={node.id} node={node} />
      ))}
    </svg>
  );
};

export const MapLegend = () => (
  <p className="flex items-center justify-center gap-4 text-sm text-bone/70">
    <span className="flex items-center gap-1.5">
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M6 0 L12 6 L6 12 L0 6 Z" fill="var(--color-brass)" />
      </svg>
      encounter
    </span>
    <span className="flex items-center gap-1.5">
      <svg width="13" height="12" viewBox="0 0 13 12" aria-hidden="true">
        <path d="M6.5 1 L12 11 L1 11 Z" fill="none" stroke="var(--color-brass)" strokeWidth="2" />
      </svg>
      trial
    </span>
  </p>
);
