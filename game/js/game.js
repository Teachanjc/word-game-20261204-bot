import { WORDS } from "./words.js";
import { mulberry32, dealThread, refillThread } from "./thread.js";
import { wordScore } from "./scoring.js";

export const THREAD_SIZE = 14;
export const TARGET_SCORE = 120;
export const ROUND_SECONDS = 90;
export const MIN_WORD = 3;

export function createGame(seed, seconds) {
  const rng = mulberry32(seed);
  const game = {
    seed,
    seconds,
    phase: "howto",
    thread: dealThread(rng, THREAD_SIZE),
    picked: [],
    score: 0,
    streak: 0,
    bestWord: "",
    bestPoints: 0,
    found: [],
    timeLeft: seconds,
    feedback: { kind: "info", text: "Pick letters left to right along the thread, then press Enter." },
    timerId: 0,
    rng,
  };
  return game;
}

export function pickedWord(game) {
  return game.picked.map((i) => game.thread.letters[i].ch).join("");
}

export function canPick(game, index) {
  if (game.phase !== "playing") return false;
  const tile = game.thread.letters[index];
  if (!tile || tile.used) return false;
  if (game.picked.includes(index)) return false;
  const last = game.picked[game.picked.length - 1];
  if (last !== undefined && index <= last) return false;
  return true;
}

export function pickTile(game, index) {
  if (!canPick(game, index)) return false;
  game.picked.push(index);
  return true;
}

export function typeLetter(game, ch) {
  const upper = ch.toUpperCase();
  const last = game.picked.length ? game.picked[game.picked.length - 1] : -1;
  for (let i = last + 1; i < game.thread.letters.length; i++) {
    if (game.thread.letters[i].ch === upper && canPick(game, i)) {
      game.picked.push(i);
      return true;
    }
  }
  return false;
}

export function clearPicked(game) {
  game.picked = [];
}

export function undoPick(game) {
  game.picked.pop();
}

export function submitWord(game) {
  const word = pickedWord(game);
  if (game.phase !== "playing") return { ok: false, reason: "not-playing" };
  if (word.length < MIN_WORD) {
    game.streak = 0;
    game.feedback = { kind: "bad", text: `"${word || "..."}" is too short — words need at least ${MIN_WORD} letters.` };
    clearPicked(game);
    return { ok: false, reason: "short" };
  }
  if (!WORDS.has(word.toLowerCase())) {
    game.streak = 0;
    game.feedback = { kind: "bad", text: `"${word}" is not in the word list. Try another thread of letters.` };
    clearPicked(game);
    return { ok: false, reason: "unknown" };
  }
  const goldenCh = game.thread.letters[game.thread.golden].ch;
  const result = wordScore(word, goldenCh, game.streak);
  game.score += result.points;
  game.streak += 1;
  if (result.points > game.bestPoints) {
    game.bestPoints = result.points;
    game.bestWord = word;
  }
  game.found.unshift({ word, points: result.points, golden: result.goldenHit });
  const usedSet = new Set(game.picked);
  game.thread.letters.forEach((t, i) => {
    if (usedSet.has(i)) t.used = true;
  });
  clearPicked(game);
  game.thread = refillThread(game.thread, game.rng, THREAD_SIZE);
  game.feedback = {
    kind: "good",
    text: result.goldenHit
      ? `"${word}" scores ${result.points} — golden letter doubled it! Streak ${game.streak}.`
      : `"${word}" scores ${result.points}. Streak ${game.streak} — keep the chain going!`,
  };
  return { ok: true, points: result.points };
}

export function startRound(game, onTick, onEnd) {
  game.phase = "playing";
  game.timeLeft = game.seconds;
  game.timerId = setInterval(() => {
    game.timeLeft -= 1;
    onTick();
    if (game.timeLeft <= 0) {
      clearInterval(game.timerId);
      game.timerId = 0;
      endRound(game);
      onEnd();
    }
  }, 1000);
}

export function endRound(game) {
  if (game.timerId) {
    clearInterval(game.timerId);
    game.timerId = 0;
  }
  game.phase = "over";
  game.timeLeft = 0;
}

export function wonRound(game) {
  return game.score >= TARGET_SCORE;
}
