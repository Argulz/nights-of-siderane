import { glowOf, lightsRoad, orderOf } from '../../shared/engine';
import type { Glow, Puzzle } from '../../shared/engine';
import type { PlayRecord } from '../../shared/api';

export type GuessResult =
  | { ok: true; record: PlayRecord; glow: Glow; order: Glow; done: boolean }
  | { ok: false; error: 'finished' | 'invalid-tiles' | 'wrong-length' };

/** Bells already rung: every try spoken, every repeat asked. */
export const bellsRung = (r: PlayRecord | undefined): number => (r ? r.guesses.length + (r.repeats ?? 0) : 0);

export const isDone = (r: PlayRecord | undefined, bells: number): boolean =>
  r !== undefined && (r.solved || bellsRung(r) >= bells);

/** Whether one of the player's tries lit the road: only such players count for the traveler to move on. */
export const litRoad = (r: PlayRecord | undefined, p: Puzzle): boolean =>
  r !== undefined && r.guesses.some((g) => lightsRoad(p, g));

/** Asks a character to say their line again. Never the last bell: that one is for answering. */
export const applyRepeat = (
  record: PlayRecord | undefined,
  p: Puzzle
): { ok: true; record: PlayRecord } | { ok: false; error: 'finished' | 'last-bell' } => {
  if (isDone(record, p.bells)) return { ok: false, error: 'finished' };
  if (bellsRung(record) >= p.bells - 1) return { ok: false, error: 'last-bell' };
  return {
    ok: true,
    record: { guesses: record?.guesses ?? [], solved: false, repeats: (record?.repeats ?? 0) + 1 },
  };
};

/** Applies one guess to a player's record. Never mutates the record it is given. */
export const applyGuess = (
  record: PlayRecord | undefined,
  p: Puzzle,
  answer: string[]
): GuessResult => {
  if (isDone(record, p.bells)) return { ok: false, error: 'finished' };
  if (answer.length < 1 || answer.length > p.room) return { ok: false, error: 'wrong-length' };
  if (!answer.every((tile) => p.tiles.includes(tile))) return { ok: false, error: 'invalid-tiles' };
  const glow = glowOf(p, answer);
  const next: PlayRecord = { guesses: [...(record?.guesses ?? []), answer], solved: glow === 3 };
  if (record?.repeats !== undefined) next.repeats = record.repeats;
  return { ok: true, record: next, glow, order: orderOf(p, answer), done: isDone(next, p.bells) };
};
