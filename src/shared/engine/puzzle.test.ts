import { describe, expect, it } from 'vitest';
import { parseChapter } from './chapter';
import { miniChapter } from './fixture';
import { buildPuzzle, glowOf, lightsRoad, orderOf } from './puzzle';
import { rng } from './rng';
import { toGlyphs } from './sentence';

const c = parseChapter(miniChapter());
const take = (next: () => number) => [next(), next(), next()];

describe('rng', () => {
  it('repeats the same sequence for the same seed', () => {
    expect(take(rng('a'))).toEqual(take(rng('a')));
  });
  it('differs across seeds and stays in [0,1)', () => {
    const a = take(rng('a'));
    expect(a).not.toEqual(take(rng('b')));
    for (const n of a) expect(n >= 0 && n < 1).toBe(true);
  });
});

describe('buildPuzzle', () => {
  it('is the same for every player', () => {
    expect(buildPuzzle(c, 1, 1)).toEqual(buildPuzzle(c, 1, 1));
  });

  it('offers the whole language every night, so the bag points at nothing', () => {
    const bags = [1, 2, 3, 5, 6].map((step) => buildPuzzle(c, step, 1));
    for (const p of bags) {
      expect(p.tiles).toEqual(bags[0]?.tiles);
      expect(p.room).toBe(bags[0]?.room);
      for (const tile of p.answer) expect(p.tiles).toContain(tile);
      expect(p.examples.some((e) => e.glyphs.join() === toGlyphs(p.target, c).join())).toBe(false);
    }
  });

  it("shows one translated line on the first night only, sharing a single sign with tonight's", () => {
    for (const attempt of [1, 2, 3]) {
      const p = buildPuzzle(c, 1, attempt);
      expect(p.examples).toHaveLength(1);
      const tonight = new Set(toGlyphs(p.target, c));
      const shared = new Set(p.examples[0]?.glyphs.filter((g) => tonight.has(g)));
      expect(shared.size).toBe(1);
    }
    expect([2, 3, 5].map((step) => buildPuzzle(c, step, 1).examples)).toEqual([[], [], []]);
  });

  it('uses the authored idea first, then another one', () => {
    const authored = { subject: 'star', verb: 'rise', marks: ['pluralSubject'] };
    expect(buildPuzzle(c, 3, 1).target).toEqual(authored);
    expect(buildPuzzle(c, 3, 2).target).not.toEqual(authored);
    expect(buildPuzzle(c, 3, 2).situation).toBe('The lamplighter says:');
  });

  it('reverses direction for a trial', () => {
    const p = buildPuzzle(c, 4, 1);
    expect(p.direction).toBe('write');
    expect(p.answer).toEqual(['moon', 'fall']);
    expect(p.prompt).toEqual(['the moon', 'falls']);
    expect(p.tiles).toContain('star');
    expect(buildPuzzle(c, 1, 1).direction).toBe('read');
  });
});

describe('glowOf and orderOf', () => {
  // step 2 of the mini chapter: a walk whose sentence has a plural subject
  const p = buildPuzzle(c, 2, 1);
  const [who, does] = p.answer;
  const wrong = p.tiles.filter((t) => !p.answer.includes(t));
  it('blazes only for the right line, word for word', () => {
    expect(glowOf(p, p.answer)).toBe(3);
    expect(orderOf(p, p.answer)).toBe(3);
    expect(glowOf(p, [...p.answer].reverse())).toBeLessThan(3);
    expect(glowOf(p, [...p.answer, 'not'])).toBeLessThan(3);
  });
  it('lights the road for the right line or a close one, not for a single word or a wild guess', () => {
    expect(lightsRoad(p, p.answer)).toBe(true);
    expect(lightsRoad(p, [...p.answer].reverse())).toBe(true); // every word found, half of them in order
    expect(lightsRoad(p, [String(who)])).toBe(false);
    expect(lightsRoad(p, wrong.slice(0, 2))).toBe(false);
  });
  it('lights the Rosette for a right word, and keeps it dark for a line stuffed with guesses', () => {
    expect(glowOf(p, [String(who)])).toBe(1);
    expect(glowOf(p, [String(who), ...wrong.slice(0, 6)])).toBe(0);
    expect(glowOf(p, wrong.slice(0, 2))).toBe(0);
  });
  it('lights the lamp only for right words in the right order', () => {
    expect(orderOf(p, [String(who)])).toBe(0);
    expect(orderOf(p, [String(who), String(does), String(wrong[0])])).toBe(2);
    expect(orderOf(p, [String(does), String(who)])).toBeLessThan(2);
  });
  it('reads a plural sign written before its noun when the rule says so', () => {
    const raw = miniChapter();
    raw.rules = [{ id: 'order' }, { id: 'pluralSubject', marker: 'not', side: 'before' }, { id: 'pluralObject' }];
    raw.initial = ['order', 'moon', 'star', 'rise', 'fall', 'pluralSubject'];
    raw.steps = [{ id: 1, type: 'trial', situation: 'Write:', idea: { subject: 'moon', verb: 'fall', marks: ['pluralSubject'] } }];
    const lang = parseChapter(raw);
    const trial = buildPuzzle(lang, 1, 1);
    expect(trial.answer).toEqual(['not', 'moon', 'fall']);
    expect(glowOf(trial, ['not', 'moon', 'fall'])).toBe(3);
    // the same signs with the mark on the wrong side: the plural is lost
    expect(glowOf(trial, ['moon', 'not', 'fall'])).toBeLessThan(3);
  });
  it('asks a trial for the city\'s own order', () => {
    const trial = buildPuzzle(c, 4, 1);
    expect(glowOf(trial, ['moon', 'fall'])).toBe(3);
    expect(glowOf(trial, ['fall', 'moon'])).toBeLessThan(3);
  });
});

describe('rounds', () => {
  it('draws new lines when the chapter comes round again, and keeps the first round as it was', () => {
    expect(buildPuzzle(c, 2, 1, 0)).toEqual(buildPuzzle(c, 2, 1));
    const firsts = [1, 2, 5, 6].map((step) => buildPuzzle(c, step, 1).target);
    const seconds = [1, 2, 5, 6].map((step) => buildPuzzle(c, step, 1, 1).target);
    expect(seconds).not.toEqual(firsts);
  });
});
