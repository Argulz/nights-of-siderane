import type { Glow, Goal, Progress, PublicPuzzle, StepType, Stroke } from './engine';

/** `repeats`: how many times a character was asked to say their line again, a bell each. */
export type PlayRecord = { guesses: string[][]; solved: boolean; repeats?: number };

export type Stats = {
  players: number;
  solvers: number;
  topMistake?: { expected: string; given: string; share: number };
};

/** Which night a post shows. Stored in the post's data when it is created. */
/** `round`: which time around the chapter this night belongs to (absent: the first). */
export type Night = { stepId: number; attempt: number; day: number; round?: number };

/**
 * Sent only once the player's game is over. `solution` is there only for a player who read the
 * line: the game never translates, it only shows back what was read.
 */
export type Outcome = {
  solution?: string[];
  solved: boolean;
  /** Whether one of the player's tries lit the road: a close reading counts for the community, not only the exact one. */
  counted: boolean;
  stats: Stats;
  streak: number;
  goal: Goal;
  /** A page a character hands over, only to those who understood them. */
  gift?: string;
};

export type StateResponse = {
  night: Night;
  /** False for an old post: it can be replayed, but nothing is recorded. */
  live: boolean;
  progress: Progress;
  steps: { id: number; type: StepType }[];
  puzzle: PublicPuzzle;
  /** Strokes of every word the puzzle shows, keyed by word id. */
  glyphs: Record<string, Stroke[]>;
  play?: PlayRecord;
  /** How the Rosette answered each guess already made. */
  glows?: Glow[];
  /** How the lamp answered each guess: whether the right words stood in the right order. */
  orders?: Glow[];
  outcome?: Outcome;
  loggedIn: boolean;
  /** Whether this player already read the prologue, remembered by the server across devices. */
  storyRead?: boolean;
  /** On a trial: how many travelers have already lit the gate. */
  gate?: { stats: Stats; goal: Goal };
  /** A demo post for visitors and judges: replayable like a past night, outside the real road. */
  demo?: boolean;
};

export type RepeatResponse = { bellsLeft: number };

export type GuessResponse = {
  glow: Glow;
  order: Glow;
  done: boolean;
  attemptsLeft: number;
  outcome?: Outcome;
};

export type ArchivePuzzleResponse = { puzzle: PublicPuzzle; glyphs: Record<string, Stroke[]> };

export type ArchiveGuessResponse = { glow: Glow; order: Glow; solution?: string[] };

/** The notebook never carries the true meaning of a radical: only what players proposed. */
export type NotebookRadical = {
  index: number;
  path: string;
  top: { meaning: string; score: number }[];
  retained: string | null;
};
/** `thread` is the Reddit post where the readings are voted on. */
export type NotebookResponse = { radicals: NotebookRadical[]; thread?: string };

export type ShareResponse = { text: string };

export type ErrorResponse = { status: 'error'; message: string };
