import { useEffect, useMemo, useState } from 'react';
import type { Chapter } from '../../src/shared/engine';
import { RosetteMark, Sky } from '../../src/client/art/Sky';
import { loadChapterText, serializeChapter } from './file';
import { Language } from './Language';
import { Rules } from './Rules';
import { Story } from './Story';
import { Button } from './ui';
import type { Update } from './ui';
import { checkChapter, problemCount } from './check';
import { LANGS, setLang, t, useLang } from './i18n';

const SPACES = [
  { id: 'story', name: 'The story', about: 'The nights, one by one' },
  { id: 'language', name: 'The language', about: 'Radicals and words' },
  { id: 'rules', name: 'The game rules', about: 'Grammar and success' },
] as const;
type Space = (typeof SPACES)[number]['id'];

const WELCOME_KEY = 'siderane-editor-welcome';
const welcomeSeen = (): boolean => {
  try {
    return window.localStorage.getItem(WELCOME_KEY) === '1';
  } catch {
    return false;
  }
};

export const App = () => {
  const lang = useLang();
  const [chapter, setChapter] = useState<Chapter>();
  const [failure, setFailure] = useState<string>();
  const [space, setSpace] = useState<Space>('story');
  const [selected, setSelected] = useState(1);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<{ ok: true } | { ok: false; error: string }>();
  const [showIssues, setShowIssues] = useState(false);
  const [welcome, setWelcome] = useState(() => !welcomeSeen());

  useEffect(() => {
    fetch('/chapter')
      .then((res) => res.text())
      .then((text) => {
        const loaded = loadChapterText(text);
        if ('error' in loaded) setFailure(loaded.error);
        else setChapter(loaded.chapter);
      })
      .catch((e: unknown) => setFailure(String(e)));
  }, []);

  const report = useMemo(() => (chapter ? checkChapter(chapter) : undefined), [chapter]);

  if (failure) {
    return (
      <p className="p-8 text-ember">
        {t('The chapter file cannot be opened: {failure}. Fix it by hand, then reload.', { failure })}
      </p>
    );
  }
  if (!chapter || !report) return <p className="p-8 text-bone/70">{t('Opening the chapter…')}</p>;

  const update: Update = (change) => {
    setChapter((c) => (c ? change(c) : c));
    setDirty(true);
    setStatus(undefined);
  };

  const save = async () => {
    try {
      const res = await fetch('/chapter', { method: 'PUT', body: serializeChapter(chapter) });
      const body: { error?: string } = await res.json();
      if (!res.ok) {
        setStatus({ ok: false, error: String(body.error ?? res.status) });
        return;
      }
      setDirty(false);
      setStatus({ ok: true });
    } catch (e) {
      setStatus({ ok: false, error: String(e) });
    }
  };

  const closeWelcome = () => {
    setWelcome(false);
    try {
      window.localStorage.setItem(WELCOME_KEY, '1');
    } catch {
      // storage blocked: the welcome simply shows again next time
    }
  };

  const problems = problemCount(report);

  return (
    <div className="flex min-h-screen min-w-0 flex-col overflow-x-clip">
      <Sky />
      <header className="sticky top-0 z-20 border-b border-bone/10 bg-night/75 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-6 py-3">
          <div className="flex items-center gap-3">
            <RosetteMark size={38} glow />
            <div>
              <p className="text-lg leading-tight text-brass">Siderane</p>
              <p className="text-xs text-bone/55">{t('Chapter workshop')}</p>
            </div>
          </div>
          <nav className="flex gap-1" aria-label={t('Workshop spaces')}>
            {SPACES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSpace(s.id)}
                aria-current={space === s.id ? 'page' : undefined}
                className={`rounded-lg px-4 py-1.5 text-left transition ${
                  space === s.id ? 'bg-brass/15 text-brass shadow-[inset_0_-2px_0_var(--color-brass)]' : 'text-bone/70 hover:bg-bone/5 hover:text-bone'
                }`}
              >
                <span className="block text-base leading-tight">{t(s.name)}</span>
                <span className="block text-xs opacity-70">{t(s.about)}</span>
              </button>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowIssues((v) => !v)}
              aria-expanded={showIssues}
              className={`rounded-full border px-3 py-1 text-sm ${
                problems === 0 ? 'border-verdigris/50 text-verdigris' : 'border-ember bg-ember/15 text-ember'
              }`}
            >
              {problems === 0 ? t('✓ Chapter is playable') : t(problems === 1 ? '{n} thing to fix' : '{n} things to fix', { n: problems })}
            </button>
            <span className={`text-xs ${status ? (status.ok ? 'text-verdigris' : 'text-ember') : 'text-brass'}`}>
              {status ? (status.ok ? t('Saved') : t('Not saved: {error}', { error: status.error })) : dirty ? t('Not saved') : ''}
            </span>
            <Button onClick={() => void save()} disabled={!dirty}>
              {t('Save')}
            </Button>
            <div className="flex gap-1" role="group" aria-label={t('Interface language')}>
              {LANGS.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={lang === l}
                  onClick={() => setLang(l)}
                  className={`rounded-full border px-2.5 py-1 text-xs transition active:scale-95 ${
                    lang === l ? 'border-brass bg-brass/15 text-brass' : 'border-bone/25 text-bone/70 hover:border-brass hover:text-brass'
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
        {showIssues && (
          <div className="mx-auto max-w-7xl px-6 pb-3">
            <div className="panel flex flex-col gap-2 p-4 text-sm">
              {'fatal' in report && <p className="text-ember">{t('The game cannot read the chapter: {fatal}', { fatal: report.fatal })}</p>}
              {'issues' in report && report.issues.length === 0 && (
                <p className="text-verdigris">{t('Every night can be played, with up to four tries each.')}</p>
              )}
              {'issues' in report &&
                report.issues.map((issue, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setSelected(issue.stepId);
                      setSpace('story');
                      setShowIssues(false);
                    }}
                    className="card flex items-center gap-3 px-3 py-2 text-left"
                  >
                    <span className="shrink-0 text-ember">{t('Night {n}', { n: issue.stepId })}</span>
                    <span className="flex-1">{issue.message}</span>
                    <span className="text-brass">{t('Go there →')}</span>
                  </button>
                ))}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-5 px-6 py-6">
        {welcome && (
          <section className="panel flex flex-wrap items-center gap-x-8 gap-y-3 p-5">
            <div className="mr-auto">
              <h2 className="text-lg text-brass">{t('Where to start')}</h2>
              <p className="text-sm text-bone/65">{t('A chapter is built in this order. You can come back to any step at any time.')}</p>
            </div>
            {(
              [
                ['language', '1. Draw the radicals', 'the building blocks of the writing'],
                ['language', '2. Build the words', 'one or two radicals each'],
                ['story', '3. Tell the nights', 'what each one is about'],
              ] as const
            ).map(([to, title, about]) => (
              <button key={title} type="button" onClick={() => setSpace(to)} className="card px-4 py-2 text-left">
                <span className="block text-sm text-bone">{t(title)}</span>
                <span className="block text-xs text-bone/55">{t(about)}</span>
              </button>
            ))}
            <Button quiet onClick={closeWelcome}>
              {t('Got it')}
            </Button>
          </section>
        )}

        {space === 'story' && <Story chapter={chapter} update={update} selected={selected} onSelect={setSelected} />}
        {space === 'language' && <Language chapter={chapter} update={update} />}
        {space === 'rules' && <Rules chapter={chapter} update={update} />}
      </main>
    </div>
  );
};
