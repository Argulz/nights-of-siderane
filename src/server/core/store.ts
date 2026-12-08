import { redis } from '@devvit/web/server';
import type { Progress } from '../../shared/engine';
import type { Night, PlayRecord, Stats } from '../../shared/api';

const FIRST_NIGHT: Progress = { stepId: 1, attempt: 1, day: 1, lastRun: '' };
// a later round gets its own keys, so the plays of the first round never block it
const nightKey = (n: Pick<Night, 'stepId' | 'attempt' | 'round'>) =>
  `${n.stepId}:${n.attempt}${n.round ? `:r${n.round}` : ''}`;
const MISTAKE = 'm:';

const isProgress = (x: unknown): x is Progress =>
  typeof x === 'object' &&
  x !== null &&
  'stepId' in x &&
  typeof x.stepId === 'number' &&
  'attempt' in x &&
  typeof x.attempt === 'number' &&
  'day' in x &&
  typeof x.day === 'number' &&
  'lastRun' in x &&
  typeof x.lastRun === 'string';

const isPlay = (x: unknown): x is PlayRecord =>
  typeof x === 'object' &&
  x !== null &&
  'guesses' in x &&
  Array.isArray(x.guesses) &&
  'solved' in x &&
  typeof x.solved === 'boolean';

const parse = (text: string | undefined): unknown => {
  if (text === undefined) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

export const getProgress = async (): Promise<Progress> => {
  const stored = parse(await redis.get('progress'));
  return isProgress(stored) ? stored : FIRST_NIGHT;
};

export const setProgress = async (p: Progress): Promise<void> => {
  await redis.set('progress', JSON.stringify(p));
};

export const getPlay = async (n: Night, userId: string): Promise<PlayRecord | undefined> => {
  const stored = parse(await redis.hGet(`play:${nightKey(n)}`, userId));
  return isPlay(stored) ? stored : undefined;
};

export const savePlay = async (n: Night, userId: string, record: PlayRecord): Promise<void> => {
  await redis.hSet(`play:${nightKey(n)}`, { [userId]: JSON.stringify(record) });
};

/** Counts one more player, solver or first-guess mistake for the night. */
export const bumpStats = async (
  n: Night,
  what: { player?: boolean; solver?: boolean; mistake?: { expected: string; given: string } }
): Promise<void> => {
  const key = `stats:${nightKey(n)}`;
  if (what.player) await redis.hIncrBy(key, 'players', 1);
  if (what.solver) await redis.hIncrBy(key, 'solvers', 1);
  if (what.mistake) await redis.hIncrBy(key, `${MISTAKE}${what.mistake.expected}>${what.mistake.given}`, 1);
};

export const getStats = async (n: Pick<Night, 'stepId' | 'attempt' | 'round'>): Promise<Stats> => {
  const all = await redis.hGetAll(`stats:${nightKey(n)}`);
  const count = (field: string) => Number(all[field] ?? 0) || 0;
  const stats: Stats = { players: count('players'), solvers: count('solvers') };
  const top = Object.keys(all)
    .filter((f) => f.startsWith(MISTAKE))
    .sort((a, b) => count(b) - count(a))[0];
  if (top !== undefined && stats.players > 0) {
    const [expected = '', given = ''] = top.slice(MISTAKE.length).split('>');
    stats.topMistake = { expected, given, share: count(top) / stats.players };
  }
  return stats;
};

/** Consecutive nights finished by this player, counted once per night. */
export const bumpStreak = async (userId: string, day: number): Promise<number> => {
  const key = `streak:${userId}`;
  const stored = await redis.hGetAll(key);
  const last = Number(stored.last ?? 0);
  const count = Number(stored.count ?? 0);
  if (last === day) return count;
  const next = last === day - 1 ? count + 1 : 1;
  await redis.hSet(key, { last: String(day), count: String(next) });
  return next;
};

// bump it when the prologue changes enough to be worth telling again
const STORY = 'journal';

// bumping 'story:edition' in Redis tells the story again to every player
const storyEdition = async (): Promise<string> => `${STORY}:${(await redis.get('story:edition')) ?? '0'}`;

/** Whether this player has read the current prologue, on any device. */
export const hasReadStory = async (userId: string): Promise<boolean> =>
  (await redis.get(`story:${userId}`)) === (await storyEdition());

export const markStoryRead = async (userId: string): Promise<void> => {
  await redis.set(`story:${userId}`, await storyEdition());
};

export const getStreak = async (userId: string): Promise<number> =>
  Number((await redis.hGet(`streak:${userId}`, 'count')) ?? 0);
