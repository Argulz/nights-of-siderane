import { describe, expect, it } from 'vitest';
import { answerOf, placeTile, removeTile, restoreTiles, startTiles } from './tiles';

const bag = ['fall', 'the moon', 'the moons'];

describe('tiles', () => {
  it('writes a line word after word, and lets a word come twice', () => {
    const s = placeTile(placeTile(placeTile(startTiles(bag), 1, 7), 0, 7), 1, 7);
    expect(answerOf(s)).toEqual(['the moon', 'fall', 'the moon']);
  });

  it('stops when the line is full, and ignores a word that does not exist', () => {
    const one = placeTile(startTiles(bag), 0, 1);
    expect(placeTile(one, 1, 1)).toBe(one);
    expect(placeTile(one, 9, 7)).toBe(one);
  });

  it('takes one word out and closes the gap', () => {
    const s = removeTile(placeTile(placeTile(startTiles(bag), 1, 7), 0, 7), 0);
    expect(answerOf(s)).toEqual(['fall']);
    expect(removeTile(s, 5)).toBe(s);
  });

  it('puts a previous guess back on the board, free to change', () => {
    const s = restoreTiles(bag, ['the moons', 'fall']);
    expect(answerOf(s)).toEqual(['the moons', 'fall']);
    expect(answerOf(removeTile(s, 0))).toEqual(['fall']);
  });
});
