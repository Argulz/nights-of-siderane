import type { ReactNode } from 'react';
import { layoutGlyph } from '../../src/shared/engine';
import type { Chapter, RuleId, Word } from '../../src/shared/engine';
import { Glyph } from '../../src/client/game/Glyph';
import type { Glyphs } from '../../src/client/game/Glyph';

export type Update = (change: (c: Chapter) => Chapter) => void;

/** How the author is told about a rule: by what it lets the language say, never by its code name. */
export const RULE_NAME: Record<RuleId, string> = {
  order: 'word order',
  pluralSubject: '“several” for the one who acts',
  pluralObject: '“several” for what is acted on',
  negation: '“not”',
  that: '“that”',
  past: 'the past',
};

/** One question of a form, with the plain words that explain it. */
export const Ask = ({ step, title, hint, children }: { step?: number; title: string; hint?: string; children: ReactNode }) => (
  <div className="flex flex-col gap-2">
    <div>
      <p className="flex items-center gap-2 text-base text-bone">
        {step !== undefined && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass text-xs font-semibold text-night">
            {step}
          </span>
        )}
        {title}
      </p>
      {hint !== undefined && <p className="mt-0.5 text-sm text-bone/55">{hint}</p>}
    </div>
    {children}
  </div>
);

export const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="flex min-w-0 flex-col gap-1 text-sm">
    <span className="text-bone/65">{label}</span>
    {children}
  </label>
);

/** A choice among a few: tap it, it lights up. Replaces every drop-down list. */
export const Pick = ({
  on,
  onClick,
  children,
  disabled,
  title,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
  title?: string;
}) => (
  <button
    type="button"
    aria-pressed={on}
    disabled={disabled === true}
    title={title}
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-sm transition active:scale-95 disabled:opacity-30 ${
      on
        ? 'border-brass bg-brass/15 text-bone shadow-[0_0_10px_rgb(243_217_138/0.25)]'
        : 'border-bone/15 bg-night/40 text-bone/70 hover:border-bone/40 hover:text-bone'
    }`}
  >
    {children}
  </button>
);

export const Button = ({
  children,
  onClick,
  disabled,
  quiet,
  danger,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  quiet?: boolean;
  danger?: boolean;
}) => (
  <button
    type="button"
    disabled={disabled === true}
    onClick={onClick}
    className={`rounded-full px-4 py-1.5 text-sm transition active:scale-95 disabled:opacity-35 ${
      danger
        ? 'border border-ember/50 text-ember hover:bg-ember/15'
        : quiet
          ? 'border border-bone/25 text-bone hover:border-brass hover:text-brass'
          : 'bg-brass font-semibold text-night shadow-[0_2px_0_rgb(8_9_30/0.6)] hover:brightness-110'
    }`}
  >
    {children}
  </button>
);

/** A titled block of the desk. */
export const Panel = ({
  title,
  hint,
  aside,
  children,
}: {
  title?: string;
  hint?: string;
  aside?: ReactNode;
  children: ReactNode;
}) => (
  <section className="panel flex min-w-0 flex-col gap-4 p-5">
    {(title !== undefined || aside !== undefined) && (
      <header className="flex flex-wrap items-start gap-3">
        <div className="mr-auto">
          {title !== undefined && <h2 className="text-lg text-brass">{title}</h2>}
          {hint !== undefined && <p className="mt-0.5 max-w-2xl text-sm text-bone/65">{hint}</p>}
        </div>
        {aside}
      </header>
    )}
    {children}
  </section>
);

/** A small label: a kind, a count, a state. */
export const Chip = ({ children, tone }: { children: ReactNode; tone?: 'brass' | 'ember' | 'verdigris' }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs ${
      tone === 'brass'
        ? 'border-brass/50 text-brass'
        : tone === 'ember'
          ? 'border-ember/50 text-ember'
          : tone === 'verdigris'
            ? 'border-verdigris/50 text-verdigris'
            : 'border-bone/20 text-bone/70'
    }`}
  >
    {children}
  </span>
);

/** The dark engraved square a sign sits on. */
export const Plate = ({ children, lit }: { children: ReactNode; lit?: boolean }) => (
  <span className={`plaque inline-flex shrink-0 items-center justify-center rounded-lg p-1.5 text-bone ${lit ? 'glow' : ''}`}>
    {children}
  </span>
);

/** A word drawn exactly as the game will draw it. An incomplete recipe draws what it can. */
export const WordGlyph = ({ word, chapter, size }: { word: Word; chapter: Chapter; size: number }) => {
  let strokes;
  try {
    strokes = layoutGlyph(word, chapter.radicals);
  } catch {
    strokes = undefined;
  }
  return <Glyph strokes={strokes} size={size} />;
};

/** A word as the author picks it everywhere: its sign and its English name. */
export const WordLabel = ({ word, chapter }: { word: Word; chapter: Chapter }) => (
  <>
    <WordGlyph word={word} chapter={chapter} size={22} />
    {word.kind === 'verb' ? (word.enAlt ?? word.en) : word.en}
  </>
);

/** Strokes of every word, for drawing whole sentences. Words with a broken recipe are skipped. */
export const glyphsOf = (chapter: Chapter): Glyphs => {
  const out: Glyphs = {};
  for (const word of chapter.words) {
    try {
      out[word.id] = layoutGlyph(word, chapter.radicals);
    } catch {
      // drawn empty until its recipe is fixed
    }
  }
  return out;
};
