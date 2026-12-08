import { useState } from 'react';
import type { Arrangement, Chapter, Word, WordKind } from '../../src/shared/engine';
import { Glyph } from '../../src/client/game/Glyph';
import { DrawPad } from './DrawPad';
import { usesOf } from './file';
import { t, tUse } from './i18n';
import { Ask, Button, Chip, Field, Panel, Pick, Plate, WordGlyph } from './ui';
import type { Update } from './ui';

const FULL = 'translate(0,0) scale(1,1)';
const KIND_LABEL: Record<WordKind, string> = { noun: 'a noun', verb: 'a verb', marker: 'a grammar mark' };
const KIND_SHORT: Record<WordKind, string> = { noun: 'noun', verb: 'verb', marker: 'mark' };
const KINDS: WordKind[] = ['noun', 'verb', 'marker'];
const LAYOUT: Record<Arrangement, string> = { stack: 'one above the other', beside: 'side by side', enclose: 'one inside the other' };
const LAYOUTS: Arrangement[] = ['stack', 'beside', 'enclose'];

/** A fresh word of the given kind, with the fields that kind needs. */
const blank = (id: string, kind: WordKind, radical: string, category: string): Word => {
  const word: Word = { id, kind, en: id, radicals: [radical] };
  if (kind !== 'marker') word.enAlt = id;
  if (kind === 'noun') word.category = category;
  if (kind === 'verb') word.subjects = [category];
  return word;
};

const SignPicker = ({
  chapter,
  value,
  onPick,
  allowNone,
}: {
  chapter: Chapter;
  value: string | undefined;
  onPick: (id: string | undefined) => void;
  allowNone?: boolean;
}) => (
  <div className="flex flex-wrap gap-1.5">
    {allowNone && (
      <Pick on={value === undefined} onClick={() => onPick(undefined)}>
        {t('none')}
      </Pick>
    )}
    {chapter.radicals.map((r) => (
      <Pick key={r.id} on={value === r.id} onClick={() => onPick(r.id)} title={r.meaning}>
        <Glyph strokes={[{ path: r.path, transform: FULL }]} size={24} />
      </Pick>
    ))}
  </div>
);

const WordEditor = ({ word, chapter, update }: { word: Word; chapter: Chapter; update: Update }) => {
  const set = (change: (w: Word) => Word) =>
    update((c) => ({ ...c, words: c.words.map((w) => (w.id === word.id ? change(w) : w)) }));
  const [newCategory, setNewCategory] = useState('');
  const categories = [
    ...new Set(chapter.words.flatMap((w) => [...(w.category === undefined ? [] : [w.category]), ...(w.subjects ?? []), ...(w.objects ?? [])])),
  ].sort();

  const setSign = (position: number, id: string | undefined) =>
    set((w) => {
      const radicals = [...w.radicals];
      if (id === undefined) radicals.splice(position, 1);
      else radicals[position] = id;
      const next: Word = { ...w, radicals };
      if (radicals.length === 2) next.arrangement = w.arrangement ?? 'stack';
      else delete next.arrangement;
      return next;
    });

  const toggleIn = (field: 'subjects' | 'objects', category: string) =>
    set((w) => {
      const had = w[field] ?? [];
      const list = had.includes(category) ? had.filter((x) => x !== category) : [...had, category];
      const next: Word = { ...w };
      if (field === 'objects' && list.length === 0) delete next.objects;
      else next[field] = list;
      return next;
    });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <Plate lit>
          <WordGlyph word={word} chapter={chapter} size={88} />
        </Plate>
        <div>
          <p className="text-xl">{word.kind === 'verb' ? (word.enAlt ?? word.en) : word.en}</p>
          <Chip tone="brass">{t(KIND_SHORT[word.kind])}</Chip>
        </div>
      </div>

      <Ask
        title={t('Which radicals is it written with?')}
        hint={t('One or two radicals. Two words that share a radical are cousins: players decipher them by comparing them.')}
      >
        <p className="text-sm text-bone/65">{t('First radical')}</p>
        <SignPicker chapter={chapter} value={word.radicals[0]} onPick={(id) => id !== undefined && setSign(0, id)} />
        <p className="text-sm text-bone/65">{t('Second radical')}</p>
        <SignPicker chapter={chapter} value={word.radicals[1]} onPick={(id) => setSign(1, id)} allowNone />
      </Ask>

      {word.radicals.length === 2 && (
        <Ask title={t('How are the two radicals arranged?')}>
          <div className="flex flex-wrap gap-2">
            {LAYOUTS.map((a) => (
              <Pick key={a} on={word.arrangement === a} onClick={() => set((w) => ({ ...w, arrangement: a }))}>
                <WordGlyph word={{ ...word, arrangement: a }} chapter={chapter} size={34} />
                {t(LAYOUT[a])}
              </Pick>
            ))}
          </div>
        </Ask>
      )}

      <Ask title={t('How is it said in English?')} hint={t('This is what the player will tap to answer.')}>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t(word.kind === 'verb' ? 'With “he” (watches)' : 'The word')}>
            <input value={word.en} onChange={(e) => set((w) => ({ ...w, en: e.target.value }))} />
          </Field>
          {word.kind !== 'marker' && (
            <Field label={t(word.kind === 'verb' ? 'Base form (watch)' : 'Plural')}>
              <input value={word.enAlt ?? ''} onChange={(e) => set((w) => ({ ...w, enAlt: e.target.value }))} />
            </Field>
          )}
        </div>
      </Ask>

      {word.kind === 'noun' && (
        <Ask title={t('Which family does it belong to?')} hint={t('Families are for verbs: “watch” accepts a person as its subject, not a tower.')}>
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <Pick key={cat} on={word.category === cat} onClick={() => set((w) => ({ ...w, category: cat }))}>
                {cat}
              </Pick>
            ))}
            <input
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder={t('new family')}
              aria-label={t('New family')}
              className="w-36 text-sm"
            />
            <Button
              quiet
              disabled={newCategory.trim() === ''}
              onClick={() => {
                set((w) => ({ ...w, category: newCategory.trim() }));
                setNewCategory('');
              }}
            >
              {t('Create')}
            </Button>
          </div>
        </Ask>
      )}

      {word.kind === 'verb' && (
        <>
          <Ask title={t('Who can do this action?')}>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <Pick key={cat} on={(word.subjects ?? []).includes(cat)} onClick={() => toggleIn('subjects', cat)}>
                  {cat}
                </Pick>
              ))}
            </div>
          </Ask>
          <Ask title={t('What can it act on?')} hint={t('Tick nothing if the verb stands on its own, like “fall”.')}>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <Pick key={cat} on={(word.objects ?? []).includes(cat)} onClick={() => toggleIn('objects', cat)}>
                  {cat}
                </Pick>
              ))}
            </div>
          </Ask>
        </>
      )}
    </div>
  );
};

export const Language = ({ chapter, update }: { chapter: Chapter; update: Update }) => {
  const [signId, setSignId] = useState(chapter.radicals[0]?.id);
  const [wordId, setWordId] = useState(chapter.words[0]?.id);
  const [filter, setFilter] = useState<WordKind | 'all'>('all');
  const [newSign, setNewSign] = useState('');
  const [newWord, setNewWord] = useState('');
  const [kind, setKind] = useState<WordKind>('noun');
  const [message, setMessage] = useState<string>();

  const sign = chapter.radicals.find((r) => r.id === signId);
  const word = chapter.words.find((w) => w.id === wordId);
  const family = sign ? chapter.words.filter((w) => w.radicals.includes(sign.id)) : [];

  const setSign = (field: 'meaning' | 'path', value: string) =>
    update((c) => ({ ...c, radicals: c.radicals.map((r) => (r.id === signId ? { ...r, [field]: value } : r)) }));

  const remove = (id: string, what: 'sign' | 'word') => {
    const uses = usesOf(chapter, id);
    if (uses.length > 0) {
      setMessage(t('Cannot delete “{id}”: it is still used in {uses}.', { id, uses: uses.map(tUse).join(', ') }));
      return;
    }
    setMessage(undefined);
    if (what === 'sign') update((c) => ({ ...c, radicals: c.radicals.filter((r) => r.id !== id) }));
    else update((c) => ({ ...c, words: c.words.filter((w) => w.id !== id) }));
  };

  const addSign = () => {
    const id = newSign.trim();
    if (id === '' || chapter.radicals.some((r) => r.id === id)) return setMessage(t('Give the radical a name that does not exist yet.'));
    update((c) => ({ ...c, radicals: [...c.radicals, { id, meaning: id, path: 'M24 40 L56 40' }] }));
    setSignId(id);
    setNewSign('');
    setMessage(undefined);
  };

  const addWord = () => {
    const id = newWord.trim();
    const radical = chapter.radicals[0]?.id;
    const category = chapter.words.find((w) => w.category !== undefined)?.category ?? 'thing';
    if (id === '' || chapter.words.some((w) => w.id === id) || radical === undefined) {
      return setMessage(t('Give the word a name that does not exist yet (and draw a radical first).'));
    }
    update((c) => ({ ...c, words: [...c.words, blank(id, kind, radical, category)] }));
    setWordId(id);
    setNewWord('');
    setMessage(undefined);
  };

  const shown = chapter.words.filter((w) => filter === 'all' || w.kind === filter);

  return (
    <>
      {message && <p className="card border-ember/40 px-4 py-2 text-sm text-ember">{message}</p>}

      <Panel
        title={t('The radicals')}
        hint={t('The building blocks of the writing. Keep them abstract: a radical that looks like what it means can be guessed without playing.')}
        aside={<Chip tone="brass">{t('{n} radicals', { n: chapter.radicals.length })}</Chip>}
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {chapter.radicals.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSignId(r.id)}
                  aria-pressed={r.id === signId}
                  title={r.meaning}
                  className={`card flex flex-col items-center gap-1 p-2 text-xs ${r.id === signId ? 'border-brass text-bone shadow-[0_0_12px_rgb(243_217_138/0.4)]' : 'text-bone/60'}`}
                >
                  <Glyph strokes={[{ path: r.path, transform: FULL }]} size={48} />
                  {r.meaning}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-end gap-2 border-t border-bone/10 pt-4">
              <Field label={t('New radical: its name')}>
                <input value={newSign} onChange={(e) => setNewSign(e.target.value)} placeholder="spiral" />
              </Field>
              <Button onClick={addSign}>{t('Create the radical')}</Button>
            </div>
          </div>

          {sign && (
            <div className="flex flex-col gap-4">
              <Ask title={t('Its drawing')}>
                <DrawPad key={sign.id} path={sign.path} onChange={(path) => setSign('path', path)} />
              </Ask>
              <Field label={t('What it means (for you only, never shown to the player)')}>
                <input value={sign.meaning} onChange={(e) => setSign('meaning', e.target.value)} />
              </Field>
              <div>
                <p className="text-sm text-bone/65">{t('Words that contain it')}</p>
                <div className="mt-1 flex min-h-9 flex-wrap items-center gap-1.5">
                  {family.length === 0 && <span className="text-xs text-bone/45">{t('None yet.')}</span>}
                  {family.map((w) => (
                    <button key={w.id} type="button" onClick={() => setWordId(w.id)} title={w.en} className="rounded-md bg-night/70 p-0.5 text-bone/85 hover:text-brass">
                      <WordGlyph word={w} chapter={chapter} size={30} />
                    </button>
                  ))}
                </div>
              </div>
              <details>
                <summary className="cursor-pointer text-xs text-bone/50 hover:text-brass">{t('For curves: edit the path by hand')}</summary>
                <textarea rows={2} value={sign.path} aria-label={t('SVG path of the radical')} onChange={(e) => setSign('path', e.target.value)} className="mt-1.5 w-full font-mono text-xs" />
              </details>
              <div>
                <Button danger onClick={() => remove(sign.id, 'sign')}>
                  {t('Delete this radical')}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Panel>

      <Panel
        title={t('The words')}
        hint={t('A word is written with one or two radicals. Click a word to edit it.')}
        aside={
          <div className="flex flex-wrap gap-1.5">
            <Pick on={filter === 'all'} onClick={() => setFilter('all')}>
              {t('all · {n}', { n: chapter.words.length })}
            </Pick>
            {KINDS.map((k) => (
              <Pick key={k} on={filter === k} onClick={() => setFilter(k)}>
                {t(KIND_SHORT[k])}s · {chapter.words.filter((w) => w.kind === k).length}
              </Pick>
            ))}
          </div>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[1fr_24rem]">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {shown.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWordId(w.id)}
                  aria-pressed={w.id === wordId}
                  className={`card flex w-20 flex-col items-center gap-1 p-2 text-xs ${w.id === wordId ? 'border-brass text-bone shadow-[0_0_12px_rgb(243_217_138/0.4)]' : 'text-bone/60'}`}
                >
                  <WordGlyph word={w} chapter={chapter} size={44} />
                  <span className="w-full truncate text-center">{w.kind === 'verb' ? (w.enAlt ?? w.en) : w.en}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-2 border-t border-bone/10 pt-4">
              <p className="text-sm text-bone/65">{t('New word: it is…')}</p>
              <div className="flex flex-wrap gap-1.5">
                {KINDS.map((k) => (
                  <Pick key={k} on={kind === k} onClick={() => setKind(k)}>
                    {t(KIND_LABEL[k])}
                  </Pick>
                ))}
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <Field label={t('Its English name')}>
                  <input value={newWord} onChange={(e) => setNewWord(e.target.value)} placeholder="bridge" />
                </Field>
                <Button onClick={addWord}>{t('Create the word')}</Button>
              </div>
            </div>
          </div>

          {word && (
            <div className="flex flex-col gap-4">
              <WordEditor key={word.id} word={word} chapter={chapter} update={update} />
              <div>
                <Button danger onClick={() => remove(word.id, 'word')}>
                  {t('Delete this word')}
                </Button>
              </div>
            </div>
          )}
        </div>
      </Panel>
    </>
  );
};
