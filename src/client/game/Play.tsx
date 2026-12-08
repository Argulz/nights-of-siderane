import { useEffect, useRef, useState } from 'react';
import type { Glow } from '../../shared/engine';
import type { StateResponse } from '../../shared/api';
import { StarBurst } from '../art/Burst';
import { Vignette } from '../art/Scenes';
import { GlyphLine, Token } from './Glyph';
import { useFirstVisitHint } from './hint';
import { answerOf, placeTile, removeTile } from './tiles';
import type { TileState, Try } from './tiles';

type Props = {
  state: StateResponse;
  tiles: TileState;
  /** Guesses already spent, oldest first. */
  tries: Try[];
  /** Undefined for a past night, where tries are not counted. */
  triesLeft: number | undefined;
  /** Set when the message is good news. */
  solved?: boolean;
  busy: boolean;
  message: string | undefined;
  onTiles: (next: TileState) => void;
  onCheck: (answer: string[]) => void;
  /** Set when a character speaks the line: it fades, and asking again costs a bell. */
  onRepeat?: () => Promise<boolean>;
};

// shortcut: whether a spoken line was already heard is kept in this browser only, a reload elsewhere hears it again; store it with the play if that matters
const heardKey = (day: number) => `siderane-heard-${day}`;
const alreadyHeard = (day: number): boolean => {
  try {
    return window.localStorage.getItem(heardKey(day)) === '1';
  } catch {
    return false;
  }
};
const markHeard = (day: number) => {
  try {
    window.localStorage.setItem(heardKey(day), '1');
  } catch {
    // nothing to remember it with
  }
};

const percentOf = (share: number) => `${Math.round(share * 100)}%`;

/** On a trial, the gate counts the travelers who have already lit it. */
const Gate = ({ gate }: { gate: NonNullable<StateResponse['gate']> }) => {
  const { stats, goal } = gate;
  const share = goal.kind === 'count' ? Math.min(1, stats.solvers / Math.max(1, goal.target)) : stats.players > 0 ? stats.solvers / stats.players : 0;
  const filled = goal.kind === 'count' ? share : Math.min(1, share / goal.target);
  return (
    <div className="flex flex-col gap-1 rounded-md bg-dusk/70 px-3 py-2 text-sm">
      <p className="text-bone/85">
        {goal.met
          ? `${stats.solvers} ${stats.solvers === 1 ? 'traveler has' : 'travelers have'} lit the gate: enough for the road to go on at dawn.`
          : goal.kind === 'count'
            ? `${stats.solvers} of the ${goal.target} travelers the gate waits for have lit it.`
            : `${percentOf(share)} of travelers have lit the gate. It waits for ${percentOf(goal.target)}.`}
      </p>
      <div className="h-1.5 overflow-hidden rounded-full bg-night">
        <div className="h-full rounded-full bg-brass transition-all duration-700" style={{ width: `${Math.round(filled * 100)}%` }} />
      </div>
    </div>
  );
};

const GLOW_WORD: Record<Glow, string> = {
  0: 'dark',
  1: 'faint',
  2: 'bright',
  3: 'solved',
};
// the game says what the lights do, never what they measure: that is for the players to find
const GLOW_LINE: Record<Glow, string> = {
  0: 'The Rosette stays dark.',
  1: 'The Rosette glows faintly.',
  2: 'The Rosette burns bright.',
  3: 'The Rosette blazes.',
};
const LAMP_LINE: Record<Glow, string> = {
  0: 'Your lamp stays dark.',
  1: 'Your lamp flickers.',
  2: 'Your lamp burns steady.',
  3: '',
};

/** A small rosette lit as the great one was: the only answer the city ever gives. */
const GlowMark = ({ glow }: { glow: Glow }) => (
  <svg width="18" height="18" viewBox="-10 -10 20 20" aria-hidden="true">
    <circle r="8" fill="#f3d98a" opacity={[0, 0.25, 0.6, 1][glow]} />
    <circle r="8" fill="none" stroke="#c9a24b" strokeWidth="1.4" />
    <path
      d="M0 -8 V8 M-8 0 H8 M-5.6 -5.6 L5.6 5.6 M5.6 -5.6 L-5.6 5.6"
      stroke="#c9a24b"
      strokeWidth="0.8"
    />
  </svg>
);

/** The second light, a small lamp: it answers something else than the Rosette. */
const LampMark = ({ glow, size = 18 }: { glow: Glow; size?: number }) => (
  <svg width={size} height={size} viewBox="-10 -12 20 24" aria-hidden="true">
    <path d="M-4 -10 H4 M0 -10 V-7" stroke="#c9a24b" strokeWidth="1.4" />
    <path
      d="M-6 -7 H6 L5 8 H-5 Z"
      fill="#f3d98a"
      fillOpacity={[0, 0.3, 0.75, 1][glow]}
      stroke="#c9a24b"
      strokeWidth="1.4"
    />
    <path d="M-7 10 H7" stroke="#c9a24b" strokeWidth="1.4" />
  </svg>
);

// The astrolabe engraved behind the sentence to read. It only answers a guess that has been spent.
const Astrolabe = ({ glow }: { glow: Glow | undefined }) => (
  <div
    className="pointer-events-none absolute inset-0 transition-all duration-700"
    style={
      glow === undefined
        ? undefined
        : {
            opacity: [0.3, 0.75, 1, 1][glow],
            filter: `drop-shadow(0 0 ${[0, 5, 12, 20][glow]}px rgb(243 217 138 / ${[0, 0.55, 0.9, 1][glow]})) brightness(${[0.7, 1.2, 1.8, 2.4][glow]})`,
          }
    }
  >
    <svg
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-brass"
      width="230"
      height="230"
      viewBox="0 0 260 260"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle cx="130" cy="130" r="126" strokeWidth="1" opacity="0.4" />
      <g className="center-origin spin-slow">
        <circle
          cx="130"
          cy="130"
          r="116"
          strokeWidth="6"
          strokeDasharray="1 11"
          opacity="0.3"
        />
        <path
          d="M130 4 V34 M130 226 V256 M4 130 H34 M226 130 H256"
          strokeWidth="1"
          opacity="0.4"
        />
      </g>
      <g className="center-origin spin-back">
        <circle cx="130" cy="130" r="92" strokeWidth="1" opacity="0.22" />
        <ellipse
          cx="130"
          cy="130"
          rx="92"
          ry="46"
          strokeWidth="0.8"
          opacity="0.2"
        />
        <circle
          cx="222"
          cy="130"
          r="3"
          fill="currentColor"
          stroke="none"
          opacity="0.55"
        />
      </g>
    </svg>
  </div>
);

const STORY: Record<'read' | 'write', string> = {
  read: 'Tonight the city dreams on the stones by the road.',
  write: 'The city waits for you to write its dream in its own script.',
};

export const Play = ({
  state,
  tiles,
  tries,
  triesLeft,
  solved,
  busy,
  message,
  onTiles,
  onCheck,
  onRepeat,
}: Props) => {
  const [hint, dismissHint] = useFirstVisitHint();
  const { puzzle, glyphs, night, steps } = state;
  const writing = puzzle.direction === 'write';
  const answer = answerOf(tiles);
  const type = steps.find((s) => s.id === night.stepId)?.type ?? 'walk';
  const last = tries.at(-1)?.glow;
  const lastOrder = tries.at(-1)?.order;
  const right = last === 3;

  // a character's words are heard once, then fade; the line stays for whoever understood it
  const spoken = onRepeat !== undefined;
  const [audible, setAudible] = useState(() => !spoken || !alreadyHeard(night.day));
  useEffect(() => {
    if (!spoken || !audible) return;
    markHeard(night.day);
    const timer = window.setTimeout(() => setAudible(false), 3000 + 1000 * puzzle.prompt.length);
    return () => window.clearTimeout(timer);
  }, [spoken, audible, night.day, puzzle.prompt.length]);
  const showLine = !spoken || audible || right;

  // a spent try is answered by the Rosette, far above the words: go back up to see it
  const rosette = useRef<HTMLDivElement>(null);
  const seen = useRef(tries.length);
  useEffect(() => {
    if (tries.length > seen.current) {
      const still = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      // scroll this page only: scrollIntoView may also try to move Reddit's own page around the frame
      const top = rosette.current?.getBoundingClientRect().top;
      if (top !== undefined) {
        window.scrollTo({
          top: Math.max(0, window.scrollY + top - 16),
          behavior: still ? 'auto' : 'smooth',
        });
      }
    }
    seen.current = tries.length;
  }, [tries.length]);

  return (
    <main className="rise mx-auto flex w-full max-w-md flex-1 flex-col gap-3 px-4 py-3">
      <header className="flex items-baseline justify-between">
        <h1 className="text-lg text-brass">
          Night {night.stepId}
          {night.attempt > 1 && <span className="text-sm text-bone/60"> · the dream returns</span>}
        </h1>
        <p className="text-sm text-bone/70">
          {triesLeft === undefined
            ? state.demo
              ? 'A demo night'
              : 'A past night'
            : `${triesLeft} ${triesLeft === 1 ? 'bell' : 'bells'} before dawn`}
        </p>
      </header>

      {state.demo && triesLeft === undefined && (
        // said in full on a demo post: a visitor must know this is a place to experiment
        <p className="rounded-md border border-brass/40 bg-dusk/70 px-3 py-2 text-sm text-bone/90">
          <span className="text-brass">This is a demo.</span> Try as many times as you like: no bell is counted, nothing
          is recorded, and the real road does not move. In the real game, this night lasts{' '}
          {puzzle.direction === 'write' ? 'five' : 'seven'} bells.
        </p>
      )}

      <Vignette type={type} scene={puzzle.scene} art={puzzle.art} />
      <p className="text-center text-base leading-snug text-bone/90">
        {puzzle.situation ?? STORY[puzzle.direction]}
      </p>

      {state.gate && triesLeft !== undefined && <Gate gate={state.gate} />}

      {hint && (
        <p className="flex items-start justify-between gap-3 rounded-md bg-dusk px-3 py-2 text-sm">
          <span>
            The city dreams on its walls, and nobody will translate it for you.
            Write what you think it says, word for word, as long or as short as
            you like, then speak it. A bell rings, and the Rosette and your lamp
            answer. What they measure is yours to find out. Compare notes with
            the other travelers.
          </span>
          <button
            type="button"
            onClick={dismissHint}
            className="shrink-0 text-brass underline"
          >
            Got it
          </button>
        </p>
      )}

      {puzzle.examples.length > 0 && (
        <section
          aria-label="Lines from your notebook"
          className="page rounded-lg px-3 py-2"
        >
          <p className="text-xs text-bone/60">
            Scratched beneath the milestone by the one who left you the lamp, the only line they ever understood:
          </p>
          <ul className="flex flex-col">
            {puzzle.examples.map((example, i) => (
              <li
                key={i}
                className="flex items-center justify-between gap-3 border-b border-bone/10 py-1.5 last:border-0"
              >
                <GlyphLine ids={example.glyphs} glyphs={glyphs} size={26} />
                <span className="text-right text-sm text-bone/85">
                  {example.english.join(' ')}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* random lines can mean odd things: said once, on the first night, that sense is no guide */}
      {night.stepId === 1 && (
        <p className="text-center text-xs italic text-bone/60">
          Careful: dreams need not make sense. Trust the signs, not what seems likely.
        </p>
      )}

      <div ref={rosette} className="flex flex-1 flex-col">
        <section
          key={tries.length}
          className={`plaque relative flex min-h-28 flex-1 items-center justify-center overflow-hidden rounded-xl px-3 py-4 ${
            last === undefined
              ? ''
              : right
                ? 'gold-flash'
                : last === 0
                  ? 'shake'
                  : ''
          }`}
        >
          <Astrolabe glow={last} />
          {lastOrder !== undefined && (
            <span
              className="absolute right-3 top-3 transition-all duration-700"
              style={{
                filter: `drop-shadow(0 0 ${[0, 4, 10, 14][lastOrder]}px rgb(243 217 138 / 0.9))`,
              }}
            >
              <LampMark glow={lastOrder} size={26} />
            </span>
          )}
          {right && <StarBurst />}
          <div
            className={`glow relative text-bone ${last !== undefined && last > 0 ? 'flare' : ''}`}
          >
            {writing ? (
              <p className="text-center text-2xl">{puzzle.prompt.join(' ')}</p>
            ) : (
              <span className="block transition-opacity duration-[1500ms]" style={{ opacity: showLine ? 1 : 0 }}>
                <GlyphLine
                  ids={puzzle.prompt}
                  glyphs={glyphs}
                  size={50}
                  draw={tries.length === 0}
                />
              </span>
            )}
          </div>
          {!showLine && (
            <p className="absolute inset-x-0 bottom-3 text-center text-sm text-bone/55">Their words have faded.</p>
          )}
        </section>
      </div>

      {spoken && !right && triesLeft !== undefined && (
        <button
          type="button"
          disabled={busy || audible || triesLeft <= 1}
          onClick={() => {
            void onRepeat().then((ok) => {
              if (ok) setAudible(true);
            });
          }}
          className="self-center rounded-full border border-brass px-5 py-1.5 text-sm text-brass disabled:opacity-35"
        >
          {audible ? 'Listen…' : triesLeft <= 1 ? 'No bell left to ask again' : 'Ask them to repeat (one bell)'}
        </button>
      )}

      {tries.length > 0 && (
        <ol aria-label="Your tries" className="flex flex-col gap-1">
          {tries.map((t, i) => (
            <li
              key={i}
              className="flex items-center justify-between gap-3 rounded-md bg-dusk/70 px-3 py-1 text-sm"
            >
              <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-bone/80">
                {t.guess.map((text, j) => (
                  <Token
                    key={j}
                    value={text}
                    glyphs={glyphs}
                    size={20}
                    asGlyph={writing}
                  />
                ))}
              </span>
              <span
                className={`flex shrink-0 items-center gap-1.5 ${t.glow === 3 ? 'text-verdigris' : 'text-brass'}`}
                aria-label={
                  t.glow === 3
                    ? 'solved'
                    : `Rosette ${GLOW_WORD[t.glow]}, lamp ${GLOW_WORD[t.order]}`
                }
              >
                <GlowMark glow={t.glow} />
                {t.glow === 3 ? GLOW_WORD[3] : <LampMark glow={t.order} />}
              </span>
            </li>
          ))}
        </ol>
      )}

      {/* the whole language, always: the bag must never point at tonight's line */}
      <section
        aria-label="Words"
        className="flex flex-wrap justify-center gap-1.5"
      >
        {tiles.tiles.map((text, i) => (
          <button
            key={i}
            type="button"
            disabled={busy || tiles.line.length >= puzzle.room}
            onClick={() => onTiles(placeTile(tiles, i, puzzle.room))}
            aria-label={writing ? `Sign ${i + 1}` : text}
            className="tile flex h-9 items-center justify-center px-2 text-sm disabled:opacity-40"
          >
            <Token value={text} glyphs={glyphs} size={26} asGlyph={writing} />
          </button>
        ))}
      </section>

      {/* always in reach: with the whole language below, the button would sit a screen away */}
      <div className="sticky bottom-0 z-10 -mx-4 flex flex-col gap-2 border-t border-bone/10 bg-night/90 px-4 pt-2 backdrop-blur">
        <section
          aria-label="Your reading"
          className="slot-empty flex min-h-12 flex-wrap items-center justify-center gap-1.5 rounded-lg px-2 py-1.5"
        >
          {tiles.line.length === 0 && (
            <span className="text-sm text-bone/50">
              {writing
                ? 'Tap the signs to write it.'
                : 'Tap words to write what it says.'}
            </span>
          )}
          {tiles.line.map((tileIndex, at) => {
            const text = tiles.tiles[tileIndex] ?? '';
            return (
              <button
                key={`${at}-${tileIndex}`}
                type="button"
                disabled={busy}
                onClick={() => onTiles(removeTile(tiles, at))}
                aria-label={
                  writing ? `Remove sign ${at + 1}` : `Remove ${text}`
                }
                className="tile pop flex h-9 items-center justify-center px-2 text-sm"
              >
                <Token
                  value={text}
                  glyphs={glyphs}
                  size={26}
                  asGlyph={writing}
                />
              </button>
            );
          })}
        </section>
        <footer className="flex flex-col items-center gap-1.5 pb-1">
          <p
            className={`min-h-5 text-sm ${solved || right ? 'text-verdigris' : 'text-brass'}`}
            role="status"
          >
            {message ??
              (last === undefined || lastOrder === undefined
                ? ''
                : `${GLOW_LINE[last]} ${LAMP_LINE[lastOrder]}`.trim())}
          </p>
          <button
            type="button"
            disabled={answer.length === 0 || busy || solved === true}
            onClick={() => onCheck(answer)}
            className="rounded-full bg-brass px-10 py-2 text-base font-semibold text-night transition-transform active:scale-95 disabled:opacity-35"
          >
            Speak it
          </button>
        </footer>
      </div>
    </main>
  );
};
