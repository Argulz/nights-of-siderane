import { useEffect, useState } from 'react';
import type { Outcome, StateResponse } from '../../shared/api';
import { askRepeat, fetchState, markStoryRead, sendGuess } from './api';
import { Intro, storySeen } from '../art/Intro';
import { Sky, Skyline } from '../art/Sky';
import { EndScreen } from './EndScreen';
import { Notebook } from './Notebook';
import { PastNight } from './PastNight';
import { Play } from './Play';
import { roadAhead } from './map';
import { MapLegend, SkyMap } from './SkyMap';
import { restoreTiles, startTiles } from './tiles';
import type { TileState, Try } from './tiles';

const CELEBRATION_MS = 1500;

type View = { name: 'tonight' } | { name: 'road' } | { name: 'notebook' } | { name: 'past'; stepId?: number };

const boardOf = (state: StateResponse): TileState => {
  const { puzzle, play } = state;
  const lastGuess = play?.guesses.at(-1);
  return lastGuess ? restoreTiles(puzzle.tiles, lastGuess) : startTiles(puzzle.tiles);
};

const Notice = ({ text }: { text: string }) => (
  <p className="flex min-h-screen items-center justify-center px-6 text-center text-bone/70">{text}</p>
);

const Road = ({ state, onStory }: { state: StateResponse; onStory: () => void }) => {
  const { steps, progress } = state;
  const step = Math.min(progress.stepId, steps.length);
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-4 px-6 pt-8 text-center">
      <h1 className="text-2xl text-brass">The road to the Rosette</h1>
      <SkyMap steps={steps} current={progress.stepId} width={340} height={200} />
      <MapLegend />
      <p className="text-base">
        Step {step} of {steps.length}. {roadAhead(steps, progress.stepId)}
      </p>
      <p className="text-sm text-bone/70">
        The traveler only moves on when enough of us light the road: by reading the night's line, or
        by coming close to it. If we fail, the city dreams again on the same night.
      </p>
      <button type="button" onClick={onStory} className="text-sm text-brass underline">
        Read the story again
      </button>
      <Skyline className="mt-auto h-24 w-full opacity-80" />
    </main>
  );
};

const PastList = ({ state, onPick }: { state: StateResponse; onPick: (stepId: number) => void }) => {
  const past = state.steps.filter((s) => s.id < state.progress.stepId);
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-6 py-6">
      <h1 className="text-2xl">Past nights</h1>
      {past.length === 0 ? (
        <p className="text-bone/70">Nothing behind us yet. The first night is tonight.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {past.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onPick(s.id)}
                className="flex w-full items-center justify-between rounded-md bg-dusk px-4 py-3 text-left text-base"
              >
                <span>Step {s.id}</span>
                <span className="text-bone/60">{s.type}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-bone/60">Past nights can be replayed freely. Nothing is recorded.</p>
    </main>
  );
};

const Nav = ({ view, onView }: { view: View; onView: (v: View) => void }) => {
  const items: { label: string; to: View }[] = [
    { label: 'Tonight', to: { name: 'tonight' } },
    { label: 'Road', to: { name: 'road' } },
    { label: 'Notebook', to: { name: 'notebook' } },
    { label: 'Past nights', to: { name: 'past' } },
  ];
  return (
    <nav className="flex justify-center gap-1 border-t border-bone/10 px-2 py-1.5" aria-label="Sections">
      {items.map(({ label, to }) => {
        const active = view.name === to.name;
        return (
          <button
            key={label}
            type="button"
            onClick={() => onView(to)}
            aria-current={active ? 'page' : undefined}
            className={`rounded-full px-3 py-1.5 text-sm ${active ? 'bg-dusk text-bone' : 'text-bone/60'}`}
          >
            {label}
          </button>
        );
      })}
    </nav>
  );
};

export const App = () => {
  const [state, setState] = useState<StateResponse>();
  const [tiles, setTiles] = useState<TileState>();
  const [outcome, setOutcome] = useState<Outcome>();
  const [tries, setTries] = useState<Try[]>([]);
  const [repeats, setRepeats] = useState(0);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [failure, setFailure] = useState<string>();
  const [view, setView] = useState<View>({ name: 'tonight' });
  // decided once the server says whether this player read it, on this device or another
  const [story, setStory] = useState(false);

  useEffect(() => {
    fetchState()
      .then((s) => {
        setState(s);
        // the server decides for a logged-in player, so a restart can tell the story again
        setStory(s.loggedIn ? !s.storyRead : !storySeen());
        setTiles(boardOf(s));
        setOutcome(s.outcome);
        setRepeats(s.play?.repeats ?? 0);
        setTries(
          (s.play?.guesses ?? []).map((guess, i) => ({ guess, glow: s.glows?.[i] ?? 0, order: s.orders?.[i] ?? 0 }))
        );
      })
      .catch((e: unknown) => setFailure(e instanceof Error ? e.message : String(e)));
  }, []);

  if (story) {
    return (
      <>
        <Sky />
        <Intro
          onDone={() => {
            setStory(false);
            void markStoryRead().catch(() => undefined); // this device remembers it anyway
          }}
        />
      </>
    );
  }
  if (failure) return <Notice text={failure} />;
  if (!state || !tiles) return <Notice text="Night is falling on Siderane…" />;

  const check = async (answer: string[]) => {
    setBusy(true);
    setMessage(undefined);
    try {
      const result = await sendGuess(answer);
      setTries((t) => [...t, { guess: answer, glow: result.glow, order: result.order }]);
      const right = result.glow === 3;
      const { outcome: ended } = result;
      if (ended) {
        // a right reading earns a moment: the sky answers, then the night closes
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.setTimeout(() => setOutcome(ended), right && !still ? CELEBRATION_MS : 0);
      }
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  // a character's line, said again: one bell, and the screen shows it once more
  const repeat = async (): Promise<boolean> => {
    setBusy(true);
    setMessage(undefined);
    try {
      await askRepeat();
      setRepeats((n) => n + 1);
      return true;
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const meeting = state.steps.find((s) => s.id === state.night.stepId)?.type === 'encounter';

  const tonight = !state.live ? (
    // an old post: its night is over, so it plays like any past night
    <PastNight base={state} stepId={state.night.stepId} attempt={state.night.attempt} round={state.night.round ?? 0} />
  ) : outcome ? (
    <EndScreen state={state} outcome={outcome} />
  ) : (
    <Play
      state={state}
      tiles={tiles}
      tries={tries}
      triesLeft={state.puzzle.bells - tries.length - repeats}
      {...(meeting ? { onRepeat: repeat } : {})}
      busy={busy || tries.at(-1)?.glow === 3}
      message={message}
      onTiles={(next) => {
        setTiles(next);
        setMessage(undefined);
      }}
      onCheck={(answer) => void check(answer)}
    />
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Sky />
      {view.name === 'tonight' && tonight}
      {view.name === 'road' && <Road state={state} onStory={() => setStory(true)} />}
      {view.name === 'notebook' && <Notebook />}
      {view.name === 'past' &&
        (view.stepId === undefined ? (
          <PastList state={state} onPick={(stepId) => setView({ name: 'past', stepId })} />
        ) : (
          <PastNight key={view.stepId} base={state} stepId={view.stepId} attempt={1} round={state.progress.round ?? 0} />
        ))}
      <Nav view={view} onView={setView} />
    </div>
  );
};
