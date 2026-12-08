import { ORDERS, SCENES, SIDES } from './types';
import type {
  Arrangement,
  Chapter,
  Idea,
  Mark,
  Novelty,
  Radical,
  Rule,
  RuleId,
  Step,
  StepType,
  Word,
  WordKind,
} from './types';

type Rec = Record<string, unknown>;

const fail = (message: string): never => {
  throw new Error(`Invalid chapter: ${message}`);
};

const rec = (x: unknown, where: string): Rec => {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return fail(`${where} must be an object`);
  return Object.fromEntries(Object.entries(x));
};
const arr = (x: unknown, where: string): unknown[] =>
  Array.isArray(x) ? x : fail(`${where} must be a list`);
const str = (x: unknown, where: string): string =>
  typeof x === 'string' && x !== '' ? x : fail(`${where} must be a non-empty text`);
const num = (x: unknown, where: string): number =>
  typeof x === 'number' && Number.isFinite(x) ? x : fail(`${where} must be a number`);
const strs = (x: unknown, where: string): string[] =>
  arr(x, where).map((v, i) => str(v, `${where}[${i}]`));

const oneOf = <T extends string>(options: readonly T[], x: unknown, where: string): T => {
  const found = options.find((o) => o === x);
  return found ?? fail(`${where} must be one of ${options.join(', ')} (got ${String(x)})`);
};

const KINDS: readonly WordKind[] = ['noun', 'verb', 'marker'];
const ARRANGEMENTS: readonly Arrangement[] = ['stack', 'beside', 'enclose'];
const MARKS: readonly Mark[] = ['pluralSubject', 'pluralObject', 'negation', 'that'];
const RULES: readonly RuleId[] = ['order', ...MARKS, 'past'];
const STEP_TYPES: readonly StepType[] = ['walk', 'encounter', 'trial'];

const parseRadical = (x: unknown, i: number): Radical => {
  const r = rec(x, `radicals[${i}]`);
  const id = str(r.id, `radicals[${i}].id`);
  return { id, meaning: str(r.meaning, `radical ${id}.meaning`), path: str(r.path, `radical ${id}.path`) };
};

const parseWord = (x: unknown, i: number, radicalIds: Set<string>): Word => {
  const w = rec(x, `words[${i}]`);
  const id = str(w.id, `words[${i}].id`);
  const kind = oneOf(KINDS, w.kind, `word ${id}.kind`);
  const radicals = strs(w.radicals, `word ${id}.radicals`);
  if (radicals.length < 1 || radicals.length > 2) fail(`word ${id} needs one or two radicals`);
  for (const r of radicals) if (!radicalIds.has(r)) fail(`word ${id} uses unknown radical ${r}`);
  const word: Word = { id, kind, en: str(w.en, `word ${id}.en`), radicals };
  if (radicals.length === 2) {
    if (w.arrangement === undefined) fail(`word ${id} has two radicals and needs an arrangement`);
    word.arrangement = oneOf(ARRANGEMENTS, w.arrangement, `word ${id}.arrangement`);
  }
  if (kind !== 'marker') word.enAlt = str(w.enAlt, `word ${id}.enAlt`);
  if (kind === 'noun') word.category = str(w.category, `word ${id}.category`);
  if (kind === 'verb') {
    word.subjects = strs(w.subjects, `word ${id}.subjects`);
    if (word.subjects.length === 0) fail(`word ${id} accepts no subject`);
    if (w.objects !== undefined) word.objects = strs(w.objects, `word ${id}.objects`);
  }
  return word;
};

const parseIdea = (x: unknown, where: string, words: Map<string, Word>): Idea => {
  const d = rec(x, `${where}.idea`);
  const pick = (value: unknown, role: string, kind: WordKind): string => {
    const id = str(value, `${where}.idea.${role}`);
    if (words.get(id)?.kind !== kind) fail(`${where} idea ${role}: ${id} is not a known ${kind}`);
    return id;
  };
  const idea: Idea = {
    subject: pick(d.subject, 'subject', 'noun'),
    verb: pick(d.verb, 'verb', 'verb'),
    marks: arr(d.marks ?? [], `${where}.idea.marks`).map((m) => oneOf(MARKS, m, `${where} idea mark`)),
  };
  if (d.object !== undefined) idea.object = pick(d.object, 'object', 'noun');
  return idea;
};

/** The longest picture a night may carry: it travels to every player's phone with the night. */
export const ART_LIMIT = 20_000;

// A pasted picture is shown as an image, where no script runs; refusing scripts here too keeps the
// chapter file clean for any other use of it.
const artOf = (source: string, where: string): string => {
  const art = source.trim();
  if (!/^<svg[\s>]/i.test(art) || !/<\/svg>$/i.test(art)) fail(`${where}: the picture must be SVG code, from <svg to </svg>`);
  if (art.length > ART_LIMIT) fail(`${where}: the picture is too heavy (${art.length} characters, ${ART_LIMIT} at most)`);
  if (/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(art)) fail(`${where}: the picture must not contain scripts`);
  return art;
};

const parseStep = (x: unknown, i: number, words: Map<string, Word>, ruleIds: Set<string>): Step => {
  const s = rec(x, `steps[${i}]`);
  const id = num(s.id, `steps[${i}].id`);
  if (id !== i + 1) fail(`step ids must run 1..n in order (found ${id} at position ${i + 1})`);
  const where = `step ${id}`;
  const type = oneOf(STEP_TYPES, s.type, `${where}.type`);
  const step: Step = { id, type };
  if (s.scene !== undefined) step.scene = oneOf(SCENES, s.scene, `${where}.scene`);
  if (s.art !== undefined) step.art = artOf(str(s.art, `${where}.art`), where);
  // the night's subject: a word (or rule) its sentence must hold, so the sentence belongs to the scene
  if (s.novelty !== undefined) {
    const n = rec(s.novelty, `${where}.novelty`);
    const novelty: Novelty = {
      kind: oneOf(['word', 'rule'] as const, n.kind, `${where}.novelty.kind`),
      id: str(n.id, `${where}.novelty.id`),
    };
    const known = novelty.kind === 'word' ? words.has(novelty.id) : ruleIds.has(novelty.id);
    if (!known) fail(`${where} introduces unknown ${novelty.kind} ${novelty.id}`);
    step.novelty = novelty;
  }
  // a walk may go without a line of story, the game then shows a generic one; a meeting or a trial may not
  if (s.situation !== undefined) step.situation = str(s.situation, `${where}.situation`);
  else if (type !== 'walk') fail(`${where} is a ${type} and needs a situation`);
  if (s.idea !== undefined) step.idea = parseIdea(s.idea, where, words);
  if (s.gift !== undefined) step.gift = str(s.gift, `${where}.gift`);
  return step;
};

const unique = (ids: string[], what: string): Set<string> => {
  const set = new Set(ids);
  if (set.size !== ids.length) fail(`duplicate ${what} id`);
  return set;
};

/** Validates raw JSON and returns a typed chapter. Throws an Error naming the faulty element. */
export const parseChapter = (json: unknown): Chapter => {
  const c = rec(json, 'chapter');
  const radicals = arr(c.radicals, 'radicals').map(parseRadical);
  const radicalIds = unique(radicals.map((r) => r.id), 'radical');
  const words = arr(c.words, 'words').map((w, i) => parseWord(w, i, radicalIds));
  unique(words.map((w) => w.id), 'word');
  const wordMap = new Map(words.map((w) => [w.id, w]));

  const rules = arr(c.rules, 'rules').map((x, i): Rule => {
    const r = rec(x, `rules[${i}]`);
    const id = oneOf(RULES, r.id, `rules[${i}].id`);
    const rule: Rule = { id };
    if (r.marker === undefined) {
      if (id === 'negation' || id === 'that' || id === 'past') fail(`rule ${id} needs a marker`);
    } else {
      const marker = str(r.marker, `rule ${id}.marker`);
      if (wordMap.get(marker)?.kind !== 'marker') fail(`rule ${id} marker ${marker} is not a marker word`);
      rule.marker = marker;
    }
    if (r.side !== undefined) {
      if (rule.marker === undefined) fail(`rule ${id} has a side but no marker to place`);
      rule.side = oneOf(SIDES, r.side, `rule ${id}.side`);
    }
    if (r.pattern !== undefined) {
      if (id !== 'order') fail(`only the order rule takes a pattern (found on ${id})`);
      rule.pattern = oneOf(ORDERS, r.pattern, 'rule order.pattern');
    }
    return rule;
  });
  const ruleIds = unique(rules.map((r) => r.id), 'rule');

  const initial = strs(c.initial, 'initial');
  for (const id of initial) {
    if (!wordMap.has(id) && !ruleIds.has(id)) fail(`initial names unknown word or rule ${id}`);
  }

  const t = rec(c.thresholds, 'thresholds');
  const sc = rec(c.smallCommunity, 'smallCommunity');
  return {
    id: str(c.id, 'id'),
    radicals,
    words,
    rules,
    initial,
    steps: arr(c.steps, 'steps').map((s, i) => parseStep(s, i, wordMap, ruleIds)),
    thresholds: {
      walk: num(t.walk, 'thresholds.walk'),
      encounter: num(t.encounter, 'thresholds.encounter'),
      trial: num(t.trial, 'thresholds.trial'),
    },
    smallCommunity: {
      maxPlayers: num(sc.maxPlayers, 'smallCommunity.maxPlayers'),
      minSolvers: num(sc.minSolvers, 'smallCommunity.minSolvers'),
    },
    notebookScore: num(c.notebookScore, 'notebookScore'),
  };
};

/** Word and rule ids the community may meet at this step: initial ones plus novelties so far. */
export const availableAt = (c: Chapter, stepId: number): Set<string> => {
  const known = new Set(c.initial);
  for (const s of c.steps) if (s.id <= stepId && s.novelty) known.add(s.novelty.id);
  return known;
};

/** The authored step, or a free walk with no novelty beyond the last one. */
export const stepAt = (c: Chapter, stepId: number): Step =>
  c.steps.find((s) => s.id === stepId) ?? { id: stepId, type: 'walk' };
