import { useSyncExternalStore } from 'react';

export type Lang = 'en' | 'fr';
export const LANGS: Lang[] = ['en', 'fr'];

const KEY = 'siderane-editor-lang';

/** French for every English text of the editor, keyed by the exact English. `{name}` marks a value. */
const FR: Record<string, string> = {
  // App
  'Siderane — chapter editor': 'Siderane — éditeur de chapitre',
  'The story': 'L’histoire',
  'The nights, one by one': 'Les nuits, une par une',
  'The language': 'La langue',
  'Radicals and words': 'Les signes et les mots',
  'The game rules': 'Les règles du jeu',
  'Grammar and success': 'La grammaire et la réussite',
  'The chapter file cannot be opened: {failure}. Fix it by hand, then reload.':
    'Le fichier du chapitre ne peut pas être ouvert : {failure}. Corrige-le à la main, puis recharge.',
  'Opening the chapter…': 'Ouverture du chapitre…',
  'Not saved: {error}': 'Non enregistré : {error}',
  Saved: 'Enregistré',
  'Not saved': 'Non enregistré',
  Save: 'Enregistrer',
  'Chapter workshop': 'Atelier du chapitre',
  'Workshop spaces': 'Espaces de l’atelier',
  'Interface language': 'Langue de l’interface',
  '✓ Chapter is playable': '✓ Chapitre jouable',
  '{n} thing to fix': '{n} chose à corriger',
  '{n} things to fix': '{n} choses à corriger',
  'The game cannot read the chapter: {fatal}': 'Le chapitre ne peut pas être lu par le jeu : {fatal}',
  'Every night can be played, with up to four tries each.': 'Toutes les nuits peuvent être jouées, jusqu’à quatre tentatives chacune.',
  'Night {n}': 'Nuit {n}',
  'Go there →': 'Y aller →',
  'Where to start': 'Par où commencer',
  'A chapter is built in this order. You can come back to any step at any time.':
    'Un chapitre se construit dans cet ordre. Tu peux revenir sur chaque étape à tout moment.',
  '1. Draw the radicals': '1. Dessine les signes',
  'the building blocks of the writing': 'les briques de l’écriture',
  '2. Build the words': '2. Compose les mots',
  'one or two radicals each': 'un ou deux signes chacun',
  '3. Tell the nights': '3. Raconte les nuits',
  'what each one is about': 'de quoi parle chacune',
  'Got it': 'J’ai compris',

  // DrawPad
  'Drawing grid': 'Grille de tracé',
  'Click another dot to draw a line to it.': 'Clique un autre point pour tirer un trait jusqu’à lui.',
  'Click a dot to start a new drawing. It will replace this one.': 'Clique un point pour commencer un nouveau dessin. Il remplacera celui-ci.',
  'Click a dot to start another line.': 'Clique un point pour commencer un autre trait.',
  'Lift the pencil': 'Lever le crayon',
  'Undo the last dot': 'Annuler le dernier point',

  // Language
  'a noun': 'un nom',
  'a verb': 'un verbe',
  'a grammar mark': 'un signe de grammaire',
  noun: 'nom',
  verb: 'verbe',
  mark: 'marque',
  'one above the other': 'l’un sur l’autre',
  'side by side': 'côte à côte',
  'one inside the other': 'l’un dans l’autre',
  none: 'aucun',
  'Which radicals is it written with?': 'Avec quels signes s’écrit-il ?',
  'One or two radicals. Two words that share a radical are cousins: players decipher them by comparing them.':
    'Un ou deux signes de base. Deux mots qui partagent un signe sont cousins : c’est en les comparant que les joueurs déchiffrent.',
  'First radical': 'Premier signe',
  'Second radical': 'Second signe',
  'How are the two radicals arranged?': 'Comment les deux signes sont-ils rangés ?',
  'How is it said in English?': 'Comment se dit-il en anglais ?',
  'This is what the player will tap to answer.': 'C’est ce que le joueur touchera pour répondre.',
  'With “he” (watches)': 'Avec « il » (watches)',
  'The word': 'Le mot',
  'Base form (watch)': 'Forme de base (watch)',
  Plural: 'Au pluriel',
  'Which family does it belong to?': 'À quelle famille appartient-il ?',
  'Families are for verbs: “watch” accepts a person as its subject, not a tower.':
    'Les familles servent aux verbes : « regarder » accepte une personne comme sujet, pas une tour.',
  'new family': 'nouvelle famille',
  'New family': 'Nouvelle famille',
  Create: 'Créer',
  'Who can do this action?': 'Qui peut faire cette action ?',
  'What can it act on?': 'Sur quoi peut-elle porter ?',
  'Tick nothing if the verb stands on its own, like “fall”.': 'Ne coche rien si le verbe se suffit à lui-même, comme « tomber ».',
  'Cannot delete “{id}”: it is still used in {uses}.': 'Impossible de supprimer « {id} » : il sert encore dans {uses}.',
  'Give the radical a name that does not exist yet.': 'Donne au signe un nom qui n’existe pas encore.',
  'Give the word a name that does not exist yet (and draw a radical first).':
    'Donne au mot un nom qui n’existe pas encore (et dessine d’abord un signe).',
  'The radicals': 'Les signes de base',
  'The building blocks of the writing. Keep them abstract: a radical that looks like what it means can be guessed without playing.':
    'Les briques de l’écriture. Garde-les abstraits : un signe qui ressemble à ce qu’il veut dire se devine sans jouer.',
  '{n} radicals': '{n} signes',
  'New radical: its name': 'Nouveau signe : son nom',
  'Create the radical': 'Créer le signe',
  'Its drawing': 'Son dessin',
  'What it means (for you only, never shown to the player)': 'Ce qu’il veut dire (pour toi seul, jamais montré au joueur)',
  'Words that contain it': 'Les mots qui le contiennent',
  'None yet.': 'Aucun pour l’instant.',
  'For curves: edit the path by hand': 'Pour les courbes : modifier le tracé à la main',
  'SVG path of the radical': 'Tracé SVG du signe',
  'Delete this radical': 'Supprimer ce signe',
  'The words': 'Les mots',
  'A word is written with one or two radicals. Click a word to edit it.': 'Un mot s’écrit avec un ou deux signes de base. Clique un mot pour le modifier.',
  'all · {n}': 'tous · {n}',
  'New word: it is…': 'Nouveau mot : c’est…',
  'Its English name': 'Son nom en anglais',
  'Create the word': 'Créer le mot',
  'Delete this word': 'Supprimer ce mot',

  // usesOf labels, translated where shown
  'word {id}': 'mot {id}',
  'rule {id}': 'règle {id}',
  'known from the start': 'connu au départ',
  'night {id}': 'nuit {id}',

  // ui: rule names
  'word order': 'l’ordre des mots',
  '“several” for the one who acts': '« plusieurs », pour celui qui agit',
  '“several” for what is acted on': '« plusieurs », pour ce qui subit',
  '“not”': '« ne … pas »',
  '“that”': '« qui »',
  'the past': 'le passé',

  // Rules
  'who · does · what': 'qui · fait · quoi',
  'who · what · does': 'qui · quoi · fait',
  'what · who · does': 'quoi · qui · fait',
  'what · does · who': 'quoi · fait · qui',
  'does · who · what': 'fait · qui · quoi',
  'does · what · who': 'fait · quoi · qui',
  'Say “several” for the one who acts': 'Dire « plusieurs », pour celui qui agit',
  'the men, the stars: a sign placed next to the noun': 'les hommes, les étoiles : un signe placé à côté du nom',
  'Say “several” for what is acted on': 'Dire « plusieurs », pour ce qui subit l’action',
  'the man watches the towers': 'l’homme regarde les tours',
  'Say “not”': 'Dire « ne … pas »',
  'a sign placed next to the verb': 'un signe placé à côté du verbe',
  'Say “that”': 'Dire « qui »',
  'the city that borders the sky: a sign placed next to the one who acts': 'la cité qui borde le ciel : un signe placé à côté de celui qui agit',
  'left of the noun': 'à gauche du nom',
  'right of the noun': 'à droite du nom',
  'left of the verb': 'à gauche du verbe',
  'right of the verb': 'à droite du verbe',
  'left of the one who acts': 'à gauche de celui qui agit',
  'right of the one who acts': 'à droite de celui qui agit',
  'Cannot remove {rule}: it is still used in {uses}.': 'Impossible d’enlever {rule} : c’est encore utilisé dans {uses}.',
  'First create a “grammar mark” in The language.': 'Crée d’abord un « signe de grammaire » dans La langue.',
  'How the language is written': 'Comment la langue s’écrit',
  'The further it strays from English, the harder a sentence is to guess without deciphering it.':
    'Plus elle s’éloigne de l’anglais, moins une phrase se devine sans la déchiffrer.',
  'In what order is a sentence written?': 'Dans quel ordre écrit-on une phrase ?',
  '“Who” acts, “does” the action, to “what”.': '« Qui » agit, « fait » l’action, sur « quoi ».',
  '(like English)': '(comme l’anglais)',
  Example: 'Exemple',
  'How?': 'Comment ?',
  'With which sign?': 'Avec quel signe ?',
  'the sign written twice': 'le signe écrit deux fois',
  'this sign, next to the noun': 'ce signe, à côté du nom',
  '+ a new sign': '+ un nouveau signe',
  'Where does it go?': 'Où se place-t-il ?',
  Without: 'Sans',
  With: 'Avec',
  'Redraw this sign here.': 'Redessine ce signe ici.',
  'It is also used to say {rules}: the drawing will change everywhere.': 'Il sert aussi à dire {rules} : le dessin changera partout.',
  and: 'et',
  'The English word the player will tap to translate it': 'Le mot anglais que le joueur touchera pour la traduire',
  'It is a full sign, the same size as the others: nothing gives it away as a grammar mark.':
    'C’est un signe à part entière, de la même taille que les autres : rien ne le désigne comme une marque.',
  'When does the traveler move on?': 'Quand le voyageur avance-t-il ?',
  'The traveler only moves on to the next night if enough players read the sentence or come close to it (Rosette bright and lamp lit on the same try). Otherwise the same night starts again the next day, with another sentence.':
    'Le voyageur ne passe à la nuit suivante que si assez de joueurs lisent la phrase ou s’en approchent (Rosette vive et lampe allumée sur le même essai). Sinon, la même nuit recommence le lendemain avec une autre phrase.',
  'A walk night is won if': 'Une nuit de marche est gagnée si',
  '% of players read it.': '% des joueurs la lisent.',
  'An encounter, if': 'Une rencontre, si',
  '% read it.': '% la lisent.',
  'A trial, if': 'Une épreuve, si',
  '% write it.': '% l’écrivent.',
  'While there are fewer than': 'Tant qu’il y a moins de',
  'players,': 'joueurs,',
  'successes are enough.': 'réussites suffisent.',
  'In the shared notebook, a sign’s meaning is accepted at': 'Dans le carnet commun, le sens d’un signe est retenu à partir de',

  // Sentence
  'This verb does not accept it: the check will flag it.': 'Ce verbe ne l’accepte pas : la vérification le signalera.',
  'Who acts?': 'Qui agit ?',
  several: 'plusieurs',
  'What does it do?': 'Que fait-il ?',
  not: 'ne … pas',
  'To what? (this verb takes no object)': 'À quoi ? (ce verbe n’a pas de complément)',
  'To what?': 'À quoi ?',
  nothing: 'rien',
  'Only the words already learned by this night are offered.': 'Seuls les mots déjà appris à cette nuit sont proposés.',

  // Story
  'A walk': 'Une marche',
  'The traveler finds an inscription: the player reads it.': 'Le voyageur trouve une inscription : le joueur la lit.',
  'An encounter': 'Une rencontre',
  'A character speaks to the traveler: the player reads what they say.': 'Un personnage parle au voyageur : le joueur lit ce qu’il dit.',
  'A trial': 'Une épreuve',
  'The player must write the sentence in signs instead of reading it.': 'Le joueur doit écrire la phrase en signes, au lieu de la lire.',
  'the milestone': 'la borne',
  'the arch': 'l’arche',
  'the tower': 'la tour',
  'the shutter': 'le volet',
  'the steps': 'les marches',
  'the painted wall': 'le mur peint',
  'the bench': 'le banc',
  'the lamplighter': 'l’allumeur',
  'the keeper': 'la gardienne',
  'the gate': 'la porte',
  'written sentence': 'phrase écrite',
  'at random': 'au hasard',
  'What the player will see': 'Ce que le joueur verra',
  'The right reading, word by word': 'La bonne lecture, mot à mot',
  'What must be written in signs': 'Ce qu’il faut écrire en signes',
  '✓ This night can be played': '✓ Cette nuit peut être jouée',
  'This night cannot be played yet: {error}': 'Cette nuit ne peut pas encore être jouée : {error}',
  'The traveler’s road': 'La route du voyageur',
  'One card per night, in the order players will live them. Click a night to tell it.':
    'Une carte par nuit, dans l’ordre où les joueurs les vivront. Clique une nuit pour la raconter.',
  'Add a night': 'Ajouter une nuit',
  'Or your own picture': 'Ou ta propre image',
  'Paste the SVG code of a picture: it replaces the scene for this night. Draw it 360 wide and 120 high, and keep what matters away from the edges: the frame trims them a little, differently on each screen. Animations written inside the SVG will play. {n} characters at most. Leave empty to keep the scene.':
    'Colle le code SVG d’une image : elle remplace la scène pour cette nuit. Dessine-la en 360 de large sur 120 de haut, et garde l’essentiel loin des bords : le cadre les rogne un peu, différemment selon l’écran. Les animations écrites dans le SVG seront jouées. {n} caractères au maximum. Laisse vide pour garder la scène.',
  'On a phone (390 wide): exactly this': 'Sur un téléphone (390 de large) : exactement ceci',
  'On a wide screen: exactly this': 'Sur un grand écran : exactement ceci',
  'SVG code of the picture': 'Code SVG de l’image',
  '← One night earlier': '← Une nuit plus tôt',
  'One night later →': 'Une nuit plus tard →',
  '+ Night right after': '+ Nuit juste après',
  'Delete this night': 'Supprimer cette nuit',
  'What happens this night?': 'Que se passe-t-il cette nuit ?',
  'What is the sentence about?': 'De quoi parle la phrase ?',
  'The subject: a word the sentence will always contain, tied to the scene. The rest is picked at random, with the night’s number of grammar marks.':
    'Le sujet : un mot que la phrase contiendra forcément, en lien avec l’image. Le reste est tiré au hasard, avec le nombre de marques de grammaire de la nuit.',
  'The sentence, written by hand (it replaces the random pick the first time):':
    'La phrase, écrite à la main (elle remplace le tirage la première fois) :',
  'Back to a random pick': 'Revenir au tirage au hasard',
  'Write the sentence myself': 'Écrire la phrase moi-même',
  'The situation shown to the player': 'Le récit affiché au joueur',
  'One or two sentences, in English, above the inscription.': 'Une ou deux phrases, en anglais, au-dessus de l’inscription.',
  'Situation of the night': 'Récit de la nuit',
  'The gift: what the character gives those who understood': 'Le cadeau : ce que le personnage donne à ceux qui l’ont compris',
  'A story page, in English, shown only to players who found the sentence. Leave empty to give nothing.':
    'Une page de l’histoire, en anglais, montrée seulement aux joueurs qui ont trouvé la phrase. Laisse vide pour ne rien donner.',
  'Character’s gift': 'Cadeau du personnage',
  'The night’s scene': 'L’image de la nuit',
};

const stored = (): Lang => {
  try {
    return window.localStorage.getItem(KEY) === 'fr' ? 'fr' : 'en';
  } catch {
    return 'en';
  }
};

let lang: Lang = typeof window === 'undefined' ? 'en' : stored();
const listeners = new Set<() => void>();

/** The English text in the current language, with each `{name}` replaced by its value. Unknown texts stay English. */
export const t = (en: string, values: Record<string, string | number> = {}): string =>
  (lang === 'fr' ? (FR[en] ?? en) : en).replace(/\{(\w+)\}/g, (all, name: string) => String(values[name] ?? all));

/** usesOf labels stay English for the code that filters them ('rule …', 'word …'); only their display is translated. */
export const tUse = (use: string): string => {
  const m = /^(word|rule|night) (.+)$/.exec(use);
  return m ? t(`${m[1]} {id}`, { id: m[2] ?? '' }) : t(use);
};

const showLang = () => {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.title = t('Siderane — chapter editor');
};
showLang();

/** Switches in place, without reloading: the editor may hold unsaved changes. */
export const setLang = (next: Lang) => {
  lang = next;
  try {
    window.localStorage.setItem(KEY, next);
  } catch {
    // storage blocked: the choice lasts until the page closes
  }
  showLang();
  for (const listener of listeners) listener();
};

/** The current language. App subscribes, so the whole editor re-renders with it. */
export const useLang = (): Lang =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => lang
  );
