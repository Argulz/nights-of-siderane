import type { ReactNode } from 'react';
import { availableAt, toEnglish, toGlyphs } from '../../src/shared/engine';
import type { Chapter, Idea, Mark, Word } from '../../src/shared/engine';
import { GlyphLine } from '../../src/client/game/Glyph';
import { t } from './i18n';
import { Pick, WordLabel, glyphsOf } from './ui';

/** The sentence of an encounter or a trial, built by tapping: who, does what, to what. */
export const Sentence = ({
  chapter,
  stepId,
  idea,
  onChange,
}: {
  chapter: Chapter;
  stepId: number;
  idea: Idea;
  onChange: (idea: Idea) => void;
}) => {
  const known = availableAt(chapter, stepId);
  const nouns = chapter.words.filter((w) => w.kind === 'noun' && known.has(w.id));
  const verbs = chapter.words.filter((w) => w.kind === 'verb' && known.has(w.id));
  const verb = chapter.words.find((w) => w.id === idea.verb);
  const fits = (noun: Word, accepted: string[] | undefined) => (accepted ?? []).includes(noun.category ?? '');
  const has = (m: Mark) => idea.marks.includes(m);
  const toggle = (m: Mark) => onChange({ ...idea, marks: has(m) ? idea.marks.filter((x) => x !== m) : [...idea.marks, m] });

  const setObject = (id: string | undefined) => {
    const next: Idea = { subject: idea.subject, verb: idea.verb, marks: idea.marks };
    if (id !== undefined) next.object = id;
    else next.marks = idea.marks.filter((m) => m !== 'pluralObject');
    onChange(next);
  };

  const setVerb = (w: Word) => {
    // a verb with no object cannot keep the old one
    const next: Idea = { subject: idea.subject, verb: w.id, marks: idea.marks };
    if (w.objects !== undefined && idea.object !== undefined) next.object = idea.object;
    else next.marks = idea.marks.filter((m) => m !== 'pluralObject');
    onChange(next);
  };

  let preview: { glyphs: string[]; english: string } | undefined;
  try {
    preview = { glyphs: toGlyphs(idea, chapter), english: toEnglish(idea, chapter).join(' ') };
  } catch {
    preview = undefined;
  }

  const row = (label: string, children: ReactNode) => (
    <div className="flex flex-col gap-1.5">
      <p className="text-sm text-bone/65">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
  const odd = t('This verb does not accept it: the check will flag it.');

  return (
    <div className="flex flex-col gap-3">
      {row(
        t('Who acts?'),
        <>
          {nouns.map((n) => (
            <Pick key={n.id} on={idea.subject === n.id} onClick={() => onChange({ ...idea, subject: n.id })} {...(fits(n, verb?.subjects) ? {} : { title: odd })}>
              <span className={fits(n, verb?.subjects) ? '' : 'opacity-45'}>
                <span className="inline-flex items-center gap-1.5">
                  <WordLabel word={n} chapter={chapter} />
                </span>
              </span>
            </Pick>
          ))}
          {known.has('pluralSubject') && (
            <Pick on={has('pluralSubject')} onClick={() => toggle('pluralSubject')}>
              {t('several')}
            </Pick>
          )}
        </>
      )}
      {row(
        t('What does it do?'),
        <>
          {verbs.map((v) => (
            <Pick key={v.id} on={idea.verb === v.id} onClick={() => setVerb(v)}>
              <WordLabel word={v} chapter={chapter} />
            </Pick>
          ))}
          {known.has('negation') && (
            <Pick on={has('negation')} onClick={() => toggle('negation')}>
              {t('not')}
            </Pick>
          )}
          {known.has('that') && (
            <Pick on={has('that')} onClick={() => toggle('that')}>
              {t('“that”')}
            </Pick>
          )}
        </>
      )}
      {row(
        t(verb?.objects === undefined ? 'To what? (this verb takes no object)' : 'To what?'),
        <>
          <Pick on={idea.object === undefined} onClick={() => setObject(undefined)}>
            {t('nothing')}
          </Pick>
          {verb?.objects !== undefined &&
            nouns
              .filter((n) => n.id !== idea.subject)
              .map((n) => (
                <Pick key={n.id} on={idea.object === n.id} onClick={() => setObject(n.id)} {...(fits(n, verb.objects) ? {} : { title: odd })}>
                  <span className={`inline-flex items-center gap-1.5 ${fits(n, verb.objects) ? '' : 'opacity-45'}`}>
                    <WordLabel word={n} chapter={chapter} />
                  </span>
                </Pick>
              ))}
          {known.has('pluralObject') && idea.object !== undefined && (
            <Pick on={has('pluralObject')} onClick={() => toggle('pluralObject')}>
              {t('several')}
            </Pick>
          )}
        </>
      )}
      {preview && (
        <p className="plaque glow flex flex-wrap items-center justify-between gap-4 rounded-xl px-4 py-3 text-bone">
          <GlyphLine ids={preview.glyphs} glyphs={glyphsOf(chapter)} size={36} />
          <span className="text-base">{preview.english}</span>
        </p>
      )}
      <p className="text-xs text-bone/50">{t('Only the words already learned by this night are offered.')}</p>
    </div>
  );
};
