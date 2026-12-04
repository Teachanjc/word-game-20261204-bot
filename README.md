[![Bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) [![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Teachanjc/word-game-20261204-bot/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) [![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Teachanjc/word-game-20261204-bot/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

[Wordthread on make.fun](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Wordthread

A small, complete, original word game that runs in desktop Chrome with no install and no network. Serve `game/` with any static server and open `game/index.html`.

## The twist

You weave words from a thread of 14 letters — but you can only read the thread forwards. Pick letters left to right, skipping any you don't want, never going back. Every thread is dealt so it hides at least one real word. Used letters vanish and fresh ones weave in. A gold tile doubles a word, and valid words in a row build a streak bonus. Score 120 points in 90 seconds to win.

## How to play

- Click tiles in order, or type letters on the keyboard.
- Enter submits a word of 3+ letters; Backspace undoes a letter; Esc clears.
- Letter points follow classic tile values; 5+ letter words earn bonuses.
- The game shows its full rules on the how-to-play screen before every round.

## Files

- `game/index.html` — the page
- `game/css/style.css` — all styling
- `game/js/words.js` — word list and letter values
- `game/js/thread.js` — thread dealing and refilling
- `game/js/scoring.js` — word scoring
- `game/js/game.js` — round state and rules
- `game/js/render.js` — DOM rendering
- `game/js/main.js` — boot and input wiring
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored `buildDossier` from `vendor/makefun-game.ts`
- `screenshots/` — four real renders from a headless-Chromium play-test

## Play-test

Played end to end in headless Chromium via CDP: how-to-play screen, a round in progress, a submitted word with feedback, and the round-over screen — zero console errors.
