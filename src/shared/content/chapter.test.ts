import { describe, expect, it } from 'vitest';
import { buildPuzzle, glowOf, marksAt, parseChapter, toGlyphs, verifyChapter } from '../engine';
import raw from './chapter.json';

describe('shipped chapter', () => {
  const c = parseChapter(raw);

  it('has ten steps and passes verification', () => {
    expect(c.steps).toHaveLength(10);
    expect(verifyChapter(c)).toEqual([]);
  });

  it("asks the observatory trial in English and expects glyphs, in the city's order", () => {
    const p = buildPuzzle(c, 8, 1);
    expect(p.direction).toBe('write');
    expect(p.answer).toEqual(toGlyphs(p.target, c));
    // Siderane writes the verb last, its negation right after it
    expect(p.answer.slice(-2)).toEqual([p.target.verb, 'not']);
    expect(glowOf(p, p.answer)).toBe(3);
    expect(glowOf(p, [...p.answer].reverse())).toBeLessThan(3);
  });

  it('gives every night exactly its number of marks, harder every second night', () => {
    for (const s of c.steps) {
      for (const attempt of [1, 2, 3]) {
        expect(buildPuzzle(c, s.id, attempt).target.marks, `night ${s.id} attempt ${attempt}`).toHaveLength(marksAt(s.id));
      }
    }
  });

  it('shows its one translated line on the first night only', () => {
    expect(buildPuzzle(c, 1, 1).examples).toHaveLength(1);
    expect(c.steps.slice(1).flatMap((s) => buildPuzzle(c, s.id, 1).examples)).toEqual([]);
  });

  it('keeps the plural sign out of the English bag', () => {
    expect(buildPuzzle(c, 3, 1).tiles).not.toContain('many');
  });

  it("speaks of each night's subject, so the sentence belongs to the scene", () => {
    for (const s of c.steps) {
      for (const attempt of [1, 2, 3]) {
        const { target } = buildPuzzle(c, s.id, attempt);
        expect([target.subject, target.verb, target.object], `night ${s.id} attempt ${attempt}`).toContain(s.novelty?.id);
      }
    }
  });
});
