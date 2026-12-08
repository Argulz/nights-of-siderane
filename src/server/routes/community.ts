import { Hono } from 'hono';
import { context, reddit, redis } from '@devvit/web/server';
import { glowOf, orderOf } from '../../shared/engine';
import type { ErrorResponse, NotebookResponse, ShareResponse } from '../../shared/api';
import { chapter, knownRadicals, nightAt, notebookOf, puzzleFor } from '../core/chapter';
import { cleanMeaning, parseProposal, proposalText, shareLine } from '../core/notebook';
import type { Proposal } from '../core/notebook';
import { isDone } from '../core/play';
import { notebookPostId, resultsCommentId } from '../core/post';
import { getPlay, getProgress, getStreak } from '../core/store';

export const community = new Hono();

const CACHE_KEY = 'notebook:cache';
const CACHE_SECONDS = 60;
const error = (message: string): ErrorResponse => ({ status: 'error', message });

const readProposals = async (): Promise<Proposal[]> => {
  const cached = await redis.get(CACHE_KEY);
  if (cached !== undefined) {
    const parsed: unknown = JSON.parse(cached);
    if (Array.isArray(parsed)) return parsed;
  }
  const postId = await notebookPostId();
  if (!postId) return [];
  const comments = await reddit.getComments({ postId, limit: 500, pageSize: 100 }).all();
  const proposals = comments.flatMap((comment): Proposal[] => {
    const parsed = parseProposal(comment.body);
    return parsed ? [{ ...parsed, author: comment.authorName, score: comment.score }] : [];
  });
  await cache(proposals);
  return proposals;
};

// Reddit's API is slow and rate-limited: one read serves everyone for a minute
const cache = async (proposals: Proposal[]): Promise<void> => {
  await redis.set(CACHE_KEY, JSON.stringify(proposals));
  await redis.expire(CACHE_KEY, CACHE_SECONDS);
};

community.get('/notebook', async (c) => {
  const postId = await notebookPostId();
  return c.json<NotebookResponse>({
    ...notebookOf(await readProposals()),
    ...(postId ? { thread: 'https://www.reddit.com/comments/' + postId.slice(3) } : {}),
  });
});

const fieldsOf = async (req: { json: () => Promise<unknown> }): Promise<Record<string, unknown>> => {
  const body = await req.json().catch(() => undefined);
  return typeof body === 'object' && body !== null ? Object.fromEntries(Object.entries(body)) : {};
};

// Only ever called from a player's own tap on "Propose": the comment is posted in their name.
community.post('/notebook/propose', async (c) => {
  if (!context.userId) return c.json<ErrorResponse>(error('Log in to propose a meaning'), 401);
  const { radicalIndex, meaning: raw } = await fieldsOf(c.req);
  const meaning = typeof raw === 'string' ? cleanMeaning(raw) : undefined;
  const radical = typeof radicalIndex === 'number' ? chapter.radicals[radicalIndex - 1] : undefined;
  if (typeof radicalIndex !== 'number' || !radical || !knownRadicals().has(radical.id)) {
    return c.json<ErrorResponse>(error('Unknown radical'), 400);
  }
  if (meaning === undefined) return c.json<ErrorResponse>(error('Write a meaning of 1 to 30 characters'), 400);
  const postId = await notebookPostId();
  if (!postId) return c.json<ErrorResponse>(error('The notebook is not open yet'), 409);
  const before = await readProposals();
  await reddit.submitComment({ id: postId, text: proposalText(radicalIndex, meaning), runAs: 'USER' });
  // Reddit lists a new comment late: reading again now would cache the list without it
  await cache([...before, { radicalIndex, meaning, author: '', score: 1 }]);
  return c.json({ status: 'ok' });
});

// Only ever called from a player's own tap on "Share".
community.post('/share', async (c) => {
  const userId = context.userId;
  if (!userId) return c.json<ErrorResponse>(error('Log in to share'), 401);
  const progress = await getProgress();
  const night = nightAt(progress);
  const play = await getPlay(night, userId);
  const puzzle = puzzleFor(night);
  if (!play || !isDone(play, puzzle.bells)) return c.json<ErrorResponse>(error('Finish tonight first'), 409);
  const parent = await resultsCommentId(night.day);
  if (!parent) return c.json<ErrorResponse>(error("Tonight's results thread is missing"), 409);
  const text = shareLine(
    night.stepId,
    play.guesses.map((guess) => ({ guess, glow: glowOf(puzzle, guess), order: orderOf(puzzle, guess) })),
    puzzle.direction === 'read' ? 'word' : 'sign',
    play.solved,
    await getStreak(userId)
  );
  await reddit.submitComment({ id: parent, text, runAs: 'USER' });
  return c.json<ShareResponse>({ text });
});
