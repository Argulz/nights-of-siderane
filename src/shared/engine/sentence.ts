import type { Chapter, Idea, Mark, Word } from './types';

const wordOf = (c: Chapter, id: string): Word => {
  const w = c.words.find((x) => x.id === id);
  if (!w) throw new Error(`Unknown word ${id}`);
  return w;
};

/**
 * The sentence in glyphs, in the order of the language (its "order" rule; subject, verb, object
 * when unset). Every mark is a full sign written before or after the word it belongs to: a plural
 * next to its noun, "that" next to the subject, the negation next to the verb. A plural rule
 * without a marker writes the noun twice.
 */
export const toGlyphs = (idea: Idea, c: Chapter): string[] => {
  const marked = (word: string[], mark: Mark): string[] => {
    if (!idea.marks.includes(mark)) return word;
    const rule = c.rules.find((r) => r.id === mark);
    if (rule?.marker === undefined) {
      if (mark === 'pluralSubject' || mark === 'pluralObject') return [...word, ...word];
      throw new Error(`Rule ${mark} has no marker`);
    }
    return rule.side === 'before' ? [rule.marker, ...word] : [...word, rule.marker];
  };
  const subject = marked(marked([idea.subject], 'pluralSubject'), 'that');
  const verb = marked([idea.verb], 'negation');
  const object = idea.object === undefined ? [] : marked([idea.object], 'pluralObject');
  const pattern = c.rules.find((r) => r.id === 'order')?.pattern ?? 'svo';
  return [...pattern].flatMap((part) => (part === 's' ? subject : part === 'v' ? verb : object));
};

/** English tokens, one per answer tile: noun phrases and "does not" are single tokens. */
export const toEnglish = (idea: Idea, c: Chapter): string[] => {
  const has = (m: Mark) => idea.marks.includes(m);
  const noun = (id: string, plural: boolean): string => {
    const w = wordOf(c, id);
    return `the ${plural ? (w.enAlt ?? w.en) : w.en}`;
  };
  const verb = wordOf(c, idea.verb);
  const base = verb.enAlt ?? verb.en;
  const plural = has('pluralSubject');
  const out = [noun(idea.subject, plural)];
  if (has('that')) out.push('that');
  if (has('negation')) out.push(plural ? 'do not' : 'does not', base);
  else out.push(plural ? base : verb.en);
  if (idea.object !== undefined) out.push(noun(idea.object, has('pluralObject')));
  return out;
};
