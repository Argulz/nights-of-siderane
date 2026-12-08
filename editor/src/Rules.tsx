import { useState } from 'react';
import { ORDERS, toEnglish, toGlyphs } from '../../src/shared/engine';
import type { Chapter, Idea, Mark, Order, Rule, RuleId } from '../../src/shared/engine';
import { GlyphLine } from '../../src/client/game/Glyph';
import { DrawPad } from './DrawPad';
import { usesOf } from './file';
import { t, tUse } from './i18n';
import { Ask, Field, Panel, Pick, RULE_NAME, WordGlyph, glyphsOf } from './ui';
import type { Update } from './ui';

const ORDER_LABEL: Record<Order, string> = {
  svo: 'who · does · what',
  sov: 'who · what · does',
  osv: 'what · who · does',
  ovs: 'what · does · who',
  vso: 'does · who · what',
  vos: 'does · what · who',
};

// 'past' exists in the file format but the engine does not render it yet, so it is not offered here.
const MARKS: { id: Mark; title: string; hint: string; marker: 'needed' | 'optional' }[] = [
  { id: 'pluralSubject', title: 'Say “several” for the one who acts', hint: 'the men, the stars: a sign placed next to the noun', marker: 'optional' },
  { id: 'pluralObject', title: 'Say “several” for what is acted on', hint: 'the man watches the towers', marker: 'optional' },
  { id: 'negation', title: 'Say “not”', hint: 'a sign placed next to the verb', marker: 'needed' },
  { id: 'that', title: 'Say “that”', hint: 'the city that borders the sky: a sign placed next to the one who acts', marker: 'needed' },
];

const BESIDE: Record<Mark, string> = {
  pluralSubject: 'the noun',
  pluralObject: 'the noun',
  negation: 'the verb',
  that: 'the one who acts',
};

/** A sentence every rule can be shown on: someone doing something to something. */
const sampleOf = (c: Chapter): Idea | undefined => {
  const nouns = c.words.filter((w) => w.kind === 'noun');
  for (const verb of c.words.filter((w) => w.kind === 'verb' && w.objects !== undefined)) {
    const subject = nouns.find((n) => (verb.subjects ?? []).includes(n.category ?? ''));
    const object = nouns.find((n) => n.id !== subject?.id && (verb.objects ?? []).includes(n.category ?? ''));
    if (subject && object) return { subject: subject.id, verb: verb.id, object: object.id, marks: [] };
  }
  return undefined;
};

const Line = ({ chapter, idea, caption }: { chapter: Chapter; idea: Idea; caption: string }) => {
  try {
    return (
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="text-xs text-bone/50">{caption}</p>
        <p className="page flex flex-wrap items-center justify-between gap-3 rounded-lg px-3 py-2">
          <GlyphLine ids={toGlyphs(idea, chapter)} glyphs={glyphsOf(chapter)} size={30} />
          <span className="text-sm text-bone/80">{toEnglish(idea, chapter).join(' ')}</span>
        </p>
      </div>
    );
  } catch {
    return null;
  }
};

export const Rules = ({ chapter, update }: { chapter: Chapter; update: Update }) => {
  const [message, setMessage] = useState<string>();
  const markers = chapter.words.filter((w) => w.kind === 'marker');
  const sample = sampleOf(chapter);
  const order = chapter.rules.find((r) => r.id === 'order');
  const setRule = (id: RuleId, change: (r: Rule) => Rule) =>
    update((c) => ({ ...c, rules: c.rules.map((r) => (r.id === id ? change(r) : r)) }));

  const toggleRule = (id: Mark, needsMarker: boolean, on: boolean) => {
    setMessage(undefined);
    if (!on) {
      const uses = usesOf(chapter, id).filter((u) => !u.startsWith('rule') && !u.startsWith('word'));
      if (uses.length > 0) {
        return setMessage(t('Cannot remove {rule}: it is still used in {uses}.', { rule: t(RULE_NAME[id]), uses: uses.map(tUse).join(', ') }));
      }
      return update((c) => ({ ...c, rules: c.rules.filter((r) => r.id !== id) }));
    }
    const marker = markers[0]?.id;
    if (needsMarker && marker === undefined) return setMessage(t('First create a “grammar mark” in The language.'));
    update((c) => ({ ...c, rules: [...c.rules, needsMarker && marker !== undefined ? { id, marker } : { id }] }));
  };

  /** A new mark: a sign of its own and the marker word that carries it, ready to be drawn. */
  const newMark = (id: Mark) => {
    let n = 1;
    while (chapter.words.some((w) => w.id === `mark${n}`) || chapter.radicals.some((x) => x.id === `mark${n}`)) n++;
    const name = `mark${n}`;
    update((c) => ({
      ...c,
      radicals: [...c.radicals, { id: name, meaning: 'mark', path: 'M24 40 L56 40' }],
      words: [...c.words, { id: name, kind: 'marker', en: name, radicals: [name] }],
      rules: c.rules.map((x) => (x.id === id ? { id, marker: name } : x)),
    }));
  };

  const percent = (value: number, set: (c: Chapter, n: number) => Chapter) => (
    <input
      type="number"
      min={0}
      max={100}
      value={Math.round(value * 100)}
      onChange={(e) => {
        const n = Number(e.target.value);
        if (Number.isFinite(n)) update((c) => set(c, Math.min(100, Math.max(0, n)) / 100));
      }}
      className="mx-1 w-20 text-center"
    />
  );
  const count = (value: number, set: (c: Chapter, n: number) => Chapter) => (
    <input
      type="number"
      min={0}
      value={value}
      onChange={(e) => {
        const n = Number(e.target.value);
        if (Number.isFinite(n)) update((c) => set(c, Math.max(0, Math.round(n))));
      }}
      className="mx-1 w-20 text-center"
    />
  );

  return (
    <>
      <Panel
        title={t('How the language is written')}
        hint={t('The further it strays from English, the harder a sentence is to guess without deciphering it.')}
      >
        {message && <p className="text-sm text-ember">{message}</p>}

        <Ask title={t('In what order is a sentence written?')} hint={t('“Who” acts, “does” the action, to “what”.')}>
          <div className="flex flex-wrap gap-1.5">
            {ORDERS.map((o) => (
              <Pick key={o} on={(order?.pattern ?? 'svo') === o} onClick={() => setRule('order', () => ({ id: 'order', pattern: o }))}>
                {t(ORDER_LABEL[o])}
                {o === 'svo' && <span className="text-bone/45">{t('(like English)')}</span>}
              </Pick>
            ))}
          </div>
          {sample && <Line chapter={chapter} idea={sample} caption={t('Example')} />}
        </Ask>

        {MARKS.map(({ id, title, hint, marker }) => {
          const rule = chapter.rules.find((r) => r.id === id);
          const used = markers.find((m) => m.id === rule?.marker);
          const sign = chapter.radicals.find((x) => x.id === used?.radicals[0]);
          const shared = chapter.rules.filter((x) => x.id !== id && x.marker !== undefined && x.marker === used?.id);
          return (
            <div key={id} className="card flex flex-col gap-3 p-4">
              <label className="flex items-start gap-3">
                <input type="checkbox" className="mt-1" checked={rule !== undefined} onChange={(e) => toggleRule(id, marker === 'needed', e.target.checked)} />
                <span>
                  <span className="text-base text-bone">{t(title)}</span>
                  <span className="block text-sm text-bone/55">{t(hint)}</span>
                </span>
              </label>
              {rule && (
                <>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm text-bone/65">{t(marker === 'optional' ? 'How?' : 'With which sign?')}</span>
                    {marker === 'optional' && (
                      <Pick on={rule.marker === undefined} onClick={() => setRule(id, () => ({ id }))}>
                        {t('the sign written twice')}
                      </Pick>
                    )}
                    {markers.map((m) => (
                      <Pick key={m.id} on={rule.marker === m.id} onClick={() => setRule(id, (x) => ({ ...x, marker: m.id }))}>
                        <WordGlyph word={m} chapter={chapter} size={22} />
                        {marker === 'optional' ? t('this sign, next to the noun') : m.en}
                      </Pick>
                    ))}
                    <Pick on={false} onClick={() => newMark(id)}>
                      {t('+ a new sign')}
                    </Pick>
                  </div>
                  {used && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm text-bone/65">{t('Where does it go?')}</span>
                      <Pick on={rule.side === 'before'} onClick={() => setRule(id, (x) => ({ ...x, side: 'before' }))}>
                        {t(`left of ${BESIDE[id]}`)}
                      </Pick>
                      <Pick on={rule.side !== 'before'} onClick={() => setRule(id, (x) => ({ ...x, side: 'after' }))}>
                        {t(`right of ${BESIDE[id]}`)}
                      </Pick>
                    </div>
                  )}
                  {sample && (
                    <div className="flex flex-wrap gap-3">
                      <Line chapter={chapter} idea={sample} caption={t('Without')} />
                      <Line chapter={chapter} idea={{ ...sample, marks: [id] }} caption={t('With')} />
                    </div>
                  )}
                  {used && sign && (
                    <div className="grid gap-4 border-t border-bone/10 pt-3 sm:grid-cols-[14rem_1fr]">
                      <DrawPad
                        key={sign.id}
                        path={sign.path}
                        onChange={(path) =>
                          update((c) => ({ ...c, radicals: c.radicals.map((x) => (x.id === sign.id ? { ...x, path } : x)) }))
                        }
                      />
                      <div className="flex flex-col gap-3">
                        <p className="text-sm text-bone/65">
                          {t('Redraw this sign here.')}
                          {shared.length > 0 &&
                            ` ${t('It is also used to say {rules}: the drawing will change everywhere.', { rules: shared.map((x) => t(RULE_NAME[x.id])).join(` ${t('and')} `) })}`}
                        </p>
                        {marker === 'needed' && (
                          <Field label={t('The English word the player will tap to translate it')}>
                            <input
                              value={used.en}
                              onChange={(e) =>
                                update((c) => ({ ...c, words: c.words.map((w) => (w.id === used.id ? { ...w, en: e.target.value } : w)) }))
                              }
                            />
                          </Field>
                        )}
                        {marker === 'optional' && (
                          <p className="text-sm text-bone/55">
                            {t('It is a full sign, the same size as the others: nothing gives it away as a grammar mark.')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </Panel>

      <Panel
        title={t('When does the traveler move on?')}
        hint={t(
          'The traveler only moves on to the next night if enough players read the sentence or come close to it (Rosette bright and lamp lit on the same try). Otherwise the same night starts again the next day, with another sentence.'
        )}
      >
        <div className="flex flex-col gap-2 text-sm leading-loose">
          <p>
            {t('A walk night is won if')}
            {percent(chapter.thresholds.walk, (c, n) => ({ ...c, thresholds: { ...c.thresholds, walk: n } }))}
            {t('% of players read it.')}
          </p>
          <p>
            {t('An encounter, if')}
            {percent(chapter.thresholds.encounter, (c, n) => ({ ...c, thresholds: { ...c.thresholds, encounter: n } }))}
            {t('% read it.')}
          </p>
          <p>
            {t('A trial, if')}
            {percent(chapter.thresholds.trial, (c, n) => ({ ...c, thresholds: { ...c.thresholds, trial: n } }))}
            {t('% write it.')}
          </p>
          <p>
            {t('While there are fewer than')}
            {count(chapter.smallCommunity.maxPlayers, (c, n) => ({ ...c, smallCommunity: { ...c.smallCommunity, maxPlayers: n } }))}
            {t('players,')}
            {count(chapter.smallCommunity.minSolvers, (c, n) => ({ ...c, smallCommunity: { ...c.smallCommunity, minSolvers: n } }))}
            {t('successes are enough.')}
          </p>
          <p>
            {t('In the shared notebook, a sign’s meaning is accepted at')}
            {count(chapter.notebookScore, (c, n) => ({ ...c, notebookScore: n }))}
            {t('votes.')}
          </p>
        </div>
      </Panel>
    </>
  );
};
