import { pickedWord, TARGET_SCORE } from "./game.js";
import { letterPoints } from "./scoring.js";

function el(id) {
  return document.getElementById(id);
}

export function buildThreadTiles(game, onTile) {
  const row = el("thread");
  row.innerHTML = "";
  game.thread.letters.forEach((tile, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tile";
    b.dataset.index = String(i);
    b.setAttribute("aria-label", `letter ${tile.ch}`);
    const letter = document.createElement("span");
    letter.className = "tile-letter";
    letter.textContent = tile.ch;
    const pts = document.createElement("span");
    pts.className = "tile-points";
    pts.textContent = String(letterPoints(tile.ch));
    b.appendChild(letter);
    b.appendChild(pts);
    if (i === game.thread.golden) b.classList.add("golden");
    if (tile.fresh) b.classList.add("fresh");
    b.addEventListener("click", () => onTile(i));
    row.appendChild(b);
  });
}

export function renderAll(game) {
  const tiles = el("thread").children;
  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i];
    const data = game.thread.letters[i];
    if (!data) continue;
    tile.classList.toggle("used", data.used);
    tile.classList.toggle("golden", i === game.thread.golden);
    tile.classList.toggle("picked", game.picked.includes(i));
    tile.classList.toggle("dim", game.picked.length > 0 && i <= game.picked[game.picked.length - 1] && !game.picked.includes(i));
    tile.disabled = data.used || game.phase !== "playing";
  }
  const word = pickedWord(game);
  el("current-word").textContent = word || "—";
  let preview = 0;
  for (const ch of word) preview += letterPoints(ch);
  el("word-preview").textContent = word ? `worth ${preview} points before bonuses` : "pick letters left to right";
  el("score").textContent = String(game.score);
  el("target").textContent = String(TARGET_SCORE);
  el("time").textContent = `${game.timeLeft}s`;
  el("streak").textContent = `x${game.streak}`;
  const bar = el("time-bar");
  bar.style.width = `${Math.max(0, (game.timeLeft / game.seconds) * 100)}%`;
  bar.classList.toggle("low", game.timeLeft <= 15);
  const fb = el("feedback");
  fb.textContent = game.feedback.text;
  fb.className = `feedback ${game.feedback.kind}`;
  const list = el("found-list");
  list.innerHTML = "";
  if (game.found.length === 0) {
    const li = document.createElement("li");
    li.className = "empty-note";
    li.textContent = "No words yet — your found words will appear here.";
    list.appendChild(li);
  } else {
    for (const entry of game.found.slice(0, 8)) {
      const li = document.createElement("li");
      const w = document.createElement("span");
      w.className = "found-word";
      w.textContent = entry.word;
      const p = document.createElement("span");
      p.className = "found-points";
      p.textContent = `+${entry.points}${entry.golden ? " ★" : ""}`;
      li.appendChild(w);
      li.appendChild(p);
      list.appendChild(li);
    }
  }
  el("submit-btn").disabled = game.phase !== "playing" || game.picked.length === 0;
  el("clear-btn").disabled = game.phase !== "playing" || game.picked.length === 0;
}

export function showHowTo() {
  el("howto-overlay").classList.remove("hidden");
  el("end-overlay").classList.add("hidden");
}

export function showEnd(game, won) {
  el("howto-overlay").classList.add("hidden");
  el("end-title").textContent = won ? "Thread complete — you win!" : "Time up!";
  el("end-line").textContent = won
    ? `You passed the ${TARGET_SCORE}-point target with ${game.score} points.`
    : `You scored ${game.score} of the ${TARGET_SCORE} points needed. So close — weave again!`;
  el("end-best").textContent = game.bestWord
    ? `Best word: ${game.bestWord} (+${game.bestPoints})`
    : "No words found this round.";
  el("end-count").textContent = `Words found: ${game.found.length}`;
  el("end-overlay").classList.remove("hidden");
}

export function hideOverlays() {
  el("howto-overlay").classList.add("hidden");
  el("end-overlay").classList.add("hidden");
}
