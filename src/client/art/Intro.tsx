import { useState } from 'react';
import type { ReactNode } from 'react';
import { Traveler, Vignette } from './Scenes';
import { RosetteMark, Skyline } from './Sky';

// a new key, so players who read the old story are told the new one once
const KEY = 'siderane-story-seen-journal';

export const storySeen = (): boolean => {
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return false; // storage can be blocked in the Reddit frame: the story is simply told again
  }
};

const remember = () => {
  try {
    window.localStorage.setItem(KEY, '1');
  } catch {
    // nothing to remember it with
  }
};

/** A figure falling through a ring of stars: how the traveler arrived. */
const Fall = () => (
  <svg viewBox="0 0 240 200" className="h-52 w-full" aria-hidden="true">
    <g fill="none" stroke="#c9a24b" strokeLinecap="round">
      <ellipse cx="120" cy="46" rx="84" ry="20" strokeWidth="1.4" opacity="0.8" />
      <ellipse cx="120" cy="46" rx="62" ry="13" strokeWidth="0.8" opacity="0.5" />
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i * Math.PI * 2) / 14;
        return <circle key={i} cx={120 + Math.cos(a) * 84} cy={46 + Math.sin(a) * 20} r="1.8" fill="#f3d98a" stroke="none" />;
      })}
    </g>
    <g stroke="#ede6d3" strokeWidth="0.9" opacity="0.4" strokeLinecap="round">
      <path className="streak" d="M84 60 V180 M108 66 V190 M150 60 V188 M172 64 V176" />
    </g>
    <g className="center-origin bob">
      <g transform="translate(92 86) rotate(24 26 46) scale(1.35)">
        <Traveler x={0} y={0} />
      </g>
    </g>
  </svg>
);

const City = () => (
  <div className="relative h-52 w-full">
    <Skyline className="absolute inset-x-0 bottom-0 h-full w-full" />
  </div>
);

const Rosette = () => (
  <div className="flex h-52 w-full items-center justify-center">
    <RosetteMark size={170} glow />
  </div>
);

/** The traveler's lamp above the seven bells of a night. */
const Bells = () => (
  <svg viewBox="0 0 240 200" className="h-52 w-full" aria-hidden="true">
    <g transform="translate(120 70) scale(3)">
      <g className="flicker">
      <path d="M-4 -10 H4 M0 -10 V-7" stroke="#c9a24b" strokeWidth="1.2" fill="none" />
      <path d="M-6 -7 H6 L5 8 H-5 Z" fill="#f3d98a" fillOpacity="0.85" stroke="#c9a24b" strokeWidth="1.2" />
      <path d="M-7 10 H7" stroke="#c9a24b" strokeWidth="1.2" />
      </g>
    </g>
    <g fill="none" stroke="#c9a24b" strokeWidth="1.4" strokeLinecap="round">
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${38 + i * 27} 168 q0 -16 9 -16 q9 0 9 16 Z M${47 + i * 27} 152 v-4`} opacity={0.5 + i * 0.07} />
      ))}
    </g>
  </svg>
);

/** The traveler wakes kneeling on the road, beside the lamp somebody left there. */
const Waking = () => (
  <svg viewBox="0 0 240 200" className="h-52 w-full" aria-hidden="true">
    <path d="M0 176 Q120 164 240 178" stroke="#c9a24b" strokeWidth="1" opacity="0.35" fill="none" />
    <Traveler x={52} y={66} scale={1.55} pose="kneel" />
    <g transform="translate(156 150) scale(2.4)">
      <g className="flicker">
        <path d="M-4 -10 H4 M0 -10 V-7" stroke="#c9a24b" strokeWidth="1.2" fill="none" />
        <path d="M-6 -7 H6 L5 8 H-5 Z" fill="#f3d98a" fillOpacity="0.85" stroke="#c9a24b" strokeWidth="1.2" />
        <path d="M-7 10 H7" stroke="#c9a24b" strokeWidth="1.2" />
      </g>
    </g>
    <path d="M176 168 l18 -5 l4 13 l-18 5 Z M180 171 l12 -3.4" fill="#ede6d3" stroke="#c9a24b" strokeWidth="0.6" opacity="0.85" />
  </svg>
);

type Page = { art: ReactNode; title: string; text: string; journal?: boolean };

const PAGES: Page[] = [
  {
    art: <Fall />,
    title: 'You were walking home.',
    text: 'Then the ground opened like a ring of stars, and you fell through the night.',
  },
  {
    art: <Waking />,
    title: 'You wake on a cold road.',
    text: 'Below, a city of dark towers sleeps under the stars. Beside you lies a lamp, still warm, and a few pages tied to it in a stranger’s hand.',
  },
  {
    art: <City />,
    title: 'The first page',
    journal: true,
    text: 'I think the city is asleep. What it writes on its walls changes every night, never the same line twice. Dreams, maybe. I cannot read a word of them yet.',
  },
  {
    art: <Rosette />,
    title: 'The second page',
    journal: true,
    text: 'There is a great astrolabe at the heart of the city. I call it the Rosette. When I say the city’s words aloud, it shines. This lamp does too, but not for the same reason, and I never understood why. If anything can send us home, it is the Rosette.',
  },
  {
    art: <Bells />,
    title: 'The last page',
    journal: true,
    text: 'A night lasts seven bells. At dawn the marks fade, and nobody ever told me what they meant. I scratched the only line I understood beneath the milestone. If you are reading this, you fell too. Find the others.',
  },
  {
    art: (
      <div className="flex h-52 w-full items-center">
        <div className="w-full">
          <Vignette type="walk" scene="milestone" />
        </div>
      </div>
    ),
    title: 'Your first night.',
    text: 'You fold the pages and lift the lamp. A little way down the road, a milestone shimmers: the city is dreaming on it. You bring the light close, and begin to read.',
  },
];

/** The story, told once in a few pictures before the first night. */
export const Intro = ({ onDone }: { onDone: () => void }) => {
  const [page, setPage] = useState(0);
  const current = PAGES[page];
  if (!current) return null;
  const last = page === PAGES.length - 1;

  const next = () => {
    if (!last) {
      setPage(page + 1);
      return;
    }
    remember();
    onDone();
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col items-center justify-center gap-6 px-7 py-8 text-center">
      <div key={`art-${page}`} className="fade-up w-full">
        {current.art}
      </div>
      <div key={`text-${page}`} className="fade-up flex min-h-36 flex-col gap-3" style={{ animationDelay: '0.15s' }}>
        {current.journal ? (
          // the stranger's pages: paper, a slanted hand, words of someone who only guessed
          <div className="-rotate-1 rounded-sm bg-bone/90 px-5 py-4 text-left text-night shadow-[0_4px_18px_rgb(0_0_0/0.45)]">
            <h1 className="text-sm uppercase tracking-widest text-night/55">{current.title}</h1>
            <p className="mt-2 text-lg italic leading-relaxed">{current.text}</p>
          </div>
        ) : (
          <>
            <h1 className="text-2xl text-brass">{current.title}</h1>
            <p className="text-lg leading-relaxed text-bone/90">{current.text}</p>
          </>
        )}
      </div>
      <div className="flex items-center gap-2" aria-label={`Page ${page + 1} of ${PAGES.length}`}>
        {PAGES.map((_, i) => (
          <span key={i} className={`h-1.5 rounded-full ${i === page ? 'w-6 bg-brass' : 'w-1.5 bg-bone/30'}`} />
        ))}
      </div>
      <button
        type="button"
        onClick={next}
        className="sheen rounded-full bg-brass px-10 py-2.5 text-lg font-semibold text-night transition-transform active:scale-95"
      >
        {last ? 'Begin the first night' : 'Continue'}
      </button>
    </main>
  );
};
