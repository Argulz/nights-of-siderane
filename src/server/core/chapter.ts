import type { Night } from '../../shared/api';
import { buildPuzzle, layoutGlyph, parseChapter, toEnglish } from '../../shared/engine';
import type { Puzzle, PublicPuzzle, Stroke } from '../../shared/engine';
import type { NotebookResponse } from '../../shared/api';
import raw from '../../shared/content/chapter.json';
import { rankProposals } from './notebook';
import type { Proposal } from './notebook';

/** The shipped chapter, validated once at start-up: the server refuses to run on a broken one. */
export const chapter = parseChapter(raw);

export const puzzleFor = (n: { stepId: number; attempt: number; round?: number }): Puzzle =>
  buildPuzzle(chapter, n.stepId, n.attempt, n.round ?? 0);

/** The night the traveler is on, as posts and plays name it. */
export const nightAt = (p: { stepId: number; attempt: number; day: number; round?: number }): Night => ({
  stepId: p.stepId,
  attempt: p.attempt,
  day: p.day,
  ...(p.round ? { round: p.round } : {}),
});

/** The sentence shown once a game is over, in plain English and in glyphs. */
export const solutionOf = (p: Puzzle): string[] => (p.direction === 'read' ? toEnglish(p.target, chapter) : p.answer);

/**
 * What a finished game may show of the answer. Nothing to a player who missed it, tonight or
 * later: every player has the same line, so one who was told could tell all the others.
 */
export const shownSolution = (p: Puzzle, solved: boolean): { solution?: string[] } =>
  solved ? { solution: solutionOf(p) } : {};

/** Strips the answer: this is all a player may see before finishing. */
export const publicPuzzle = (p: Puzzle): PublicPuzzle => {
  const { answer: _answer, target: _target, ...rest } = p;
  return rest;
};

/** Strokes for every word id the puzzle can show (prompt, examples, tiles, answer). */
export const glyphsFor = (p: Puzzle): Record<string, Stroke[]> => {
  const ids = new Set([...p.examples.flatMap((e) => e.glyphs), ...p.prompt, ...p.tiles, ...p.answer]);
  const out: Record<string, Stroke[]> = {};
  for (const word of chapter.words) {
    if (ids.has(word.id)) out[word.id] = layoutGlyph(word, chapter.radicals);
  }
  return out;
};

/** Every radical of the language: any of them may be written from the first night. */
export const knownRadicals = (): Set<string> => new Set(chapter.words.flatMap((w) => w.radicals));

/** The notebook as players see it: each known radical with the readings proposed for it. */
export const notebookOf = (proposals: Proposal[]): NotebookResponse => {
  const shown = knownRadicals();
  const ranked = rankProposals(proposals, chapter.notebookScore);
  return {
    radicals: chapter.radicals.flatMap((radical, i) => {
      if (!shown.has(radical.id)) return [];
      const found = ranked.find((r) => r.radicalIndex === i + 1);
      return [{ index: i + 1, path: radical.path, top: found?.top ?? [], retained: found?.retained ?? null }];
    }),
  };
};
