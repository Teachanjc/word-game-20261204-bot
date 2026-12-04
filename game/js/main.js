import {
  createGame, startRound, endRound, wonRound, pickTile, typeLetter,
  clearPicked, undoPick, submitWord, ROUND_SECONDS
} from "./game.js";
import { buildThreadTiles, renderAll, showHowTo, showEnd, hideOverlays } from "./render.js";

function readParams() {
  const q = new URLSearchParams(location.search);
  const seed = Number.parseInt(q.get("seed") || "", 10);
  const time = Number.parseInt(q.get("time") || "", 10);
  return {
    seed: Number.isFinite(seed) ? seed : Math.floor(Math.random() * 1000000),
    seconds: Number.isFinite(time) && time > 0 ? time : ROUND_SECONDS,
  };
}

const params = readParams();
let game = createGame(params.seed, params.seconds);

function refresh() {
  renderAll(game);
}

function rebuildThread() {
  buildThreadTiles(game, (i) => {
    if (pickTile(game, i)) refresh();
  });
  refresh();
}

function beginRound() {
  hideOverlays();
  game.phase = "playing";
  refresh();
  startRound(game, refresh, () => {
    refresh();
    showEnd(game, wonRound(game));
  });
}

function playAgain() {
  const seed = Math.floor(Math.random() * 1000000);
  game = createGame(seed, params.seconds);
  rebuildThread();
  beginRound();
}

document.getElementById("start-btn").addEventListener("click", beginRound);
document.getElementById("again-btn").addEventListener("click", playAgain);
document.getElementById("howto-btn").addEventListener("click", () => {
  if (game.phase === "playing") endRound(game);
  showHowTo();
  refresh();
});
document.getElementById("submit-btn").addEventListener("click", () => {
  const before = game.thread.letters.length;
  submitWord(game);
  if (game.thread.letters.length !== before || game.found.length > 0) rebuildThread();
  refresh();
});
document.getElementById("clear-btn").addEventListener("click", () => {
  clearPicked(game);
  refresh();
});

document.addEventListener("keydown", (event) => {
  if (game.phase !== "playing") {
    if (event.key === "Enter" && !document.getElementById("howto-overlay").classList.contains("hidden")) beginRound();
    if (event.key === "Enter" && !document.getElementById("end-overlay").classList.contains("hidden")) playAgain();
    return;
  }
  if (event.key === "Enter") {
    submitWord(game);
    rebuildThread();
    refresh();
  } else if (event.key === "Backspace") {
    undoPick(game);
    refresh();
  } else if (event.key === "Escape") {
    clearPicked(game);
    refresh();
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    if (typeLetter(game, event.key)) refresh();
  }
});

rebuildThread();
showHowTo();
refresh();

window.__wordthread = {
  game: () => game,
  threadLetters: () => game.thread.letters.map((t) => t.ch).join(""),
  anchor: () => game.thread.anchor,
  start: beginRound,
  again: playAgain,
  submit: () => {
    submitWord(game);
    rebuildThread();
    refresh();
  },
};
