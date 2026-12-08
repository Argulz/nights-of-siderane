import { verifyChapter } from '../../src/shared/engine';
import type { Chapter, Issue } from '../../src/shared/engine';
import { loadChapterText, serializeChapter } from './file';

export type Report = { fatal: string } | { issues: Issue[] };

/** Plays the whole chapter ahead of time, with the same code the game runs. */
export const checkChapter = (chapter: Chapter): Report => {
  const checked = loadChapterText(serializeChapter(chapter));
  return 'error' in checked ? { fatal: checked.error } : { issues: verifyChapter(checked.chapter) };
};

export const problemCount = (report: Report): number => ('fatal' in report ? 1 : report.issues.length);

