import { WORDS, LETTER_FREQUENCY } from "./words.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickWord(rng, minLen, maxLen) {
  const pool = [];
  for (const w of WORDS) {
    if (w.length >= minLen && w.length <= maxLen) pool.push(w);
  }
  return pool[Math.floor(rng() * pool.length)];
}

export function dealThread(rng, size) {
  const anchor = pickWord(rng, 4, 6).toUpperCase();
  const slots = [];
  for (let i = 0; i < size; i++) slots.push(i);
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = slots[i];
    slots[i] = slots[j];
    slots[j] = tmp;
  }
  const anchorSlots = slots.slice(0, anchor.length).sort((a, b) => a - b);
  const letters = [];
  for (let i = 0; i < size; i++) {
    letters.push({ ch: LETTER_FREQUENCY[Math.floor(rng() * LETTER_FREQUENCY.length)], used: false, fresh: false });
  }
  anchorSlots.forEach((pos, k) => {
    letters[pos].ch = anchor[k];
  });
  const golden = Math.floor(rng() * size);
  return { letters, anchor, golden };
}

export function refillThread(thread, rng, size) {
  const kept = thread.letters.filter((t) => !t.used);
  const fresh = [];
  while (kept.length + fresh.length < size) {
    fresh.push({ ch: LETTER_FREQUENCY[Math.floor(rng() * LETTER_FREQUENCY.length)], used: false, fresh: true });
  }
  const letters = kept.concat(fresh);
  let golden = thread.golden;
  if (thread.letters[golden] && thread.letters[golden].used) {
    golden = Math.floor(rng() * letters.length);
  } else if (golden >= letters.length) {
    golden = letters.length - 1;
  }
  return { letters, anchor: thread.anchor, golden };
}
