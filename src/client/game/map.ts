import type { StepType } from '../../shared/engine';

export type MapStep = { id: number; type: StepType };
export type MapNode = MapStep & { x: number; y: number; state: 'done' | 'current' | 'ahead' };

/** The road as a constellation: left to right, with a fixed wander derived from each step's id. */
export const layoutMap = (steps: MapStep[], current: number, width: number, height: number): MapNode[] => {
  const pad = 14;
  const span = Math.max(1, steps.length - 1);
  return steps.map((step, i) => {
    const wander = Math.sin(step.id * 1.9) * 0.34 + Math.sin(step.id * 0.7 + 1) * 0.12;
    return {
      ...step,
      x: pad + (i / span) * (width - 2 * pad),
      y: height / 2 + wander * (height - 2 * pad),
      state: step.id < current ? 'done' : step.id === current ? 'current' : 'ahead',
    };
  });
};

/** The next encounter or trial from the current step, and how many nights away it is. */
export const nextMarked = (
  steps: MapStep[],
  current: number
): { type: 'encounter' | 'trial'; nights: number } | undefined => {
  for (const step of steps) {
    if (step.id >= current && step.type !== 'walk') return { type: step.type, nights: step.id - current };
  }
  return undefined;
};

/** One line saying what waits ahead on the road. */
export const roadAhead = (steps: MapStep[], current: number): string => {
  const next = nextMarked(steps, current);
  if (!next) return 'The road ahead is open.';
  const what = next.type === 'trial' ? 'A trial' : 'An encounter';
  if (next.nights === 0) return `${what} tonight.`;
  return `${what} in ${next.nights} ${next.nights === 1 ? 'night' : 'nights'}.`;
};
