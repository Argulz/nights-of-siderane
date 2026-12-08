import { afterEach, describe, expect, it } from 'vitest';
import { setLang, t, tUse } from './i18n';

describe('t', () => {
  afterEach(() => setLang('en'));

  it('gives the French in French and the English in English', () => {
    setLang('fr');
    expect(t('Save')).toBe('Enregistrer');
    setLang('en');
    expect(t('Save')).toBe('Save');
  });
  it('falls back to English for an unknown text', () => {
    setLang('fr');
    expect(t('No such text')).toBe('No such text');
  });
  it('fills in values, in both languages', () => {
    expect(t('Night {n}', { n: 3 })).toBe('Night 3');
    setLang('fr');
    expect(t('Night {n}', { n: 3 })).toBe('Nuit 3');
  });
  it('translates usesOf labels for display only', () => {
    setLang('fr');
    expect(['word star', 'rule negation', 'known from the start', 'night 4'].map(tUse)).toEqual([
      'mot star',
      'règle negation',
      'connu au départ',
      'nuit 4',
    ]);
  });
});
