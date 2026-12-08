import { describe, expect, it } from 'vitest';
import { parseChapter } from './chapter';
import { miniChapter } from './fixture';
import { verifyChapter } from './verify';

describe('verifyChapter', () => {
  it('finds nothing wrong in a valid chapter', () => {
    const raw = miniChapter();
    // night 4 needs two marks
    raw.steps = [
      { id: 1, type: 'walk', novelty: { kind: 'word', id: 'star' } },
      { id: 2, type: 'walk', novelty: { kind: 'rule', id: 'pluralSubject' } },
      { id: 3, type: 'encounter', situation: 'One mark:', idea: { subject: 'star', verb: 'rise', marks: ['pluralSubject'] } },
      { id: 4, type: 'trial', situation: 'Two marks:', idea: { subject: 'moon', verb: 'fall', marks: ['pluralSubject', 'negation'] } },
    ];
    expect(verifyChapter(parseChapter(raw))).toEqual([]);
  });

  it('reports an authored sentence without the number of marks its night needs', () => {
    const issues = verifyChapter(parseChapter(miniChapter()));
    expect(issues).toEqual([{ stepId: 4, message: 'carries 0 marks, night 4 needs 2' }]);
  });

  it('reports an authored sentence whose subject or object the verb does not accept', () => {
    const raw = miniChapter();
    raw.initial = ['order', 'moon', 'star', 'city', 'sky', 'rise', 'fall', 'border'];
    raw.steps = [
      {
        id: 1,
        type: 'encounter',
        situation: 'Wrong subject:',
        idea: { subject: 'moon', verb: 'border', object: 'sky', marks: [] },
      },
      {
        id: 2,
        type: 'encounter',
        situation: 'Wrong object:',
        idea: { subject: 'city', verb: 'border', object: 'city', marks: [] },
      },
      {
        id: 3,
        type: 'encounter',
        situation: 'Object on a verb that takes none:',
        idea: { subject: 'moon', verb: 'rise', object: 'sky', marks: [] },
      },
    ];
    const issues = verifyChapter(parseChapter(raw));
    expect(issues.some((i) => i.stepId === 1 && /moon.*border/.test(i.message))).toBe(true);
    expect(issues.some((i) => i.stepId === 2 && /city.*border/.test(i.message))).toBe(true);
    expect(issues.some((i) => i.stepId === 3 && /rise.*no object/.test(i.message))).toBe(true);
  });

});
