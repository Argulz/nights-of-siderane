import type { Arrangement, Radical, Word } from './types';

export type Stroke = { path: string; transform: string };

// One transform per radical, in an 80×80 box.
const SLOTS: Record<Arrangement, [string, string]> = {
  stack: ['translate(0,0) scale(1,0.5)', 'translate(0,40) scale(1,0.5)'],
  beside: ['translate(0,0) scale(0.5,1)', 'translate(40,0) scale(0.5,1)'],
  enclose: ['translate(0,0) scale(1,1)', 'translate(20,20) scale(0.5,0.5)'],
};
const FULL = 'translate(0,0) scale(1,1)';

/** Turns a word's recipe into drawable strokes. No glyph is ever stored as an image. */
export const layoutGlyph = (word: Word, radicals: Radical[]): Stroke[] => {
  const slots = word.arrangement ? SLOTS[word.arrangement] : [FULL];
  return word.radicals.map((id, i) => {
    const radical = radicals.find((r) => r.id === id);
    if (!radical) throw new Error(`Unknown radical ${id} in word ${word.id}`);
    return { path: radical.path, transform: slots[i] ?? FULL };
  });
};
