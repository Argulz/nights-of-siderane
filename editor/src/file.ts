import { parseChapter } from '../../src/shared/engine';
import type { Chapter, Step } from '../../src/shared/engine';

export const serializeChapter = (c: Chapter): string => `${JSON.stringify(c, null, 2)}\n`;

/** Reads chapter text. The engine's own parser decides validity, so the editor and the game agree. */
export const loadChapterText = (text: string): { chapter: Chapter } | { error: string } => {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (e) {
    return { error: `Unreadable JSON: ${e instanceof Error ? e.message : String(e)}` };
  }
  try {
    return { chapter: parseChapter(json) };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
};

/** Step ids always run 1..n in list order: the game relies on it. */
export const renumberSteps = (steps: Step[]): Step[] => steps.map((s, i) => ({ ...s, id: i + 1 }));

/** Where a radical or word id is referenced, in words the author can read. Empty means safe to delete. */
export const usesOf = (c: Chapter, id: string): string[] => {
  const uses: string[] = [];
  for (const w of c.words) if (w.radicals.includes(id)) uses.push(`word ${w.id}`);
  for (const r of c.rules) if (r.marker === id) uses.push(`rule ${r.id}`);
  if (c.initial.includes(id)) uses.push('known from the start');
  for (const s of c.steps) {
    const idea = s.idea;
    const inIdea =
      idea !== undefined && [idea.subject, idea.verb, idea.object, ...idea.marks].includes(id);
    if (s.novelty?.id === id || inIdea) uses.push(`night ${s.id}`);
  }
  return uses;
};
