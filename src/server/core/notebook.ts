import type { Glow } from '../../shared/engine';

/** One reading of a radical, proposed by a player as a Reddit comment. */
export type Proposal = { radicalIndex: number; meaning: string; author: string; score: number };

export type RankedRadical = {
  radicalIndex: number;
  top: { meaning: string; score: number }[];
  /** Present once the community agrees: the game itself never tells what a radical means. */
  retained?: string;
};

const MAX_MEANING = 30;
const MAX_SHOWN = 3;

/** A meaning as typed by a player: one short line, or undefined when it cannot be used. */
export const cleanMeaning = (raw: string): string | undefined => {
  if (/[\r\n]/.test(raw)) return undefined;
  const meaning = raw.trim().replace(/\s+/g, ' ');
  return meaning.length >= 1 && meaning.length <= MAX_MEANING ? meaning : undefined;
};

export const proposalText = (radicalIndex: number, meaning: string): string =>
  `Radical ${radicalIndex} = ${meaning}`;

/** Reads "Radical 3 = big" from the first line of a comment; null for anything else. */
export const parseProposal = (body: string): { radicalIndex: number; meaning: string } | null => {
  const match = /^\s*radical\s+(\d+)\s*=(.*)$/i.exec(body.split(/\r?\n/)[0] ?? '');
  if (!match) return null;
  const radicalIndex = Number(match[1]);
  const meaning = cleanMeaning(match[2] ?? '');
  return radicalIndex >= 1 && meaning !== undefined ? { radicalIndex, meaning } : null;
};

/** Groups proposals by radical and meaning (case-insensitive), adds their votes, keeps the best three. */
export const rankProposals = (all: Proposal[], notebookScore: number): RankedRadical[] => {
  const byRadical = new Map<number, Map<string, { meaning: string; score: number }>>();
  for (const p of all) {
    const meanings = byRadical.get(p.radicalIndex) ?? new Map<string, { meaning: string; score: number }>();
    const key = p.meaning.toLowerCase();
    const entry = meanings.get(key) ?? { meaning: p.meaning, score: 0 };
    entry.score += p.score;
    meanings.set(key, entry);
    byRadical.set(p.radicalIndex, meanings);
  }
  return [...byRadical.entries()]
    .sort(([a], [b]) => a - b)
    .map(([radicalIndex, meanings]) => {
      const top = [...meanings.values()].sort((a, b) => b.score - a.score).slice(0, MAX_SHOWN);
      const best = top[0];
      const ranked: RankedRadical = { radicalIndex, top };
      if (best && best.score >= notebookScore) ranked.retained = best.meaning;
      return ranked;
    });
};

export type Try = { guess: string[]; glow: Glow; order: Glow };

const GLOW_WORD: Record<Glow, string> = { 0: 'dark', 1: 'faint', 2: 'bright', 3: 'solved' };

/**
 * The comment a player may post: for each try that missed, how long it was and how the Rosette
 * answered. Never a word of what was tried, and never the length of the right reading: one comment
 * must not hand over the shape of the answer, only a clue to cross with others.
 */
export const shareLine = (
  night: number,
  tries: Try[],
  unit: 'word' | 'sign',
  solved: boolean,
  streak: number
): string =>
  [
    `Night ${night} in Siderane: ${solved ? `solved in ${tries.length}` : 'not solved'}`,
    ...tries.map((t, i) => {
      const length = `${t.guess.length} ${unit}${t.guess.length === 1 ? '' : 's'}`;
      return `Try ${i + 1}: ${t.glow === 3 ? GLOW_WORD[3] : `${length}, rosette ${GLOW_WORD[t.glow]}, lamp ${GLOW_WORD[t.order]}`}`;
    }),
    `${streak} ${streak === 1 ? 'night' : 'nights'} in a row`,
  ].join('\n\n'); // Reddit joins single line breaks into one paragraph
