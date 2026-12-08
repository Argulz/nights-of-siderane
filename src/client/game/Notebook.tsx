import { useEffect, useState } from 'react';
import { navigateTo } from '@devvit/web/client';
import type { NotebookRadical } from '../../shared/api';
import { fetchNotebook, proposeMeaning } from './api';
import { Glyph } from './Glyph';

const FULL = 'translate(0,0) scale(1,1)';

const Entry = ({ radical, onChanged }: { radical: NotebookRadical; onChanged: () => void }) => {
  const [open, setOpen] = useState(false);
  const [meaning, setMeaning] = useState('');
  const [message, setMessage] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [posted, setPosted] = useState(false);

  const propose = async () => {
    const text = meaning.trim();
    if (text === '') {
      setMessage('Write a meaning first.');
      return;
    }
    setBusy(true);
    try {
      await proposeMeaning(radical.index, text);
      setMeaning('');
      setOpen(false);
      setMessage(undefined);
      setPosted(true);
      onChanged();
    } catch (e) {
      setPosted(false);
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="flex gap-3 border-b border-bone/10 pb-3">
      <span className="shrink-0 text-bone">
        <Glyph strokes={[{ path: radical.path, transform: FULL }]} size={44} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {radical.retained !== null && (
          <p className="text-base text-verdigris">{radical.retained}, agreed by the community</p>
        )}
        {radical.top.length === 0 ? (
          <p className="text-sm text-bone/60">No reading yet.</p>
        ) : (
          <p className="text-sm text-bone/80">
            {radical.top.map((t) => `${t.meaning} (${t.score})`).join(', ')}
          </p>
        )}
        {open ? (
          <div className="flex flex-col gap-1.5">
            <label className="text-sm text-bone/70" htmlFor={`meaning-${radical.index}`}>
              What does radical {radical.index} mean?
            </label>
            <div className="flex gap-2">
              <input
                id={`meaning-${radical.index}`}
                value={meaning}
                maxLength={30}
                onChange={(e) => setMeaning(e.target.value)}
                className="min-w-0 flex-1 rounded-md border border-bone/30 bg-night px-2 py-1.5 text-base text-bone"
              />
              <button
                type="button"
                disabled={busy}
                onClick={() => void propose()}
                className="rounded-full bg-brass px-4 py-1.5 text-sm font-semibold text-night disabled:opacity-40"
              >
                {busy ? 'Posting…' : 'Post'}
              </button>
            </div>
            <p className="text-xs text-bone/60">Posts a comment in your name in the Notebook thread.</p>
          </div>
        ) : (
          <button type="button" onClick={() => setOpen(true)} className="self-start text-sm text-brass underline">
            Propose a meaning
          </button>
        )}
        {message && <p className="text-sm text-ember">{message}</p>}
        {posted && (
          <p className="text-sm text-verdigris" role="status">
            Posted in the Notebook thread. Others can vote for it there.
          </p>
        )}
      </div>
    </li>
  );
};

/** The shared notebook: the game never says what a radical means, the community works it out. */
export const Notebook = () => {
  const [radicals, setRadicals] = useState<NotebookRadical[]>();
  const [thread, setThread] = useState<string>();
  const [failure, setFailure] = useState<string>();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    fetchNotebook()
      .then((n) => {
        setRadicals(n.radicals);
        setThread(n.thread);
      })
      .catch((e: unknown) => setFailure(e instanceof Error ? e.message : String(e)));
  }, [version]);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-6 py-6">
      <div>
        <h1 className="text-2xl">The notebook</h1>
        <p className="mt-1 text-sm text-bone/70">
          Glyphs are built from these marks. Nobody will tell us what they mean: propose a reading, and
          vote in the Notebook thread for the ones you trust.
        </p>
      </div>
      {thread && (
        <button
          type="button"
          onClick={() => navigateTo(thread)}
          className="self-start rounded-full border border-brass px-4 py-1.5 text-sm text-brass"
        >
          Open the Notebook thread to vote
        </button>
      )}
      {failure && <p className="text-ember">{failure}</p>}
      {!radicals && !failure && <p className="text-bone/70">Opening the notebook…</p>}
      <ul className="flex flex-col gap-3">
        {radicals?.map((radical) => (
          <Entry key={radical.index} radical={radical} onChanged={() => setVersion((v) => v + 1)} />
        ))}
      </ul>
    </main>
  );
};
