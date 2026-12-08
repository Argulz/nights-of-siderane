import { describe, expect, it } from 'vitest';
import { cleanMeaning, parseProposal, proposalText, rankProposals, shareLine } from './notebook';

describe('parseProposal', () => {
  it('reads a proposal comment', () => {
    expect(parseProposal('Radical 3 = big')).toEqual({ radicalIndex: 3, meaning: 'big' });
  });
  it('tolerates case, spacing and a following line', () => {
    expect(parseProposal('  radical 12 =   The Sky \nbecause of the arc')).toEqual({
      radicalIndex: 12,
      meaning: 'The Sky',
    });
  });
  it('ignores anything else', () => {
    expect(parseProposal('I think it means big')).toBeNull();
    expect(parseProposal('Radical 0 = big')).toBeNull();
    expect(parseProposal('Radical 3 = ')).toBeNull();
    expect(parseProposal(`Radical 3 = ${'x'.repeat(31)}`)).toBeNull();
  });
  it('round-trips with proposalText', () => {
    expect(parseProposal(proposalText(4, 'star'))).toEqual({ radicalIndex: 4, meaning: 'star' });
  });
});

describe('cleanMeaning', () => {
  it('trims and collapses spaces', () => {
    expect(cleanMeaning('  the   sky ')).toBe('the sky');
  });
  it('rejects empty, too long or multi-line text', () => {
    expect(cleanMeaning('   ')).toBeUndefined();
    expect(cleanMeaning('x'.repeat(31))).toBeUndefined();
    expect(cleanMeaning('big\nRadical 2 = small')).toBeUndefined();
  });
});

describe('rankProposals', () => {
  const all = [
    { radicalIndex: 1, meaning: 'Big', author: 'a', score: 2 },
    { radicalIndex: 1, meaning: 'big', author: 'b', score: 1 },
    { radicalIndex: 1, meaning: 'tall', author: 'c', score: 2 },
    { radicalIndex: 2, meaning: 'water', author: 'd', score: 2 },
  ];
  it('groups equal meanings and adds their scores', () => {
    const [first] = rankProposals(all, 3);
    expect(first).toEqual({
      radicalIndex: 1,
      top: [
        { meaning: 'Big', score: 3 },
        { meaning: 'tall', score: 2 },
      ],
      retained: 'Big',
    });
  });
  it('does not retain a meaning below the agreed score', () => {
    expect(rankProposals(all, 3)[1]).toEqual({ radicalIndex: 2, top: [{ meaning: 'water', score: 2 }] });
  });
  it('keeps at most three meanings per radical', () => {
    const many = ['a', 'b', 'c', 'd'].map((meaning, i) => ({
      radicalIndex: 1,
      meaning,
      author: 'x',
      score: i,
    }));
    expect(rankProposals(many, 99)[0]?.top.map((t) => t.meaning)).toEqual(['d', 'c', 'b']);
  });
});

describe('shareLine', () => {
  const tries = [
    { guess: ['the men', 'watch'], glow: 0 as const, order: 0 as const },
    { guess: ['the men', 'not', 'watch', 'the sun'], glow: 2 as const, order: 1 as const },
    { guess: ['the men', 'watch', 'the star'], glow: 3 as const, order: 3 as const },
  ];
  it('gives the length and the glow of each missed try, and only "solved" for the right one', () => {
    expect(shareLine(5, tries, 'word', true, 4)).toBe(
      'Night 5 in Siderane: solved in 3\n\nTry 1: 2 words, rosette dark, lamp dark\n\nTry 2: 4 words, rosette bright, lamp faint\n\nTry 3: solved\n\n4 nights in a row'
    );
  });
  it('never shows a word that was tried', () => {
    const text = shareLine(5, tries, 'word', true, 4);
    for (const word of ['men', 'watch', 'sun', 'star', 'not ']) expect(text).not.toContain(word);
  });
  it('counts signs for a trial, and says when the night was not solved', () => {
    expect(shareLine(8, [{ guess: ['star'], glow: 1, order: 0 }], 'sign', false, 0)).toBe(
      'Night 8 in Siderane: not solved\n\nTry 1: 1 sign, rosette faint, lamp dark\n\n0 nights in a row'
    );
  });
});
