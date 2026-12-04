import { LETTER_POINTS } from "./words.js";

export function letterPoints(ch) {
  return LETTER_POINTS[ch] || 1;
}

export function wordScore(word, goldenCh, streak) {
  let sum = 0;
  let goldenHit = false;
  for (const ch of word) {
    sum += letterPoints(ch);
    if (ch === goldenCh) goldenHit = true;
  }
  if (word.length >= 5) sum += 5;
  if (word.length >= 7) sum += 5;
  if (goldenHit) sum *= 2;
  if (streak > 0) sum += 3 * streak;
  return { points: sum, goldenHit };
}
