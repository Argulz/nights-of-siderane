import { Hono } from 'hono';
import { context, redis } from '@devvit/web/server';
import { glowOf, goalFor, isPastNight, orderOf, stepAt } from '../../shared/engine';
import type {
  ArchiveGuessResponse,
  ArchivePuzzleResponse,
  ErrorResponse,
  GuessResponse,
  Night,
  Outcome,
  PlayRecord,
  RepeatResponse,
  StateResponse,
} from '../../shared/api';
import { chapter, glyphsFor, nightAt, publicPuzzle, puzzleFor, shownSolution, solutionOf } from '../core/chapter';
import { applyGuess, applyRepeat, bellsRung, isDone, litRoad } from '../core/play';
import {
  bumpStats,
  bumpStreak,
  getPlay,
  getProgress,
  getStats,
  getStreak,
  hasReadStory,
  markStoryRead,
  savePlay,
} from '../core/store';

export const api = new Hono();

const error = (message: string): ErrorResponse => ({ status: 'error', message });

const positive = (x: unknown): number | undefined =>
  typeof x === 'number' && Number.isInteger(x) && x > 0 ? x : undefined;

/** The night a post was created for, read from its post data; the current night when absent. */
const nightOfPost = async (): Promise<{ night: Night; live: boolean }> => {
  const progress = await getProgress();
  const current: Night = nightAt(progress);
  const data = context.postData;
  const stepId = positive(data?.stepId);
  const attempt = positive(data?.attempt);
  const day = positive(data?.day);
  if (stepId === undefined || attempt === undefined || day === undefined) return { night: current, live: true };
  const round = positive(data?.round);
  return { night: { stepId, attempt, day, ...(round ? { round } : {}) }, live: !isDemo() && day === current.day };
};

// a demo post never takes part in the road: it plays like a past night, whatever night it shows
const isDemo = () => context.postData?.demo === true;

const outcomeOf = async (night: Night, record: PlayRecord, userId: string): Promise<Outcome> => {
  const stats = await getStats(night);
  return {
    ...shownSolution(puzzleFor(night), record.solved),
    solved: record.solved,
    counted: litRoad(record, puzzleFor(night)),
    stats,
    streak: await getStreak(userId),
    goal: goalFor(stepAt(chapter, night.stepId), stats, chapter),
    ...giftOf(night, record),
  };
};

const giftOf = (night: Night, record: PlayRecord): { gift?: string } => {
  const gift = stepAt(chapter, night.stepId).gift;
  return record.solved && gift !== undefined ? { gift } : {};
};

api.get('/state', async (c) => {
  const [{ night, live }, progress] = await Promise.all([nightOfPost(), getProgress()]);
  const puzzle = puzzleFor(night);
  const userId = context.userId;
  const play = userId && live ? await getPlay(night, userId) : undefined;
  const body: StateResponse = {
    night,
    live,
    progress,
    steps: chapter.steps.map((s) => ({ id: s.id, type: s.type })),
    puzzle: publicPuzzle(puzzle),
    glyphs: glyphsFor(puzzle),
    loggedIn: userId !== undefined,
    storyRead: userId !== undefined && (await hasReadStory(userId)),
    ...(isDemo() ? { demo: true } : {}),
  };
  if (play && userId) {
    body.play = play;
    body.glows = play.guesses.map((g) => glowOf(puzzle, g));
    body.orders = play.guesses.map((g) => orderOf(puzzle, g));
    if (isDone(play, puzzle.bells)) body.outcome = await outcomeOf(night, play, userId);
  }
  const step = stepAt(chapter, night.stepId);
  if (step.type === 'trial' && live) {
    const stats = await getStats(night);
    body.gate = { stats, goal: goalFor(step, stats, chapter) };
  }
  return c.json<StateResponse>(body);
});

const answerOf = async (req: { json: () => Promise<unknown> }): Promise<string[] | undefined> => {
  const body = await req.json().catch(() => undefined);
  if (typeof body !== 'object' || body === null || !('answer' in body)) return undefined;
  const { answer } = body;
  return Array.isArray(answer) && answer.every((t) => typeof t === 'string') ? answer : undefined;
};

api.post('/guess', async (c) => {
  const userId = context.userId;
  if (!userId) return c.json<ErrorResponse>(error('Log in to play'), 401);
  const answer = await answerOf(c.req);
  if (!answer) return c.json<ErrorResponse>(error('Missing answer'), 400);
  const { night, live } = await nightOfPost();
  if (!live) return c.json<ErrorResponse>(error('This night is over'), 409);

  const puzzle = puzzleFor(night);
  if (!(await holdPlay(night, userId))) return c.json<ErrorResponse>(error('One try at a time'), 409);
  try {
    const before = await getPlay(night, userId);
    const result = applyGuess(before, puzzle, answer);
    if (!result.ok) return c.json<ErrorResponse>(error(result.error), 400);
    await savePlay(night, userId, result.record);
    // a player who only asked for a repeat has a record but has not played yet
    // counted once, on the first try that lights the road: a close reading is enough, not only the exact one
    await bumpStats(night, {
      player: (before?.guesses.length ?? 0) === 0,
      solver: !litRoad(before, puzzle) && litRoad(result.record, puzzle),
    });
    return c.json<GuessResponse>(await guessBody(night, userId, puzzle.bells, result));
  } finally {
    await releasePlay(night, userId);
  }
});

const guessBody = async (
  night: Night,
  userId: string,
  bells: number,
  result: Extract<ReturnType<typeof applyGuess>, { ok: true }>
): Promise<GuessResponse> => {
  const body: GuessResponse = {
    glow: result.glow,
    order: result.order,
    done: result.done,
    attemptsLeft: bells - bellsRung(result.record),
  };
  if (result.done) {
    await bumpStreak(userId, night.day);
    body.outcome = await outcomeOf(night, result.record, userId);
  }
  return body;
};

// A character is asked to say their line again: it costs a bell, never the last one.
api.post('/repeat', async (c) => {
  const userId = context.userId;
  if (!userId) return c.json<ErrorResponse>(error('Log in to play'), 401);
  const { night, live } = await nightOfPost();
  if (!live) return c.json<ErrorResponse>(error('This night is over'), 409);
  if (stepAt(chapter, night.stepId).type !== 'encounter') return c.json<ErrorResponse>(error('Nobody is speaking'), 400);
  const puzzle = puzzleFor(night);
  if (!(await holdPlay(night, userId))) return c.json<ErrorResponse>(error('One request at a time'), 409);
  try {
    const result = applyRepeat(await getPlay(night, userId), puzzle);
    if (!result.ok) return c.json<ErrorResponse>(error(result.error), 400);
    await savePlay(night, userId, result.record);
    return c.json<RepeatResponse>({ bellsLeft: puzzle.bells - bellsRung(result.record) });
  } finally {
    await releasePlay(night, userId);
  }
});

api.post('/story-read', async (c) => {
  const userId = context.userId;
  if (userId) await markStoryRead(userId);
  return c.json({ status: 'ok' });
});

// One answer at a time per player and night: parallel requests would all be graded against the
// same record and ring a single bell. The lock lapses on its own if a request dies.
const holdPlay = async (night: Night, userId: string): Promise<boolean> => {
  const key = `lock:${night.day}:${userId}`;
  // a counter, whose first increment is certain to be 1: what SET NX returns is not documented
  const holders = await redis.incrBy(key, 1);
  await redis.expire(key, 10);
  return holders === 1;
};
const releasePlay = (night: Night, userId: string) => redis.del(`lock:${night.day}:${userId}`);

/** Past nights: replayable, graded, never recorded. */
// a night is past when it comes before the traveler's: an earlier round, step, or attempt of this step
const archiveNight = (
  stepParam: string,
  attemptParam: string,
  roundParam: string | undefined,
  now: { stepId: number; attempt: number; round?: number }
) => {
  const stepId = positive(Number(stepParam));
  const attempt = positive(Number(attemptParam));
  const round = Math.max(0, Number(roundParam ?? 0) || 0);
  if (stepId === undefined || attempt === undefined) return undefined;
  const night = { stepId, attempt, ...(round > 0 ? { round } : {}) };
  const data = context.postData;
  // a demo post opens its own night only, even one the road has not reached
  const shown = isDemo() && data?.stepId === stepId && data.attempt === attempt && round === 0;
  return shown || isPastNight(night, now) ? night : undefined;
};

api.get('/archive/:stepId/:attempt', async (c) => {
  const progress = await getProgress();
  const night = archiveNight(c.req.param('stepId'), c.req.param('attempt'), c.req.query('round'), progress);
  if (!night) return c.json<ErrorResponse>(error('Unknown night'), 404);
  const puzzle = puzzleFor(night);
  return c.json<ArchivePuzzleResponse>({ puzzle: publicPuzzle(puzzle), glyphs: glyphsFor(puzzle) });
});

api.post('/archive/:stepId/:attempt/guess', async (c) => {
  const progress = await getProgress();
  const night = archiveNight(c.req.param('stepId'), c.req.param('attempt'), c.req.query('round'), progress);
  const answer = await answerOf(c.req);
  if (!night || !answer) return c.json<ErrorResponse>(error('Unknown night or missing answer'), 400);
  const puzzle = puzzleFor(night);
  const body: ArchiveGuessResponse = { glow: glowOf(puzzle, answer), order: orderOf(puzzle, answer) };
  if (body.glow === 3) body.solution = solutionOf(puzzle);
  return c.json<ArchiveGuessResponse>(body);
});
