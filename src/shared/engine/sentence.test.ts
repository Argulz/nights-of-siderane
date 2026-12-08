import { describe, expect, it } from 'vitest';
import { parseChapter } from './chapter';
import { miniChapter } from './fixture';
import { toEnglish, toGlyphs } from './sentence';

const c = parseChapter(miniChapter());

describe('sentences', () => {
  it('renders subject, verb and a plural object', () => {
    const idea = { subject: 'city', verb: 'border', object: 'sky', marks: ['pluralObject' as const] };
    expect(toGlyphs(idea, c)).toEqual(['city', 'border', 'sky', 'sky']);
    expect(toEnglish(idea, c)).toEqual(['the city', 'borders', 'the skies']);
  });
  it('places the "that" marker after the subject', () => {
    const idea = {
      subject: 'city',
      verb: 'border',
      object: 'sky',
      marks: ['pluralObject' as const, 'that' as const],
    };
    expect(toGlyphs(idea, c)).toEqual(['city', 'that', 'border', 'sky', 'sky']);
    expect(toEnglish(idea, c)).toEqual(['the city', 'that', 'borders', 'the skies']);
  });
  it('doubles a plural subject and ends with the negation marker', () => {
    const idea = { subject: 'star', verb: 'fall', marks: ['pluralSubject' as const, 'negation' as const] };
    expect(toGlyphs(idea, c)).toEqual(['star', 'star', 'fall', 'not']);
    expect(toEnglish(idea, c)).toEqual(['the stars', 'do not', 'fall']);
  });
  it('follows the order of the language and puts each mark on the side its rule says', () => {
    const raw = miniChapter();
    raw.rules = [
      { id: 'order', pattern: 'osv' },
      { id: 'pluralSubject' },
      { id: 'pluralObject', marker: 'that', side: 'before' },
      { id: 'negation', marker: 'not', side: 'before' },
      { id: 'that', marker: 'that' },
    ];
    const idea = { subject: 'city', verb: 'border', object: 'sky', marks: ['pluralObject' as const, 'negation' as const] };
    expect(toGlyphs(idea, parseChapter(raw))).toEqual(['that', 'sky', 'city', 'not', 'border']);
  });
  it('negates a singular subject with "does not"', () => {
    const idea = { subject: 'star', verb: 'fall', marks: ['negation' as const] };
    expect(toEnglish(idea, c)).toEqual(['the star', 'does not', 'fall']);
  });
});
