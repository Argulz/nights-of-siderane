import { describe, expect, it } from 'vitest';
import { parseChapter } from './chapter';
import { miniChapter } from './fixture';
import { layoutGlyph } from './glyph';

const c = parseChapter(miniChapter());
const word = (id: string) => {
  const w = c.words.find((x) => x.id === id);
  if (!w) throw new Error(id);
  return w;
};

describe('layoutGlyph', () => {
  it('draws a single radical at full size', () => {
    expect(layoutGlyph(word('star'), c.radicals)).toEqual([
      { path: 'M1 1', transform: 'translate(0,0) scale(1,1)' },
    ]);
  });
  it('stacks two radicals top and bottom', () => {
    expect(layoutGlyph(word('sky'), c.radicals)).toEqual([
      { path: 'M4 4', transform: 'translate(0,0) scale(1,0.5)' },
      { path: 'M1 1', transform: 'translate(0,40) scale(1,0.5)' },
    ]);
  });
  it('puts two radicals side by side', () => {
    expect(layoutGlyph(word('border'), c.radicals)).toEqual([
      { path: 'M4 4', transform: 'translate(0,0) scale(0.5,1)' },
      { path: 'M5 5', transform: 'translate(40,0) scale(0.5,1)' },
    ]);
  });
  it('encloses the second radical in the first', () => {
    expect(layoutGlyph(word('city'), c.radicals)).toEqual([
      { path: 'M3 3', transform: 'translate(0,0) scale(1,1)' },
      { path: 'M1 1', transform: 'translate(20,20) scale(0.5,0.5)' },
    ]);
  });
});
