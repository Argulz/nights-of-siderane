import { describe, expect, it } from 'vitest';
import { layoutMap, nextMarked } from './map';

const steps = [
  { id: 1, type: 'walk' as const },
  { id: 2, type: 'walk' as const },
  { id: 3, type: 'encounter' as const },
  { id: 4, type: 'walk' as const },
  { id: 5, type: 'trial' as const },
];

describe('layoutMap', () => {
  it('places every step inside the box', () => {
    const nodes = layoutMap(steps, 2, 300, 120);
    expect(nodes).toHaveLength(5);
    for (const n of nodes) {
      expect(n.x).toBeGreaterThanOrEqual(0);
      expect(n.x).toBeLessThanOrEqual(300);
      expect(n.y).toBeGreaterThanOrEqual(0);
      expect(n.y).toBeLessThanOrEqual(120);
    }
  });

  it('marks steps done, current and ahead', () => {
    expect(layoutMap(steps, 3, 300, 120).map((n) => n.state)).toEqual([
      'done',
      'done',
      'current',
      'ahead',
      'ahead',
    ]);
  });

  it('marks everything done once the traveler is past the chapter', () => {
    expect(layoutMap(steps, 9, 300, 120).every((n) => n.state === 'done')).toBe(true);
  });

  it('draws the same sky every time and moves left to right', () => {
    const a = layoutMap(steps, 2, 300, 120);
    expect(layoutMap(steps, 2, 300, 120)).toEqual(a);
    expect(a.map((n) => n.x)).toEqual([...a.map((n) => n.x)].sort((x, y) => x - y));
  });
});

describe('nextMarked', () => {
  it('tells how far the next encounter or trial is', () => {
    expect(nextMarked(steps, 1)).toEqual({ type: 'encounter', nights: 2 });
    expect(nextMarked(steps, 3)).toEqual({ type: 'encounter', nights: 0 });
    expect(nextMarked(steps, 4)).toEqual({ type: 'trial', nights: 1 });
  });
  it('is undefined when none is left', () => {
    expect(nextMarked(steps, 6)).toBeUndefined();
  });
});
