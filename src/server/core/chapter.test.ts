import { describe, expect, it } from 'vitest';
import { puzzleFor, shownSolution, solutionOf } from './chapter';

describe('shownSolution', () => {
  const p = puzzleFor({ stepId: 1, attempt: 1 });
  it('shows the line back to a player who read it', () => {
    expect(shownSolution(p, true)).toEqual({ solution: solutionOf(p) });
  });
  it('tells nothing to a player who missed it', () => {
    expect(shownSolution(p, false)).toEqual({});
  });
});
