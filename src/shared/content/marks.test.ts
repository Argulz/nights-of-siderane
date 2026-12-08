import { describe, expect, it } from 'vitest';
import { buildPuzzle, glowOf, parseChapter, toGlyphs, verifyChapter } from '../engine';
import type { Mark, Side } from '../engine';
import raw from './chapter.json';

// The shipped chapter, plus one more night that teaches "that", so every mark is met on the road.
const chapterWith = (side: Side) =>
  parseChapter({
    ...raw,
    rules: raw.rules.map((r) => ('marker' in r ? { ...r, side } : r)),
    steps: [...raw.steps, { id: raw.steps.length + 1, type: 'walk', novelty: { kind: 'rule', id: 'that' } }],
  });

const OWNER: Record<Mark, 'subject' | 'verb' | 'object'> = {
  pluralSubject: 'subject',
  pluralObject: 'object',
  negation: 'verb',
  that: 'subject',
};

describe.each(['after', 'before'] as const)('every night with the marks written %s their word', (side) => {
  const c = chapterWith(side);
  const nights = c.steps.flatMap((s) => [1, 2, 3, 4].map((attempt) => buildPuzzle(c, s.id, attempt)));

  it('is accepted by the engine', () => {
    expect(verifyChapter(c)).toEqual([]);
  });

  it('can be won with its own answer, written from the bag, within the room', () => {
    for (const p of nights) {
      const where = `night ${p.stepId} attempt ${p.attempt}`;
      expect(glowOf(p, p.answer), where).toBe(3);
      expect(p.answer.length, where).toBeLessThanOrEqual(p.room);
      for (const tile of p.answer) expect(p.tiles, `${where}: ${tile}`).toContain(tile);
    }
  });

  it('writes each mark as a sign of its own, on that side of the word it belongs to', () => {
    const seen = new Set<Mark>();
    for (const p of nights) {
      const glyphs = toGlyphs(p.target, c);
      for (const mark of p.target.marks) {
        const marker = c.rules.find((r) => r.id === mark)?.marker ?? '';
        const word = p.target[OWNER[mark]] ?? '';
        const at = glyphs.indexOf(word);
        const where = `night ${p.stepId} attempt ${p.attempt}, ${mark}: ${glyphs.join(' ')}`;
        // the two plurals share one sign, so look right next to the word; "that" may sit one
        // further out when the subject also carries its plural sign
        const beside = side === 'after' ? [glyphs[at + 1], glyphs[at + 2]] : [glyphs[at - 1], glyphs[at - 2]];
        expect(beside, where).toContain(marker);
        seen.add(mark);
      }
    }
    expect([...seen].sort()).toEqual(['negation', 'pluralObject', 'pluralSubject', 'that']);
  });

  it('refuses a trial written with its mark on the wrong side', () => {
    const trial = nights.find((p) => p.direction === 'write' && p.attempt === 1);
    const at = trial?.answer.indexOf('many') ?? -1;
    expect(trial && at >= 0).toBe(true);
    if (!trial) return;
    const swapped = [...trial.answer];
    const other = side === 'after' ? at - 1 : at + 1;
    [swapped[at], swapped[other]] = [swapped[other] ?? '', swapped[at] ?? ''];
    expect(glowOf(trial, swapped)).toBeLessThan(3);
  });
});
