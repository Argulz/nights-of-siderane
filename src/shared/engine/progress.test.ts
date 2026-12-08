import { describe, expect, it } from 'vitest';
import { parseChapter, stepAt } from './chapter';
import { miniChapter } from './fixture';
import { closeDay, decideAdvance, goalFor, isPastNight } from './progress';

const c = parseChapter(miniChapter());
const walk = stepAt(c, 1);
const encounter = stepAt(c, 3);
const trial = stepAt(c, 4);

describe('decideAdvance', () => {
  it('uses a solver count while the community is small', () => {
    expect(decideAdvance(walk, { players: 19, solvers: 3 }, c)).toBe(true);
    expect(decideAdvance(walk, { players: 19, solvers: 2 }, c)).toBe(false);
    expect(decideAdvance(trial, { players: 5, solvers: 3 }, c)).toBe(true);
  });
  it('uses the step threshold from 20 players', () => {
    expect(decideAdvance(walk, { players: 20, solvers: 8 }, c)).toBe(true);
    expect(decideAdvance(walk, { players: 20, solvers: 7 }, c)).toBe(false);
    expect(decideAdvance(encounter, { players: 100, solvers: 55 }, c)).toBe(true);
    expect(decideAdvance(encounter, { players: 100, solvers: 54 }, c)).toBe(false);
    expect(decideAdvance(trial, { players: 100, solvers: 65 }, c)).toBe(true);
    expect(decideAdvance(trial, { players: 100, solvers: 64 }, c)).toBe(false);
  });
  it('always advances on a free walk beyond the chapter', () => {
    expect(decideAdvance(stepAt(c, 99), { players: 0, solvers: 0 }, c)).toBe(true);
  });
});

describe('goalFor', () => {
  it('asks for a number of solvers in a small community', () => {
    expect(goalFor(walk, { players: 4, solvers: 1 }, c)).toEqual({ kind: 'count', target: 3, met: false });
  });
  it('asks for a share of solvers in a large one', () => {
    expect(goalFor(trial, { players: 100, solvers: 70 }, c)).toEqual({
      kind: 'share',
      target: 0.65,
      met: true,
    });
  });
});

describe('closeDay', () => {
  const p = { stepId: 2, attempt: 2, day: 5, lastRun: '2026-12-01' };
  it('moves to the next step on success', () => {
    expect(closeDay(p, { players: 4, solvers: 3 }, c, '2026-12-02')).toEqual({
      stepId: 3,
      attempt: 1,
      day: 6,
      lastRun: '2026-12-02',
    });
  });
  it('replays the step on failure', () => {
    expect(closeDay(p, { players: 4, solvers: 1 }, c, '2026-12-02')).toEqual({
      stepId: 2,
      attempt: 3,
      day: 6,
      lastRun: '2026-12-02',
    });
  });
  it('changes nothing when run twice the same day', () => {
    expect(closeDay(p, { players: 4, solvers: 3 }, c, '2026-12-01')).toBe(p);
  });
});

describe('closeDay past the last night', () => {
  // the mini chapter has four steps
  const last = { stepId: 4, attempt: 1, day: 9, lastRun: '2026-12-01' };
  it('starts the chapter over for a new traveler, one round further', () => {
    expect(closeDay(last, { players: 4, solvers: 4 }, c, '2026-12-02')).toEqual({
      stepId: 1,
      attempt: 1,
      day: 10,
      lastRun: '2026-12-02',
      round: 1,
    });
  });
  it('keeps the round when a night of a later round is replayed', () => {
    const later = { ...last, stepId: 2, round: 1 };
    expect(closeDay(later, { players: 4, solvers: 0 }, c, '2026-12-02')).toMatchObject({ stepId: 2, attempt: 2, round: 1 });
  });
});

describe('isPastNight', () => {
  const now = { stepId: 3, attempt: 2, round: 1 };
  it('counts an earlier attempt of the same step, an earlier step and an earlier round as past', () => {
    expect(isPastNight({ stepId: 3, attempt: 1, round: 1 }, now)).toBe(true);
    expect(isPastNight({ stepId: 2, attempt: 4, round: 1 }, now)).toBe(true);
    expect(isPastNight({ stepId: 9, attempt: 1 }, now)).toBe(true);
  });
  it('never counts tonight or a night to come', () => {
    expect(isPastNight({ stepId: 3, attempt: 2, round: 1 }, now)).toBe(false);
    expect(isPastNight({ stepId: 4, attempt: 1, round: 1 }, now)).toBe(false);
    expect(isPastNight({ stepId: 1, attempt: 1, round: 2 }, now)).toBe(false);
  });
});
