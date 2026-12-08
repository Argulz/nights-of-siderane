import { describe, expect, it } from 'vitest';
import { parseChapter } from '../../src/shared/engine';
import { miniChapter } from '../../src/shared/engine/fixture';
import { loadChapterText, renumberSteps, serializeChapter, usesOf } from './file';

const c = parseChapter(miniChapter());

describe('chapter file', () => {
  it('round-trips a chapter through text', () => {
    expect(loadChapterText(serializeChapter(c))).toEqual({ chapter: c });
  });
  it('reports invalid JSON', () => {
    const result = loadChapterText('{ not json');
    expect('error' in result && result.error).toMatch(/JSON/);
  });
  it('reports a chapter the engine refuses, naming the fault', () => {
    const raw = miniChapter();
    raw.initial = ['order', 'nothing'];
    const result = loadChapterText(JSON.stringify(raw));
    expect('error' in result && result.error).toMatch(/nothing/);
  });
});

describe('renumberSteps', () => {
  it('gives ids 1..n in list order', () => {
    const [a, b, d] = c.steps;
    if (!a || !b || !d) throw new Error('fixture');
    expect(renumberSteps([d, a, b]).map((s) => [s.id, s.type])).toEqual([
      [1, 'encounter'],
      [2, 'walk'],
      [3, 'walk'],
    ]);
  });
});

describe('usesOf', () => {
  it('lists where a radical is used', () => {
    expect(usesOf(c, 'ra')).toEqual(['word star', 'word city', 'word sky']);
  });
  it('lists where a word is used', () => {
    expect(usesOf(c, 'star')).toEqual(['night 1', 'night 3']);
    expect(usesOf(c, 'not')).toEqual(['rule negation']);
    expect(usesOf(c, 'moon')).toEqual(['known from the start', 'night 4']);
  });
  it('is empty for something unused', () => {
    expect(usesOf(c, 'city')).toEqual([]);
  });
});
