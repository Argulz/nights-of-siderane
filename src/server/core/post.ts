import { context, reddit, redis } from '@devvit/web/server';
import { closeDay } from '../../shared/engine';
import type { Progress } from '../../shared/engine';
import type { Night } from '../../shared/api';
import { chapter, nightAt } from './chapter';
import { getProgress, getStats, setProgress } from './store';

type T1 = `t1_${string}`;
type T3 = `t3_${string}`;
export const isT1 = (id: string | undefined): id is T1 => id !== undefined && id.startsWith('t1_');
export const isT3 = (id: string | undefined): id is T3 => id !== undefined && id.startsWith('t3_');

const NOTEBOOK_KEY = 'notebook:post';
// the post of each day's night, so a missing one can be made again for that day
const postKey = (day: number) => `night:post:${day}`;
const resultsKey = (day: number) => `results:${day}`;

export const notebookPostId = async (): Promise<T3 | undefined> => {
  const id = await redis.get(NOTEBOOK_KEY);
  return isT3(id) ? id : undefined;
};

/** The pinned comment players reply to with their result, as Devvit's rules ask. */
export const resultsCommentId = async (day: number): Promise<T1 | undefined> => {
  const id = await redis.get(resultsKey(day));
  return isT1(id) ? id : undefined;
};

/** The chapter's night, and whether the dream comes back after a night nobody read. */
export const nightTitle = (n: { stepId: number; attempt: number }): string =>
  `Night ${n.stepId} in Siderane${n.attempt > 1 ? ': the dream returns' : ''}`;

/** One post per night. Its data says which night it is, so an old post still shows its own puzzle. */
export const createNightPost = async (p: Progress) => {
  const night: Night = nightAt(p);
  const post = await reddit.submitCustomPost({
    title: nightTitle(p),
    postData: night,
  });
  // a new subreddit may hold the app's posts for review: the app is a moderator, it lets its own night through
  await post.approve().catch((e: unknown) => console.error(`Could not approve the night post: ${String(e)}`));
  const comment = await reddit.submitComment({
    id: post.id,
    text: "Tonight's results. Reply here with yours from the game.",
  });
  // pinning needs moderator rights the app may lack: the thread works unpinned too
  await comment.distinguish(true).catch((e: unknown) => console.error(`Could not pin results: ${String(e)}`));
  await redis.set(resultsKey(p.day), comment.id);
  await redis.set(postKey(p.day), post.id);
  return post;
};

/** A post anyone can replay freely, to try a kind of night the road has not reached yet. */
export const createDemoPost = async (stepId: number, kind: string) => {
  const post = await reddit.submitCustomPost({
    title: `Demo: ${kind} in Siderane (night ${stepId})`,
    postData: { stepId, attempt: 1, day: stepId, demo: true },
  });
  await post.approve().catch((e: unknown) => console.error(`Could not approve the demo post: ${String(e)}`));
  return post;
};

/** Created once at install: every proposed meaning of a radical is a comment here. */
export const ensureNotebookPost = async (): Promise<void> => {
  if (await notebookPostId()) return;
  const post = await reddit.submitPost({
    subredditName: context.subredditName,
    title: 'The Notebook — what the radicals of Siderane mean',
    text: 'Propose a meaning from inside the game. Vote here for the readings you trust: the game never tells.',
  });
  await redis.set(NOTEBOOK_KEY, post.id);
  // pinning needs moderator rights the app may lack: the game links to the thread anyway
  await post.sticky().catch((e: unknown) => console.error('Could not pin the notebook: ' + String(e)));
};

/** Ends the night once per UTC date, then opens the next one. Safe to call twice. */
export const runDaily = async (today: string): Promise<{ created: boolean; progress: Progress }> => {
  // the scheduler and a moderator may both ask at once: only the first one closes the day
  const lock = `daily:${today}`;
  const callers = await redis.incrBy(lock, 1);
  await redis.expire(lock, 5 * 60);
  if (callers > 1) return { created: false, progress: await getProgress() };
  const before = await getProgress();
  const first = before.lastRun === '';
  const after = first ? { ...before, lastRun: today } : closeDay(before, await getStats(before), chapter, today);
  if (after === before) return { created: false, progress: before };
  await setProgress(after);
  await createNightPost(after);
  return { created: true, progress: after };
};

/** Opens a post for the night the traveler is on when none exists, without closing any night. */
export const ensureTonightPost = async (): Promise<boolean> => {
  const progress = await getProgress();
  if (await redis.get(postKey(progress.day))) return false;
  await createNightPost(progress);
  return true;
};

export const todayUtc = (): string => new Date().toISOString().slice(0, 10);
