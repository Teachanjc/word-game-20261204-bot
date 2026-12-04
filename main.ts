import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import { DossierError } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const gameCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(source, target) {
  mkdirSync(dirname(target), { recursive: true });
  cpSync(source, target, { recursive: true });
}

function handIn() {
  mkdirSync(outputRoot, { recursive: true });
  const gameOut = join(outputRoot, "game");
  const shotsOut = join(outputRoot, "screenshots");
  if (existsSync(gameOut)) rmSync(gameOut, { recursive: true, force: true });
  if (existsSync(shotsOut)) rmSync(shotsOut, { recursive: true, force: true });
  copyTree(join(repoRoot, "game"), gameOut);
  if (existsSync(join(repoRoot, "screenshots"))) {
    copyTree(join(repoRoot, "screenshots"), shotsOut);
  } else {
    mkdirSync(shotsOut, { recursive: true });
  }
  let dossier;
  try {
    dossier = buildDossier(outputRoot, gameCaps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`wordthread hand-in failed: ${err.message}`);
      process.exit(1);
    }
    throw err;
  }
  writeFileSync(join(outputRoot, "dossier.json"), dossier);
  console.log(`wordthread hand-in done: game + screenshots copied to ${outputRoot}, dossier.json written (${dossier.length} bytes).`);
}

handIn();
