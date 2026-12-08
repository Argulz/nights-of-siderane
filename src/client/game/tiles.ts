import type { Glow } from '../../shared/engine';

/** A line being written: indices into the bag, in order. The bag never runs out of a word. */
export type TileState = { tiles: string[]; line: number[] };

/** A guess already spent, and how the Rosette and the lamp answered it. */
export type Try = { guess: string[]; glow: Glow; order: Glow };

export const startTiles = (tiles: string[]): TileState => ({ tiles, line: [] });

/** Adds a word at the end of the line. Returns the same state when the line is full. */
export const placeTile = (s: TileState, tileIndex: number, room: number): TileState =>
  s.line.length >= room || s.tiles[tileIndex] === undefined ? s : { ...s, line: [...s.line, tileIndex] };

/** Takes one word out of the line. */
export const removeTile = (s: TileState, at: number): TileState =>
  s.line[at] === undefined ? s : { ...s, line: s.line.filter((_, i) => i !== at) };

/** The line as text, ready to be checked. */
export const answerOf = (s: TileState): string[] => s.line.flatMap((i) => s.tiles[i] ?? []);

/** Rebuilds the board after a reload: the last guess goes back as it was, free to change. */
export const restoreTiles = (tiles: string[], guess: string[]): TileState => ({
  tiles,
  line: guess.flatMap((text) => {
    const at = tiles.indexOf(text);
    return at < 0 ? [] : [at];
  }),
});
