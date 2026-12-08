// Local play without Reddit: `npm run local`, then open http://localhost:5179/game.html
// Serves the real client and the real engine; only Redis and the Reddit account are replaced
// by memory. Pick a night with ?step=8&attempt=1. Not part of the app sent to Reddit.
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { goalFor, glowOf, orderOf, stepAt } from './src/shared/engine';
import type { GuessResponse, Night, Outcome, PlayRecord, StateResponse, Stats } from './src/shared/api';
import { chapter, glyphsFor, notebookOf, publicPuzzle, puzzleFor, shownSolution, solutionOf } from './src/server/core/chapter';
import { cleanMeaning, shareLine } from './src/server/core/notebook';
import type { Proposal } from './src/server/core/notebook';
import { applyGuess, applyRepeat, bellsRung, isDone, litRoad } from './src/server/core/play';

const plays = new Map<string, PlayRecord>();
const proposals: Proposal[] = [];
let streak = 0;
let storyRead = false;

const nightOf = (req: IncomingMessage): Night => {
  const query = new URL(req.headers.referer ?? 'http://localhost/').searchParams;
  const stepId = Math.max(1, Number(query.get('step')) || 1);
  const attempt = Math.max(1, Number(query.get('attempt')) || 1);
  const round = Math.max(0, Number(query.get('round')) || 0);
  return { stepId, attempt, day: stepId, ...(round > 0 ? { round } : {}) };
};

const demoOf = (req: IncomingMessage) => new URL(req.headers.referer ?? 'http://localhost/').searchParams.has('demo');

// A pretend crowd, so the end screen has numbers to show.
// one pretend traveler already lit the road: the player's own light is the second one needed
const statsOf = (lit: boolean): Stats => ({ players: 12, solvers: lit ? 2 : 1 });

const outcomeOf = (night: Night, record: PlayRecord): Outcome => {
  const counted = litRoad(record, puzzleFor(night));
  const stats = statsOf(counted);
  return {
    ...shownSolution(puzzleFor(night), record.solved),
    solved: record.solved,
    counted,
    stats,
    streak,
    goal: goalFor(stepAt(chapter, night.stepId), stats, chapter),
    ...(record.solved && stepAt(chapter, night.stepId).gift !== undefined
      ? { gift: stepAt(chapter, night.stepId).gift ?? '' }
      : {}),
  };
};

const send = (res: ServerResponse, status: number, body: unknown) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
};

const readJson = async (req: IncomingMessage): Promise<unknown> => {
  let text = '';
  for await (const chunk of req) text += String(chunk);
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
};

const localApi = (): Plugin => ({
  name: 'siderane-local-api',
  configureServer(server) {
    // the address Vite prints has no page of its own: send it to the feed screen
    server.middlewares.use((req, res, next) => {
      if (req.url !== '/') return next();
      res.statusCode = 302;
      res.setHeader('Location', '/splash.html');
      res.end();
    });
    server.middlewares.use('/api', (req, res) => {
      void (async () => {
        const night = nightOf(req);
        const key = `${night.stepId}:${night.attempt}:${night.round ?? 0}`;
        const puzzle = puzzleFor(night);
        const play = plays.get(key);

        if (req.url === '/state') {
          const body: StateResponse = {
            night,
            // ?demo=1 shows a demo post: replayed like a past night
            live: !demoOf(req),
            ...(demoOf(req) ? { demo: true } : {}),
            progress: { ...night, lastRun: '' },
            steps: chapter.steps.map((s) => ({ id: s.id, type: s.type })),
            puzzle: publicPuzzle(puzzle),
            glyphs: glyphsFor(puzzle),
            loggedIn: true,
            storyRead,
          };
          if (play) {
            body.play = play;
            body.glows = play.guesses.map((g) => glowOf(puzzle, g));
            body.orders = play.guesses.map((g) => orderOf(puzzle, g));
            if (isDone(play, puzzle.bells)) body.outcome = outcomeOf(night, play);
          }
          if (stepAt(chapter, night.stepId).type === 'trial') {
            const stats = statsOf(litRoad(play, puzzle));
            body.gate = { stats, goal: goalFor(stepAt(chapter, night.stepId), stats, chapter) };
          }
          return send(res, 200, body);
        }

        if (req.url === '/guess' && req.method === 'POST') {
          const body = await readJson(req);
          const answer =
            typeof body === 'object' && body !== null && 'answer' in body && Array.isArray(body.answer)
              ? body.answer.map(String)
              : [];
          const result = applyGuess(play, puzzle, answer);
          if (!result.ok) return send(res, 400, { status: 'error', message: result.error });
          plays.set(key, result.record);
          if (result.done) streak += 1;
          const reply: GuessResponse = {
            glow: result.glow,
            order: result.order,
            done: result.done,
            attemptsLeft: puzzle.bells - bellsRung(result.record),
          };
          if (result.done) reply.outcome = outcomeOf(night, result.record);
          return send(res, 200, reply);
        }

        if (req.url === '/story-read' && req.method === 'POST') {
          storyRead = true;
          return send(res, 200, { status: 'ok' });
        }

        if (req.url === '/repeat' && req.method === 'POST') {
          if (stepAt(chapter, night.stepId).type !== 'encounter') {
            return send(res, 400, { status: 'error', message: 'Nobody is speaking' });
          }
          const result = applyRepeat(play, puzzle);
          if (!result.ok) return send(res, 400, { status: 'error', message: result.error });
          plays.set(key, result.record);
          return send(res, 200, { bellsLeft: puzzle.bells - bellsRung(result.record) });
        }

        const past = /^\/archive\/(\d+)\/(\d+)(\/guess)?$/.exec((req.url ?? '').split('?')[0] ?? '');
        if (past) {
          const old = puzzleFor({ stepId: Number(past[1]), attempt: Number(past[2]) });
          if (!past[3]) return send(res, 200, { puzzle: publicPuzzle(old), glyphs: glyphsFor(old) });
          const body = await readJson(req);
          const answer =
            typeof body === 'object' && body !== null && 'answer' in body && Array.isArray(body.answer)
              ? body.answer.map(String)
              : [];
          const glow = glowOf(old, answer);
          const order = orderOf(old, answer);
          return send(res, 200, glow === 3 ? { glow, order, solution: solutionOf(old) } : { glow, order });
        }

        if (req.url === '/notebook') return send(res, 200, notebookOf(proposals));

        if (req.url === '/notebook/propose' && req.method === 'POST') {
          const body = await readJson(req);
          const fields = typeof body === 'object' && body !== null ? Object.fromEntries(Object.entries(body)) : {};
          const meaning = typeof fields.meaning === 'string' ? cleanMeaning(fields.meaning) : undefined;
          if (typeof fields.radicalIndex !== 'number' || meaning === undefined) {
            return send(res, 400, { status: 'error', message: 'Write a meaning of 1 to 30 characters' });
          }
          // each local proposal counts as one vote, so three alike make a reading "agreed"
          proposals.push({ radicalIndex: fields.radicalIndex, meaning, author: 'you', score: 1 });
          return send(res, 200, { status: 'ok' });
        }

        if (req.url === '/share' && req.method === 'POST') {
          if (!play || !isDone(play, puzzle.bells)) return send(res, 409, { status: 'error', message: 'Finish tonight first' });
          const tries = play.guesses.map((guess) => ({ guess, glow: glowOf(puzzle, guess), order: orderOf(puzzle, guess) }));
          return send(res, 200, {
            text: shareLine(night.stepId, tries, puzzle.direction === 'read' ? 'word' : 'sign', play.solved, streak),
          });
        }

        if (req.url === '/reset') {
          storyRead = false;
          plays.clear();
          proposals.length = 0;
          streak = 0;
          return send(res, 200, { reset: true });
        }
        return send(res, 404, { status: 'error', message: 'Unknown route' });
      })();
    });
  },
});

export default defineConfig({
  root: 'src/client',
  // its own cache: sharing one with the editor leaves stale files and a blank page
  cacheDir: '../../node_modules/.vite-local',
  publicDir: '../../public',
  plugins: [react(), tailwind(), localApi()],
  // IPv4 explicitly: Node would otherwise listen on ::1 only and some browsers get "refused".
  server: { host: '127.0.0.1', port: 5179, strictPort: true },
});
