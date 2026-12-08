import { buildPuzzle, marksAt } from './puzzle';
import type { Chapter } from './types';

export type Issue = { stepId: number; attempt?: number; message: string };

const ATTEMPTS = [1, 2, 3, 4];
const FREE_WALKS = 3;

/** Plays the whole chapter ahead of time and lists every step that would break for players. */
export const verifyChapter = (c: Chapter): Issue[] => {
  const issues: Issue[] = [];
  for (const step of c.steps) {
    if (!step.idea) continue;
    // the whole language is spoken from the first night; what grows is the number of marks
    if (step.idea.marks.length !== marksAt(step.id)) {
      issues.push({
        stepId: step.id,
        message: `carries ${step.idea.marks.length} marks, night ${step.id} needs ${marksAt(step.id)}`,
      });
    }
    // the generator respects who can do what; an authored sentence must too
    const { subject, verb, object } = step.idea;
    const word = (id: string) => c.words.find((w) => w.id === id);
    const accepts = (categories: string[] | undefined, id: string) =>
      (categories ?? []).includes(word(id)?.category ?? '');
    if (!accepts(word(verb)?.subjects, subject)) {
      issues.push({ stepId: step.id, message: `${subject} cannot be the subject of ${verb}` });
    }
    if (object !== undefined) {
      const objects = word(verb)?.objects;
      if (objects === undefined) issues.push({ stepId: step.id, message: `${verb} takes no object` });
      else if (!accepts(objects, object)) {
        issues.push({ stepId: step.id, message: `${object} cannot be the object of ${verb}` });
      }
    }
  }
  for (let stepId = 1; stepId <= c.steps.length + FREE_WALKS; stepId++) {
    for (const attempt of ATTEMPTS) {
      try {
        buildPuzzle(c, stepId, attempt);
      } catch (error) {
        issues.push({ stepId, attempt, message: error instanceof Error ? error.message : String(error) });
      }
    }
  }
  return issues;
};
