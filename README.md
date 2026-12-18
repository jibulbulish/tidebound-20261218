# Tidebound — Duel for the Drowned Crown

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/jibulbulish/tidebound-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/jibulbulish/tidebound-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A make.fun entry. **Tidebound** is a complete browser card duel against the Drowned King:
one shared tide track decides whose court rules — push it to +3 and his hand lies open,
hold it at +6 and your cards strike +2, let it fall and he reads your hand instead.
Four suits (Ember strikes, Tide moves the water, Thorn guards and poisons, Star bends luck),
a 30-card deck, Surge combos for playing two cards of one suit, synthesized WebAudio sound,
mouse and keyboard play, and title / victory / defeat screens.

Play it by opening `game/index.html` in a desktop browser (serve the folder over HTTP so the
ES modules load). `main.ts` (Node 22, standard library only) hands in `game/`,
`screenshots/` and `dossier.json` built with the vendored `vendor/makefun-game.ts`.
