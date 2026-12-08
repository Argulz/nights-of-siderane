import { useEffect, useState } from 'react';
import type { ArchivePuzzleResponse, StateResponse } from '../../shared/api';
import { fetchArchive, sendArchiveGuess } from './api';
import { Play } from './Play';
import { startTiles } from './tiles';
import type { TileState, Try } from './tiles';

/** A night that is over: it can be replayed as often as you like, and nothing is recorded. */
export const PastNight = ({
  base,
  stepId,
  attempt,
  round,
}: {
  base: StateResponse;
  stepId: number;
  attempt: number;
  /** Which time around the chapter the night belongs to. */
  round: number;
}) => {
  const [loaded, setLoaded] = useState<ArchivePuzzleResponse>();
  const [tiles, setTiles] = useState<TileState>();
  const [tries, setTries] = useState<Try[]>([]);
  const [message, setMessage] = useState<string>();
  const [solved, setSolved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetchArchive(stepId, attempt, round)
      .then((a) => {
        setLoaded(a);
        setTiles(startTiles(a.puzzle.tiles));
      })
      .catch((e: unknown) => setMessage(e instanceof Error ? e.message : String(e)));
  }, [stepId, attempt, round]);

  if (!loaded || !tiles) {
    return <p className="flex flex-1 items-center justify-center text-bone/70">{message ?? 'Looking back…'}</p>;
  }

  const check = async (answer: string[]) => {
    setBusy(true);
    try {
      const result = await sendArchiveGuess(stepId, attempt, round, answer);
      // a past night has no limit of tries: only the latest ones stay on screen
      setTries((t) => [...t, { guess: answer, glow: result.glow, order: result.order }].slice(-4));
      setSolved(result.glow === 3);
      setMessage(undefined);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const state: StateResponse = {
    ...base,
    night: { stepId, attempt, day: stepId },
    puzzle: loaded.puzzle,
    glyphs: loaded.glyphs,
  };
  return (
    <Play
      state={state}
      tiles={tiles}
      tries={tries}
      triesLeft={undefined}
      solved={solved}
      busy={busy}
      message={message}
      onTiles={(next) => {
        setTiles(next);
        if (!solved) setMessage(undefined);
      }}
      onCheck={(answer) => void check(answer)}
    />
  );
};
