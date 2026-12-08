import { ART_LIMIT, SCENES, availableAt, buildPuzzle } from '../../src/shared/engine';
import type { Chapter, Idea, Novelty, Scene, Step, StepType } from '../../src/shared/engine';
import { Vignette } from '../../src/client/art/Scenes';
import { GlyphLine } from '../../src/client/game/Glyph';
import { renumberSteps } from './file';
import { t } from './i18n';
import { Sentence } from './Sentence';
import { Ask, Button, Panel, Pick, RULE_NAME, WordGlyph, WordLabel, glyphsOf } from './ui';
import type { Update } from './ui';

const KIND: Record<StepType, { label: string; hint: string }> = {
  walk: { label: 'A walk', hint: 'The traveler finds an inscription: the player reads it.' },
  encounter: { label: 'An encounter', hint: 'A character speaks to the traveler: the player reads what they say.' },
  trial: { label: 'A trial', hint: 'The player must write the sentence in signs instead of reading it.' },
};
const SCENE_LABEL: Record<Scene, string> = {
  milestone: 'the milestone',
  arch: 'the arch',
  tower: 'the tower',
  shutter: 'the shutter',
  steps: 'the steps',
  wall: 'the painted wall',
  bench: 'the bench',
  lamplighter: 'the lamplighter',
  keeper: 'the keeper',
  gate: 'the gate',
};
const TYPES: StepType[] = ['walk', 'encounter', 'trial'];

/** The words a night's sentence can be about: any of the language, markers aside. */
const subjectsOf = (c: Chapter): Novelty[] =>
  c.words.filter((w) => w.kind !== 'marker').map((w): Novelty => ({ kind: 'word', id: w.id }));

const firstIdea = (c: Chapter, stepId: number): Idea => {
  const known = availableAt(c, stepId);
  const verb = c.words.find((w) => w.kind === 'verb' && known.has(w.id));
  const subject = c.words.find(
    (w) => w.kind === 'noun' && known.has(w.id) && (verb?.subjects ?? []).includes(w.category ?? '')
  );
  return { subject: subject?.id ?? '', verb: verb?.id ?? '', marks: [] };
};

/** What a night is about, in a few words for its card. */
const brings = (c: Chapter, s: Step): string => {
  if (s.idea) return t('written sentence');
  if (!s.novelty) return t('at random');
  const rule = c.rules.find((r) => r.id === s.novelty?.id);
  if (s.novelty.kind === 'rule') return rule ? t(RULE_NAME[rule.id]) : s.novelty.id;
  return c.words.find((w) => w.id === s.novelty?.id)?.en ?? s.novelty.id;
};

/** What the player will see, built by the game's own engine. */
const NightPreview = ({ chapter, stepId }: { chapter: Chapter; stepId: number }) => {
  const glyphs = glyphsOf(chapter);
  try {
    const p = buildPuzzle(chapter, stepId, 1);
    const reading = p.direction === 'read';
    const type = chapter.steps.find((s) => s.id === stepId)?.type ?? 'walk';
    return (
      <div className="flex flex-col gap-2.5">
        <p className="text-sm text-bone/65">{t('What the player will see')}</p>
        <Vignette type={type} scene={p.scene} art={p.art} />
        {p.situation !== undefined && <p className="text-center text-sm text-bone/85">{p.situation}</p>}
        {p.examples.length > 0 && (
          <ul className="page rounded-lg px-3 py-1.5">
            {p.examples.map((e, i) => (
              <li key={i} className="flex items-center justify-between gap-3 border-b border-bone/10 py-1 last:border-0">
                <GlyphLine ids={e.glyphs} glyphs={glyphs} size={22} />
                <span className="text-right text-xs text-bone/80">{e.english.join(' ')}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="plaque glow flex min-h-20 items-center justify-center rounded-xl px-3 py-3 text-bone">
          {reading ? <GlyphLine ids={p.prompt} glyphs={glyphs} size={40} /> : <p className="text-lg">{p.prompt.join(' ')}</p>}
        </div>
        <div className="card px-3 py-2 text-sm">
          <p className="text-xs text-bone/55">{t(reading ? 'The right reading, word by word' : 'What must be written in signs')}</p>
          {reading ? (
            <p className="text-brass">{p.answer.join(' · ')}</p>
          ) : (
            <span className="text-brass">
              <GlyphLine ids={p.answer} glyphs={glyphs} size={30} />
            </span>
          )}
        </div>
        <p className="text-sm text-verdigris">{t('✓ This night can be played')}</p>
      </div>
    );
  } catch (e) {
    return (
      <p className="card border-ember/40 p-3 text-sm text-ember">
        {t('This night cannot be played yet: {error}', { error: e instanceof Error ? e.message : String(e) })}
      </p>
    );
  }
};

export const Story = ({
  chapter,
  update,
  selected,
  onSelect,
}: {
  chapter: Chapter;
  update: Update;
  selected: number;
  onSelect: (stepId: number) => void;
}) => {
  const step = chapter.steps.find((s) => s.id === selected);
  const index = step ? chapter.steps.indexOf(step) : -1;

  const setSteps = (change: (steps: Step[]) => Step[]) =>
    update((c) => ({ ...c, steps: renumberSteps(change(c.steps)) }));
  const setStep = (next: Step) => setSteps((steps) => steps.map((s) => (s.id === next.id ? next : s)));

  const changeType = (s: Step, type: StepType) => {
    if (type === s.type) return;
    const next: Step = { ...s, type };
    // a meeting or a trial needs a line of story to introduce its sentence
    if (type !== 'walk' && next.situation === undefined) next.situation = 'Someone on the road says:';
    setStep(next);
  };

  const addAfter = (at: number) => {
    const fresh: Step = { id: 0, type: 'walk' };
    const subject = subjectsOf(chapter)[0];
    if (subject) fresh.novelty = subject;
    setSteps((steps) => [...steps.slice(0, at + 1), fresh, ...steps.slice(at + 1)]);
    onSelect(at + 2);
  };

  const move = (by: number) => {
    const target = index + by;
    if (target < 0 || target >= chapter.steps.length) return;
    setSteps((steps) => {
      const next = [...steps];
      const a = next[index];
      const b = next[target];
      if (a && b) [next[index], next[target]] = [b, a];
      return next;
    });
    onSelect(target + 1);
  };

  const options = subjectsOf(chapter);

  return (
    <>
      <Panel title={t('The traveler’s road')} hint={t('One card per night, in the order players will live them. Click a night to tell it.')}>
        <ol className="flex gap-3 overflow-x-auto pb-2">
          {chapter.steps.map((s) => {
            const word = chapter.words.find((w) => w.id === (s.novelty?.kind === 'word' ? s.novelty.id : s.idea?.subject));
            return (
              <li key={s.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => onSelect(s.id)}
                  aria-current={s.id === selected ? 'step' : undefined}
                  className={`night-node block w-44 overflow-hidden rounded-xl border bg-night text-left ${
                    s.id === selected ? 'border-brass shadow-[0_0_18px_rgb(243_217_138/0.55)]' : 'border-bone/20'
                  }`}
                >
                  <div className="pointer-events-none h-20 overflow-hidden [&>div]:h-20 [&>div]:rounded-none [&>div]:border-0">
                    <Vignette type={s.type} scene={s.scene} art={s.art} />
                  </div>
                  <div className="flex items-center gap-2 px-2 py-1.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass text-xs font-semibold text-night">
                      {s.id}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-bone">{t('Night {n}', { n: s.id })}</p>
                      <p className="truncate text-[11px] text-bone/55">{brings(chapter, s)}</p>
                    </div>
                    {word && (
                      <span className="text-bone/85">
                        <WordGlyph word={word} chapter={chapter} size={24} />
                      </span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
          <li className="shrink-0">
            <button
              type="button"
              onClick={() => addAfter(chapter.steps.length - 1)}
              className="flex h-full min-h-28 w-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-bone/30 text-sm text-bone/60 hover:border-brass hover:text-brass"
            >
              <span className="text-2xl leading-none">+</span>
              {t('Add a night')}
            </button>
          </li>
        </ol>
      </Panel>

      {step && (
        <Panel
          title={t('Night {n}', { n: step.id })}
          aside={
            <div className="flex flex-wrap items-center gap-2">
              <Button quiet onClick={() => move(-1)} disabled={index === 0}>
                {t('← One night earlier')}
              </Button>
              <Button quiet onClick={() => move(1)} disabled={index === chapter.steps.length - 1}>
                {t('One night later →')}
              </Button>
              <Button quiet onClick={() => addAfter(index)}>
                {t('+ Night right after')}
              </Button>
              <Button
                danger
                onClick={() => {
                  setSteps((steps) => steps.filter((s) => s.id !== step.id));
                  onSelect(Math.max(1, step.id - 1));
                }}
              >
                {t('Delete this night')}
              </Button>
            </div>
          }
        >
          <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
            <div className="flex flex-col gap-6">
              <Ask step={1} title={t('What happens this night?')} hint={t(KIND[step.type].hint)}>
                <div className="flex flex-wrap gap-1.5">
                  {TYPES.map((type) => (
                    <Pick key={type} on={step.type === type} onClick={() => changeType(step, type)}>
                      {t(KIND[type].label)}
                    </Pick>
                  ))}
                </div>
              </Ask>

              <Ask
                step={2}
                title={t('What is the sentence about?')}
                hint={t(
                  'The subject: a word the sentence will always contain, tied to the scene. The rest is picked at random, with the night’s number of grammar marks.'
                )}
              >
                <div className="flex flex-wrap gap-1.5">
                  {options.map((n) => {
                    const word = chapter.words.find((w) => w.id === n.id);
                    return (
                      <Pick key={n.id} on={step.novelty?.id === n.id} onClick={() => setStep({ ...step, novelty: n })}>
                        {word ? <WordLabel word={word} chapter={chapter} /> : n.id}
                      </Pick>
                    );
                  })}
                </div>
                {step.idea ? (
                  <div className="mt-3 flex flex-col gap-2">
                    <p className="text-sm text-bone/70">{t('The sentence, written by hand (it replaces the random pick the first time):')}</p>
                    <Sentence chapter={chapter} stepId={step.id} idea={step.idea} onChange={(idea) => setStep({ ...step, idea })} />
                    <Button
                      quiet
                      onClick={() => {
                        const next: Step = { ...step };
                        delete next.idea;
                        setStep(next);
                      }}
                    >
                      {t('Back to a random pick')}
                    </Button>
                  </div>
                ) : (
                  <Button quiet onClick={() => setStep({ ...step, idea: firstIdea(chapter, step.id) })}>
                    {t('Write the sentence myself')}
                  </Button>
                )}
              </Ask>

              <Ask step={3} title={t('The situation shown to the player')} hint={t('One or two sentences, in English, above the inscription.')}>
                <textarea
                  rows={2}
                  value={step.situation ?? ''}
                  aria-label={t('Situation of the night')}
                  placeholder="A tower leans over the street."
                  onChange={(e) => {
                    const next: Step = { ...step };
                    if (e.target.value === '' && step.type === 'walk') delete next.situation;
                    else next.situation = e.target.value;
                    setStep(next);
                  }}
                />
              </Ask>

              {step.type === 'encounter' && (
                <Ask
                  title={t('The gift: what the character gives those who understood')}
                  hint={t('A story page, in English, shown only to players who found the sentence. Leave empty to give nothing.')}
                >
                  <textarea
                    rows={3}
                    value={step.gift ?? ''}
                    aria-label={t('Character’s gift')}
                    placeholder="The lamplighter hands you a page, folded small…"
                    onChange={(e) => {
                      const next: Step = { ...step };
                      if (e.target.value === '') delete next.gift;
                      else next.gift = e.target.value;
                      setStep(next);
                    }}
                  />
                </Ask>
              )}

              <Ask step={4} title={t('The night’s scene')}>
                <div className="grid grid-cols-3 gap-2 xl:grid-cols-5">
                  {SCENES.map((scene) => (
                    <button
                      key={scene}
                      type="button"
                      aria-pressed={step.scene === scene}
                      onClick={() => setStep({ ...step, scene })}
                      className={`overflow-hidden rounded-lg border text-left transition ${
                        step.scene === scene ? 'border-brass shadow-[0_0_12px_rgb(243_217_138/0.45)]' : 'border-bone/15 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="pointer-events-none h-14 overflow-hidden [&>div]:h-14 [&>div]:rounded-none [&>div]:border-0">
                        <Vignette type={step.type} scene={scene} />
                      </div>
                      <p className="bg-night px-1.5 py-0.5 text-[11px] text-bone/75">{t(SCENE_LABEL[scene])}</p>
                    </button>
                  ))}
                </div>
              </Ask>

              <Ask
                title={t('Or your own picture')}
                hint={t(
                  'Paste the SVG code of a picture: it replaces the scene for this night. Draw it 360 wide and 120 high, and keep what matters away from the edges: the frame trims them a little, differently on each screen. Animations written inside the SVG will play. {n} characters at most. Leave empty to keep the scene.',
                  { n: ART_LIMIT }
                )}
              >
                <textarea
                  rows={3}
                  value={step.art ?? ''}
                  aria-label={t('SVG code of the picture')}
                  placeholder={'<svg viewBox="0 0 360 120" xmlns="http://www.w3.org/2000/svg">…</svg>'}
                  className="font-mono text-xs"
                  onChange={(e) => {
                    const next: Step = { ...step };
                    if (e.target.value.trim() === '') delete next.art;
                    else next.art = e.target.value;
                    setStep(next);
                  }}
                />
                {step.art !== undefined && (
                  // The game draws the picture in a frame as wide as its page less 32 (page padding), 128 high,
                  // and its page never exceeds 448: these are the two real frames, pixel for pixel.
                  <div className="mt-2 flex flex-col gap-2">
                    {[
                      { label: 'On a phone (390 wide): exactly this', width: 358 },
                      { label: 'On a wide screen: exactly this', width: 416 },
                    ].map(({ label, width }) => (
                      <div key={width} className="flex flex-col gap-1">
                        <p className="text-xs text-bone/65">{t(label)}</p>
                        <div className="max-w-full overflow-x-auto">
                          <div style={{ width }}>
                            <Vignette type={step.type} scene={step.scene} art={step.art} />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Ask>
            </div>

            <NightPreview chapter={chapter} stepId={step.id} />
          </div>
        </Panel>
      )}
    </>
  );
};
