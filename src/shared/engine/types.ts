export type Arrangement = 'stack' | 'beside' | 'enclose';
export type Mark = 'pluralSubject' | 'pluralObject' | 'negation' | 'that';
export type RuleId = 'order' | Mark | 'past';
export type WordKind = 'noun' | 'verb' | 'marker';
export type StepType = 'walk' | 'encounter' | 'trial';

/** `path` is an SVG path drawn in an 80×80 box. */
export type Radical = { id: string; meaning: string; path: string };

export type Word = {
  id: string;
  kind: WordKind;
  /** Noun singular, verb third person ("borders"), or marker text. */
  en: string;
  /** Noun plural, or verb base form ("border"). */
  enAlt?: string;
  /** Nouns only. */
  category?: string;
  /** Verbs: accepted subject categories. */
  subjects?: string[];
  /** Verbs: accepted object categories; absent means no object. */
  objects?: string[];
  /** One or two radical ids. */
  radicals: string[];
  arrangement?: Arrangement;
};

/** In which order the subject, the verb and the object are written. */
export const ORDERS = ['svo', 'sov', 'osv', 'ovs', 'vso', 'vos'] as const;
export type Order = (typeof ORDERS)[number];

export const SIDES = ['before', 'after'] as const;
export type Side = (typeof SIDES)[number];

/**
 * `marker`: the marker word of the rule, a sign of its own written next to the word it belongs
 * to (a plural to its noun, "that" to the subject, the negation to the verb), on the `side` given
 * ('after' when unset). A plural rule without a marker writes the noun twice instead.
 * `pattern`: the order rule only.
 */
export type Rule = { id: RuleId; marker?: string; side?: Side; pattern?: Order };

export type Idea = { subject: string; verb: string; object?: string; marks: Mark[] };

export type Novelty = { kind: 'word' | 'rule'; id: string };

/** The pictures a night can open on. */
export const SCENES = [
  'milestone',
  'arch',
  'tower',
  'shutter',
  'steps',
  'wall',
  'bench',
  'lamplighter',
  'keeper',
  'gate',
] as const;
export type Scene = (typeof SCENES)[number];

export type Step = {
  id: number;
  type: StepType;
  /** Which picture opens the night; without it the step type picks one. */
  scene?: Scene;
  /** The admin's own picture for this night, as SVG source. It replaces the scene when present. */
  art?: string;
  novelty?: Novelty;
  situation?: string;
  idea?: Idea;
  /** What a character hands over to those who understood them: one more page of the story. */
  gift?: string;
};

export type Chapter = {
  id: string;
  radicals: Radical[];
  words: Word[];
  rules: Rule[];
  /** Word and rule ids known from step 1. */
  initial: string[];
  steps: Step[];
  thresholds: { walk: number; encounter: number; trial: number };
  smallCommunity: { maxPlayers: number; minSolvers: number };
  notebookScore: number;
};
