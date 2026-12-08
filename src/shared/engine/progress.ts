import { stepAt } from './chapter';
import type { Chapter, Step } from './types';

/**
 * Where the traveler stands. `lastRun` is the UTC date ('YYYY-MM-DD') of the last daily close.
 * `round` counts how many times the chapter came back to its first night (absent: never).
 */
export type Progress = { stepId: number; attempt: number; day: number; lastRun: string; round?: number };
export type Counts = { players: number; solvers: number };

/** The traveler never moves on without a collective success, except on free walks past the chapter. */
export const decideAdvance = (step: Step, counts: Counts, c: Chapter): boolean => {
  if (step.id > c.steps.length) return true;
  if (counts.players < c.smallCommunity.maxPlayers) return counts.solvers >= c.smallCommunity.minSolvers;
  return counts.solvers / counts.players >= c.thresholds[step.type];
};

/** What the community still needs tonight, in words a player can read on the end screen. */
export type Goal = { kind: 'count' | 'share'; target: number; met: boolean };

export const goalFor = (step: Step, counts: Counts, c: Chapter): Goal => {
  const met = decideAdvance(step, counts, c);
  const small = counts.players < c.smallCommunity.maxPlayers;
  return small
    ? { kind: 'count', target: c.smallCommunity.minSolvers, met }
    : { kind: 'share', target: c.thresholds[step.type], met };
};

/**
 * Ends a night: next step on success, same step with one more attempt otherwise. Past the last
 * night the chapter starts over for a new traveler, one round further. Idempotent per date.
 */
export const closeDay = (p: Progress, counts: Counts, c: Chapter, today: string): Progress => {
  if (p.lastRun === today) return p;
  const advance = decideAdvance(stepAt(c, p.stepId), counts, c);
  const loops = advance && p.stepId >= c.steps.length;
  const next: Progress = {
    stepId: loops ? 1 : advance ? p.stepId + 1 : p.stepId,
    attempt: advance ? 1 : p.attempt + 1,
    day: p.day + 1,
    lastRun: today,
  };
  const round = (p.round ?? 0) + (loops ? 1 : 0);
  if (round > 0) next.round = round;
  return next;
};

/** Whether a night comes before the traveler's: an earlier round, an earlier step, or an earlier attempt of this step. */
export const isPastNight = (
  n: { stepId: number; attempt: number; round?: number },
  now: { stepId: number; attempt: number; round?: number }
): boolean => {
  const round = n.round ?? 0;
  const current = now.round ?? 0;
  return round < current || (round === current && (n.stepId < now.stepId || (n.stepId === now.stepId && n.attempt < now.attempt)));
};
