import { useState } from 'react';
import type { Outcome, StateResponse } from '../../shared/api';
import { shareResult } from './api';
import { RosetteMark } from '../art/Sky';
import { GlyphLine, Token } from './Glyph';

const percent = (share: number) => `${Math.round(share * 100)}%`;

const goalLine = ({ goal, stats }: Outcome): string => {
  if (goal.met) return 'The traveler moves on at dawn.';
  if (goal.kind === 'count') {
    return `${stats.solvers} of the ${goal.target} lights the road needs for the traveler to move on.`;
  }
  const share = stats.players > 0 ? stats.solvers / stats.players : 0;
  return `${percent(share)} have lit the road. The traveler moves on at ${percent(goal.target)}.`;
};

export const EndScreen = ({ state, outcome }: { state: StateResponse; outcome: Outcome }) => {
  const { puzzle, glyphs, night } = state;
  // the last night understood: the Rosette opens, and the reader becomes the stranger of the next traveler
  const lastNight = outcome.solved && night.stepId === state.steps.length;
  const writing = puzzle.direction === 'write';
  // a player who missed the line gets no answer: only what was already on the stone
  const glyphIds = writing ? outcome.solution : puzzle.prompt;
  const english = writing ? puzzle.prompt : outcome.solution;
  const { stats } = outcome;
  const mistake = stats.topMistake;
  const [shared, setShared] = useState<string>();
  const [shareError, setShareError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const share = async () => {
    setBusy(true);
    setShareError(undefined);
    try {
      setShared((await shareResult()).text);
    } catch (e) {
      setShareError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="rise mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-4 text-center">
      <RosetteMark size={56} glow={outcome.solved} bloom={outcome.solved} />
      <p className="text-sm text-bone/60">Night {night.stepId}</p>
      <h1 className={`text-2xl ${outcome.solved ? 'text-verdigris' : 'text-ember'}`}>
        {outcome.solved ? (writing ? 'You wrote it.' : 'You read it.') : 'Dawn. The dream fades.'}
      </h1>

      <div className="flex flex-col items-center gap-2">
        {glyphIds && (
          <span className="glow">
            <GlyphLine ids={glyphIds} glyphs={glyphs} size={44} draw />
          </span>
        )}
        {english && (
          <p className="fade-up text-xl" style={{ animationDelay: '1.1s' }}>
            {english.join(' ')}
          </p>
        )}
        {outcome.solved ? (
          <p className="fade-up max-w-xs text-sm text-bone/70" style={{ animationDelay: '1.4s' }}>
            The city murmurs it back to you in its sleep.
          </p>
        ) : (
          <p className="fade-up max-w-xs text-sm text-bone/70" style={{ animationDelay: '1.1s' }}>
            {writing
              ? 'The city fell silent before you could write it. Compare notes with the other travelers.'
              : 'The marks are gone, and nobody will tell you what they said. Compare notes with the other travelers.'}
          </p>
        )}
      </div>

      {!outcome.solved && outcome.counted && (
        // a close reading: no answer is given, but the community gains a light
        <p className="fade-up max-w-xs text-sm text-brass" style={{ animationDelay: '1.3s' }}>
          You did not read it all, but your light was strong enough: it counts for the road.
        </p>
      )}

      {outcome.gift && (
        // a meeting understood: the character hands over one more of the stranger's pages
        <div
          className="fade-up -rotate-1 rounded-sm bg-bone/90 px-5 py-4 text-left text-night shadow-[0_4px_18px_rgb(0_0_0/0.45)]"
          style={{ animationDelay: '1.6s' }}
        >
          <p className="text-xs uppercase tracking-widest text-night/55">A page, handed to you</p>
          <p className="mt-2 text-base italic leading-relaxed">{outcome.gift}</p>
        </div>
      )}

      {lastNight && (
        <div className="fade-up flex max-w-xs flex-col gap-2 text-base leading-relaxed text-bone/90" style={{ animationDelay: '2s' }}>
          <p className="text-brass">The Rosette opens.</p>
          <p>
            Before you go through, you set the lamp down on the road, with the stranger&rsquo;s pages and one more in your
            own hand.
          </p>
          <p className="text-sm text-bone/70">
            Tomorrow someone new falls into Siderane, and finds them. The first night begins again, with new dreams.
          </p>
        </div>
      )}

      <ul className="fade-up flex flex-col gap-2 text-base text-bone/85" style={{ animationDelay: '1.5s' }}>
        {stats.players > 0 && (
          <li>
            {percent(stats.solvers / stats.players)} of {stats.players} {stats.players === 1 ? 'traveler' : 'travelers'} lit the road tonight.
          </li>
        )}
        {mistake && (
          <li className="flex flex-wrap items-center justify-center gap-1.5">
            <span>{percent(mistake.share)} took</span>
            <Token value={mistake.given} glyphs={glyphs} size={24} asGlyph={writing} />
            <span>for</span>
            <Token value={mistake.expected} glyphs={glyphs} size={24} asGlyph={writing} />
          </li>
        )}
        <li>{goalLine(outcome)}</li>
        <li className="text-brass">
          {outcome.streak} {outcome.streak === 1 ? 'night' : 'nights'} in a row
        </li>
      </ul>

      {shared === undefined ? (
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void share()}
            className="rounded-full border border-brass px-6 py-2 text-base text-brass disabled:opacity-40"
          >
            Share my tries
          </button>
          <p className="text-xs text-bone/60">
            Posts a reply in your name in tonight's thread: how long each missed try was and how the Rosette and
            the lamp answered it, so others can compare. Never a word of what you wrote.
          </p>
          {shareError && <p className="text-sm text-ember">{shareError}</p>}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1.5">
          <p className="text-sm text-verdigris">Shared in tonight's thread.</p>
          <pre className="rounded-md bg-dusk px-4 py-2 text-left font-rune text-sm">{shared}</pre>
        </div>
      )}
    </main>
  );
};
