# Nights of Siderane

A daily community puzzle on Reddit. A traveler falls into Siderane, a city that sleeps and dreams on its walls in a script of stars. Each night, one line of that script appears in a post: players read it word by word, and only two lights answer their tries. Nobody ever tells them what a sign means. The community works out the language together, in the comments and in a shared notebook.

Built with [Devvit Web](https://developers.reddit.com/) for Reddit's *Game of the Day* hackathon.

## How to play

1. **Open tonight's post**, `Night N in Siderane`, and press **Play tonight**. The first time, a short prologue tells the story: you fell into Siderane, and a stranger who fell before you left a lamp and a few journal pages.
2. **Look at the line of signs.** It is tonight's dream, written in the city's script. On the very first night, one line the stranger understood is shown with its meaning; it shares one sign with the dream.
3. **Build your reading.** Tap the English word tiles to write what you think the line says, word for word, as long or as short as you like. Tap a word in your reading to remove it.
4. **Press "Speak it".** A bell rings and two lights answer: the **Rosette** and your **lamp**. Each can stay dark, glow faintly or burn bright. What each one measures is for you to find out.
5. **Try again.** A night lasts **seven bells**: seven tries. Compare the lights from one try to the next to work out which words belong, and where.
6. **At dawn**, the line fades. If you read it, the city murmurs it back to you. If you missed it, nobody tells you what it said.
7. **Share your tries** in the night's results thread: the length of each try and how the lights answered, never the words. Read what the others found.
8. **Open the Notebook** tab to propose a meaning for a sign, and vote in the pinned Notebook post for the readings you trust. The game never confirms them.
9. **Come back tomorrow.** Every day at 13:00 UTC the night closes and a new post appears.

Two demo posts on the subreddit let you try a walk and the trial at any time, with no limit of tries and nothing recorded.

## The rules of the road

- **The road moves only together.** There is one road for the whole subreddit. A traveler lights the road with a perfect reading, or a close one (Rosette bright and lamp lit on the same try). If enough travelers light it, everyone moves on to the next night; otherwise *the dream returns*: the same night comes back with a new line.
- **How many is enough.** 40% of the night's players on a walk, 55% on an encounter, 65% on the trial. While fewer than 20 players take part in a night, 2 travelers are enough.
- **A new dream every night.** No line is written in advance: each night's sentence is drawn from everything the language can say, the same one for every player.
- **Three kinds of nights.** Walks (read an inscription), encounters (a character's words fade after a few seconds; asking them to repeat costs a bell; understanding them earns a page of the story) and the trial (write the line in the city's script, with five bells, while a gauge shows how many travelers have lit the gate).
- **Harder each night.** Night 1 holds no grammar marks; one more mark (plural, negation, *that*) is required every second night, up to four.
- **The story loops.** After the tenth night the Rosette opens, the reader leaves the lamp behind, and a new traveler falls into a new round with new lines.
- **Also:** past nights can be replayed freely, and a streak counts the nights you played in a row.

## The language

The chapter is one JSON file, `src/shared/content/chapter.json`: radicals (drawn strokes, each carrying one idea), words written with one radical or two combined (stacked, side by side, or one enclosing the other), grammar rules (word order, plural, negation, *that*, each a sign of its own placed before or after its word), and the nights (scene, story line, subject word). Sentences are drawn by a seeded generator, so every player gets the same line on the same night.

## The chapter workshop (admin only)

The language, the story and the rules are edited in a separate tool for the person who runs the game. Players never see it, and it is not part of the app sent to Reddit:

```
npm run editor
```

It has three spaces: the language (draw radicals, build words), the game rules (word order, grammar marks, how many travelers the road asks for) and the story (the nights, one by one, with a preview of what the player will see). Each night uses one of ten drawn scenes, or an illustration of your own pasted as SVG code (360 by 120, 20,000 characters at most; animations written inside the SVG play, scripts are refused). A checker replays every night with the game's own engine and refuses to save a chapter the game could not load. The interface is in English and French.

## Project layout

- `src/shared/engine`: the language engine (parsing, sentence generation, grading, the road's progress). Pure and tested.
- `src/server`: Devvit server (Hono): the game API, the notebook and sharing, the daily scheduler, the moderator menu.
- `src/client`: the post's splash card and the expanded game (React, Tailwind, hand-drawn SVG art).
- `editor`: the chapter workshop (local only).

## Commands

- `npm run local`: play locally against a mock server, any night with `?step=N&attempt=M`.
- `npm run dev`: playtest on a Reddit test subreddit.
- `npm run test`: unit tests.
- `npm run test:types` and `npm run lint`: types and lint.
- `npm run deploy`: upload a new version of the app.

## Moderator menu

- **Open tonight's post**: opens the current night's post by hand, if the scheduler ever missed it.
- **Post demo nights**: posts a walk and the trial as demo posts, replayable outside the real road.
