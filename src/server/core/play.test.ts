import { describe, expect, it } from 'vitest';
import { buildPuzzle, parseChapter } from '../../shared/engine';
import { miniChapter } from '../../shared/engine/fixture';
import { applyGuess, applyRepeat } from './play';

// Trial of the mini chapter: answer is ['moon', 'fall'].
const c = parseChapter(miniChapter());
const p = buildPuzzle(c, 4, 1);
const wrong = ['moon', 'rise'];

describe('applyGuess', () => {
  it('records a wrong first guess and keeps the game open', () => {
    const r = applyGuess(undefined, p, wrong);
    expect(r).toMatchObject({ ok: true, record: { guesses: [wrong], solved: false }, done: false });
    if (r.ok) expect(r.glow).toBeLessThan(3);
  });

  it('ends the game on a right guess', () => {
    const r = applyGuess({ guesses: [wrong], solved: false }, p, ['moon', 'fall']);
    expect(r).toMatchObject({ ok: true, glow: 3, done: true, record: { solved: true } });
  });

  it('ends a trial unsolved after its five bells', () => {
    expect(p.bells).toBe(5);
    const r = applyGuess({ guesses: Array.from({ length: 4 }, () => wrong), solved: false }, p, wrong);
    expect(r).toMatchObject({ ok: true, done: true, record: { solved: false } });
    if (r.ok) expect(r.record.guesses).toHaveLength(5);
  });

  it('refuses a guess once the game is over, leaving the record alone', () => {
    const solved = { guesses: [['moon', 'fall']], solved: true };
    expect(applyGuess(solved, p, wrong)).toEqual({ ok: false, error: 'finished' });
    expect(solved.guesses).toHaveLength(1);
    const spent = { guesses: Array.from({ length: 5 }, () => wrong), solved: false };
    expect(applyGuess(spent, p, ['moon', 'fall'])).toEqual({ ok: false, error: 'finished' });
  });

  it('refuses tiles that are not in the language', () => {
    expect(applyGuess(undefined, p, ['moon', 'banana'])).toEqual({ ok: false, error: 'invalid-tiles' });
  });

  it('lets a sign be written twice, as a plural needs', () => {
    expect(applyGuess(undefined, p, ['moon', 'moon', 'fall'])).toMatchObject({ ok: true });
  });

  it('refuses an empty line and a line longer than the room', () => {
    expect(applyGuess(undefined, p, [])).toEqual({ ok: false, error: 'wrong-length' });
    const long = Array.from({ length: p.room + 1 }, () => 'moon');
    expect(applyGuess(undefined, p, long)).toEqual({ ok: false, error: 'wrong-length' });
  });
});

describe('applyRepeat', () => {
  it('rings a bell for each repeat, and counts it against the night', () => {
    const r = applyRepeat({ guesses: [wrong], solved: false }, p);
    expect(r).toEqual({ ok: true, record: { guesses: [wrong], solved: false, repeats: 1 } });
    if (!r.ok) return;
    // three guesses and one repeat leave a single bell of five: it is for answering
    const late = { ...r.record, guesses: [wrong, wrong, wrong] };
    expect(applyRepeat(late, p)).toEqual({ ok: false, error: 'last-bell' });
    expect(applyGuess(late, p, wrong)).toMatchObject({ ok: true, done: true });
  });

  it('keeps the repeats when a guess follows', () => {
    const r = applyGuess({ guesses: [], solved: false, repeats: 2 }, p, wrong);
    expect(r).toMatchObject({ ok: true, record: { repeats: 2, guesses: [wrong] } });
  });
});
