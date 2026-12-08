import { describe, expect, it } from 'vitest';
import { availableAt, parseChapter, stepAt } from './chapter';
import { miniChapter } from './fixture';

type Raw = Record<string, unknown>;
const list = (raw: Raw, key: string): Raw[] => {
  const v = raw[key];
  if (!Array.isArray(v)) throw new Error(`fixture: ${key}`);
  return v;
};
const broken = (edit: (raw: Raw) => void): Raw => {
  const raw = miniChapter();
  edit(raw);
  return raw;
};

describe('parseChapter', () => {
  it('accepts a valid chapter', () => {
    const c = parseChapter(miniChapter());
    expect(c.id).toBe('mini');
    expect(c.words).toHaveLength(9);
    expect(c.steps[2]?.idea?.marks).toEqual(['pluralSubject']);
  });

  it('keeps the story line of a walk', () => {
    const raw = broken((r) => (list(r, 'steps')[0]!.situation = 'A milestone by the road.'));
    expect(parseChapter(raw).steps[0]?.situation).toBe('A milestone by the road.');
    expect(parseChapter(miniChapter()).steps[0]?.situation).toBeUndefined();
  });

  it('keeps the picture chosen for a night and rejects an unknown one', () => {
    const raw = broken((r) => (list(r, 'steps')[0]!.scene = 'arch'));
    expect(parseChapter(raw).steps[0]?.scene).toBe('arch');
    expect(() => parseChapter(broken((r) => (list(r, 'steps')[0]!.scene = 'beach')))).toThrow(/scene/);
  });

  it('rejects a non-object', () => {
    expect(() => parseChapter('nope')).toThrow();
  });

  it('names an unknown radical used by a word', () => {
    const raw = broken((r) => (list(r, 'words')[0]!.radicals = ['zz']));
    expect(() => parseChapter(raw)).toThrow(/zz/);
  });

  it('requires an arrangement for a two-radical word', () => {
    const raw = broken((r) => delete list(r, 'words')[2]!.arrangement);
    expect(() => parseChapter(raw)).toThrow(/city/);
  });

  it('names an unknown novelty', () => {
    const raw = broken((r) => (list(r, 'steps')[0]!.novelty = { kind: 'word', id: 'ghost' }));
    expect(() => parseChapter(raw)).toThrow(/ghost/);
  });

  it('names an unknown word inside an idea', () => {
    const raw = broken(
      (r) => (list(r, 'steps')[2]!.idea = { subject: 'phantom', verb: 'rise', marks: [] })
    );
    expect(() => parseChapter(raw)).toThrow(/phantom/);
  });

  it('rejects step ids that are not 1..n', () => {
    const raw = broken((r) => (list(r, 'steps')[1]!.id = 5));
    expect(() => parseChapter(raw)).toThrow(/step/i);
  });

  it('requires a situation for an encounter, but not a written sentence', () => {
    const noIdea = broken((r) => delete list(r, 'steps')[2]!.idea);
    expect(() => parseChapter(noIdea)).not.toThrow();
    const noSituation = broken((r) => delete list(r, 'steps')[3]!.situation);
    expect(() => parseChapter(noSituation)).toThrow(/step 4/i);
  });

  it('names an unknown id in initial', () => {
    const raw = broken((r) => (r.initial = ['order', 'nothing']));
    expect(() => parseChapter(raw)).toThrow(/nothing/);
  });
});

describe('a night with its own picture', () => {
  const withArt = (art: unknown) =>
    broken((raw) => {
      const first = list(raw, 'steps')[0];
      if (first) first.art = art;
    });
  it('keeps SVG code, trimmed', () => {
    const c = parseChapter(withArt('  <svg viewBox="0 0 360 120"><circle r="4"><animate attributeName="r" values="4;6;4" dur="2s" repeatCount="indefinite" /></circle></svg>  '));
    expect(c.steps[0]?.art).toMatch(/^<svg.*<\/svg>$/);
  });
  it('refuses what is not SVG, what is too heavy, and scripts', () => {
    expect(() => parseChapter(withArt('<p>hello</p>'))).toThrow(/must be SVG/);
    expect(() => parseChapter(withArt(`<svg>${'x'.repeat(20_001)}</svg>`))).toThrow(/too heavy/);
    expect(() => parseChapter(withArt('<svg><script>alert(1)</script></svg>'))).toThrow(/scripts/);
    expect(() => parseChapter(withArt('<svg onload="alert(1)"></svg>'))).toThrow(/scripts/);
    expect(() => parseChapter(withArt('<svg><a href="javascript:alert(1)">x</a></svg>'))).toThrow(/scripts/);
  });
});

describe('availableAt', () => {
  it('holds initial items plus novelties up to the step', () => {
    const c = parseChapter(miniChapter());
    const known = availableAt(c, 1);
    expect([...known].sort()).toEqual(['fall', 'moon', 'order', 'rise', 'star']);
    expect(availableAt(c, 2).has('pluralSubject')).toBe(true);
    expect(availableAt(c, 1).has('pluralSubject')).toBe(false);
  });
});

describe('stepAt', () => {
  it('returns the authored step', () => {
    expect(stepAt(parseChapter(miniChapter()), 3).type).toBe('encounter');
  });
  it('returns a free walk beyond the end', () => {
    expect(stepAt(parseChapter(miniChapter()), 99)).toEqual({ id: 99, type: 'walk' });
  });
});
