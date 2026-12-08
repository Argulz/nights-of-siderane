import { stepAt } from './chapter';
import { rng } from './rng';
import { toEnglish, toGlyphs } from './sentence';
import type { Chapter, Idea, Mark, Scene, StepType, Word } from './types';

export type Example = { idea: Idea; glyphs: string[]; english: string[] };

export type Puzzle = {
  stepId: number;
  attempt: number;
  direction: 'read' | 'write';
  situation?: string;
  scene?: Scene;
  /** The night's own picture, as SVG source: shown instead of the scene. */
  art?: string;
  examples: Example[];
  /** 'read': word ids to draw; 'write': English tokens. */
  prompt: string[];
  /**
   * 'read': English tokens; 'write': word ids. The whole language, the same bag every night: it
   * must never point at tonight's sentence.
   */
  tiles: string[];
  /** The longest line a player may write. The same every night, so it says nothing either. */
  room: number;
  /** How many bells the night lasts: every spoken try, or asked repeat, rings one. */
  bells: number;
  answer: string[];
  target: Idea;
};

/** How brightly the Rosette answers a guess: dark, faint, bright, or the full blaze of a right reading. */
export type Glow = 0 | 1 | 2 | 3;

export const MAX_LINE = 7;

/** A trial is the tensest night: fewer bells before dawn. */
export const BELLS: Record<StepType, number> = { walk: 7, encounter: 7, trial: 5 };

/** What the client may see before the player has finished. */
export type PublicPuzzle = Omit<Puzzle, 'answer' | 'target'>;

const MARKS: readonly Mark[] = ['pluralSubject', 'pluralObject', 'negation', 'that'];

const slots = (i: Idea): string[] => [i.subject, i.verb, i.object ?? ''];
const marksKey = (i: Idea): string => [...i.marks].sort().join('+');
const key = (i: Idea): string => [...slots(i), marksKey(i)].join('|');
// Marks are prefixed so the rule "that" never collides with a word id.
const elements = (i: Idea): string[] => [
  i.subject,
  i.verb,
  ...(i.object === undefined ? [] : [i.object]),
  ...i.marks.map((m) => `mark:${m}`),
];
const elementOf = (c: Chapter, id: string): string =>
  c.words.some((w) => w.id === id && w.kind !== 'marker') ? id : `mark:${id}`;

const pick = <T>(items: T[], rand: () => number): T | undefined =>
  items[Math.floor(rand() * items.length)];

/** Every sentence that can be said with what is known, respecting who can do what. */
const allIdeas = (c: Chapter, known: Set<string>): Idea[] => {
  const nouns = c.words.filter((w) => w.kind === 'noun' && known.has(w.id));
  const fits = (w: Word, categories: string[]) =>
    w.category !== undefined && categories.includes(w.category);
  // a mark needs its rule: a marker word may share the id "that" without the rule existing
  const usable = MARKS.filter((m) => known.has(m) && c.rules.some((r) => r.id === m));
  const out: Idea[] = [];
  for (const verb of c.words.filter((w) => w.kind === 'verb' && known.has(w.id))) {
    for (const subject of nouns.filter((n) => fits(n, verb.subjects ?? []))) {
      const objects = verb.objects
        ? nouns.filter((n) => n.id !== subject.id && fits(n, verb.objects ?? [])).map((n) => n.id)
        : [undefined];
      for (const object of objects) {
        const marks = usable.filter((m) => m !== 'pluralObject' || object !== undefined);
        for (let bits = 0; bits < 1 << marks.length; bits++) {
          const idea: Idea = {
            subject: subject.id,
            verb: verb.id,
            marks: marks.filter((_, i) => ((bits >> i) & 1) === 1),
          };
          if (object !== undefined) idea.object = object;
          out.push(idea);
        }
      }
    }
  }
  return out;
};

/** A random sayable sentence, containing `mustUse` (a word or rule id) when given. */
export const generateIdea = (
  c: Chapter,
  known: Set<string>,
  rand: () => number,
  mustUse?: string
): Idea => {
  const wanted = mustUse === undefined ? undefined : elementOf(c, mustUse);
  const idea = pick(
    allIdeas(c, known).filter((i) => wanted === undefined || elements(i).includes(wanted)),
    rand
  );
  if (!idea) throw new Error(`No sentence can use ${mustUse ?? 'the known words'}`);
  return idea;
};

const exampleOf = (idea: Idea, c: Chapter): Example => ({
  idea,
  glyphs: toGlyphs(idea, c),
  english: toEnglish(idea, c),
});

/** Every word and every rule: the city speaks its whole language from the first night. */
const everything = (c: Chapter): Set<string> => new Set([...c.words.map((w) => w.id), ...c.rules.map((r) => r.id)]);

/** How many marks a night's sentence carries: none on the first, one more every second night. */
export const marksAt = (stepId: number): number => Math.min(MARKS.length, Math.floor(stepId / 2));

/**
 * The sentences of a night, with exactly its number of marks. A language with fewer rules than
 * that gives its fullest sentences instead.
 */
const sayable = (c: Chapter, stepId: number): Idea[] => {
  const all = allIdeas(c, everything(c));
  for (let n = marksAt(stepId); n >= 0; n--) {
    const ideas = all.filter((i) => i.marks.length === n);
    if (ideas.length > 0) return ideas;
  }
  return [];
};

/** Seeds of a later round get its number, so every round draws new lines; round 0 keeps the old seeds. */
const roundTag = (round: number): string => (round > 0 ? `:r${round}` : '');

/** The sentence to find on a step and attempt: the authored one first, then a drawn one. */
export const targetOf = (c: Chapter, stepId: number, attempt: number, round = 0): Idea => {
  const authored = stepAt(c, stepId).idea;
  if (authored !== undefined && attempt === 1 && round === 0) return authored;
  const subject = stepAt(c, stepId).novelty;
  const all = sayable(c, stepId);
  const about = subject === undefined ? all : all.filter((i) => elements(i).includes(elementOf(c, subject.id)));
  // a subject that cannot carry the night's marks gives way rather than break the night
  const ideas = about.length > 0 ? about : all;
  const others = ideas.filter((i) => authored === undefined || key(i) !== key(authored));
  const target = pick(others.length > 0 ? others : ideas, rng(`${c.id}:${stepId}:${attempt}${roundTag(round)}:target`));
  if (!target) throw new Error(`No sentence can be drawn for step ${stepId} attempt ${attempt}`);
  return target;
};

/**
 * The first night alone shows one translated line, sharing a single sign with tonight's: a door
 * in, not a key. After that the players read with what they learned themselves.
 */
const doorOf = (c: Chapter, stepId: number, target: Idea, rand: () => number): Idea[] => {
  if (stepId !== 1) return [];
  const signs = new Set(toGlyphs(target, c));
  const radicalsOf = (ids: string[]): string[] =>
    ids.flatMap((id) => c.words.find((w) => w.id === id)?.radicals ?? []);
  const targetRadicals = new Set(radicalsOf([...signs]));
  const once = sayable(c, stepId).flatMap((idea) => {
    const own = [...new Set(toGlyphs(idea, c))];
    const shared = own.filter((g) => signs.has(g));
    return shared.length === 1 && key(idea) !== key(target) ? [{ idea, others: own.filter((g) => !signs.has(g)) }] : [];
  });
  // the other signs should not give tonight's parts away either
  const clean = once.filter((x) => !radicalsOf(x.others).some((r) => targetRadicals.has(r)));
  const door = pick(clean.length > 0 ? clean : once, rand);
  return door ? [door.idea] : [];
};

const nounTile = (w: Word, plural: boolean): string => `the ${plural ? (w.enAlt ?? w.en) : w.en}`;
const verbTile = (w: Word): string => w.enAlt ?? w.en;
const markOf = (c: Chapter, w: Word): Mark | undefined =>
  MARKS.find((m) => c.rules.find((r) => r.id === m)?.marker === w.id);

const isPlural = (m: Mark | undefined): boolean => m === 'pluralSubject' || m === 'pluralObject';

/** Every tile of the language, in a fixed order. */
const bagOf = (c: Chapter, direction: Puzzle['direction']): string[] =>
  direction === 'write'
    ? c.words.map((w) => w.id).sort()
    : [
        ...new Set(
          c.words.flatMap((w) =>
            w.kind === 'noun'
              ? [nounTile(w, false), nounTile(w, true)]
              : w.kind === 'verb'
                ? [verbTile(w)]
                : isPlural(markOf(c, w))
                  ? [] // in English the plural is in the noun tile itself
                  : [w.en]
          )
        ),
      ].sort();

/** A reading word for word: who, the marks, the bare verb, what. Not polished English: a gloss. */
const glossOf = (i: Idea, c: Chapter): string[] => {
  const word = (id: string): Word => {
    const w = c.words.find((x) => x.id === id);
    if (!w) throw new Error(`Unknown word ${id}`);
    return w;
  };
  const marker = (m: Mark): string[] =>
    i.marks.includes(m) ? [word(c.rules.find((r) => r.id === m)?.marker ?? '').en] : [];
  return [
    nounTile(word(i.subject), i.marks.includes('pluralSubject')),
    ...marker('that'),
    ...marker('negation'),
    verbTile(word(i.verb)),
    ...(i.object === undefined ? [] : [nounTile(word(i.object), i.marks.includes('pluralObject'))]),
  ];
};

/** How many tiles of `a` are also in `b`, each tile of `b` used once. */
const overlap = (a: string[], b: string[]): number => {
  const left = [...b];
  return a.filter((t) => {
    const at = left.indexOf(t);
    if (at < 0) return false;
    left.splice(at, 1);
    return true;
  }).length;
};

/** The longest run of tiles found in both lines in the same order, gaps allowed. */
const inOrder = (a: string[], b: string[]): number => {
  const row = new Array<number>(b.length + 1).fill(0);
  for (const x of a) {
    let diagonal = 0;
    b.forEach((y, j) => {
      const above = row[j + 1] ?? 0;
      row[j + 1] = x === y ? diagonal + 1 : Math.max(above, row[j] ?? 0);
      diagonal = above;
    });
  }
  return row[b.length] ?? 0;
};

const isRight = (p: Puzzle, line: string[]): boolean => line.join('|') === p.answer.join('|');

/**
 * The Rosette: how many of the right words the line holds, lowered by every wrong one, so a line
 * stuffed with guesses stays dark. It never says which.
 */
export const glowOf = (p: Puzzle, line: string[]): Glow => {
  if (isRight(p, line)) return 3;
  const common = overlap(line, p.answer);
  const nearness = common / (line.length + p.answer.length - common);
  return nearness >= 0.6 ? 2 : nearness >= 0.25 ? 1 : 0;
};

/** The lamp: whether the right words of the line stand in the right order. Dark until two are found. */
export const orderOf = (p: Puzzle, line: string[]): Glow => {
  if (isRight(p, line)) return 3;
  const found = overlap(line, p.answer);
  if (found < 2) return 0;
  const kept = inOrder(line, p.answer) / found;
  return kept === 1 ? 2 : kept >= 0.5 ? 1 : 0;
};

/**
 * Whether a line lights the road: most of the words found, and some of them in order. Exact
 * readings would be too rare for a community to move on, so a close one counts too.
 */
export const lightsRoad = (p: Puzzle, line: string[]): boolean => glowOf(p, line) >= 2 && orderOf(p, line) >= 1;

/** The puzzle of one step and attempt. Seeded, so identical for every player. */
export const buildPuzzle = (c: Chapter, stepId: number, attempt: number, round = 0): Puzzle => {
  const step = stepAt(c, stepId);
  const rand = rng(`${c.id}:${stepId}:${attempt}${roundTag(round)}`);
  const direction = step.type === 'trial' ? 'write' : 'read';
  const target = targetOf(c, stepId, attempt, round);
  const puzzle: Puzzle = {
    stepId,
    attempt,
    direction,
    examples: doorOf(c, stepId, target, rand).map((i) => exampleOf(i, c)),
    prompt: direction === 'read' ? toGlyphs(target, c) : toEnglish(target, c),
    tiles: bagOf(c, direction),
    room: MAX_LINE,
    bells: BELLS[step.type],
    answer: direction === 'read' ? glossOf(target, c) : toGlyphs(target, c),
    target,
  };
  if (step.situation !== undefined) puzzle.situation = step.situation;
  if (step.scene !== undefined) puzzle.scene = step.scene;
  if (step.art !== undefined) puzzle.art = step.art;
  return puzzle;
};
