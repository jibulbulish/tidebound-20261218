// SPDX-License-Identifier: MIT
// Tidebound — Duel for the Drowned Crown: hand-in program (Node 22, stdlib only).
// The game is a three-duel campaign up a drowned stair, built around one
// shared tide track: at +3 the keeper's hand lies open, at +6 your cards
// strike +2, and below zero the same gifts belong to him. Between duels you
// draft a card and take a relic, so the deck that faces the Drowned King is
// one you built. v3 adds a choice of sea (Calm / Storm / Maelstrom), the
// Sunken Codex with all 40 cards and every relic, a visible Surge meter on
// the battle table, and medals plus a campaign score on the victory screen.
//
// This program copies game/ and screenshots/ into the output directory and
// writes dossier.json with the kit's vendored buildDossier. It refuses to
// hand in a game missing its entry page or screenshots, because a silent
// empty dossier would waste the one submission that counts.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');
if (!existsSync(join(gameDir, 'index.html'))) {
  throw new Error('game/index.html is missing — nothing to hand in');
}
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f))
  : [];
if (shots.length < 3) {
  throw new Error(`need at least 3 screenshots, found ${shots.length}`);
}

mkdirSync(out, { recursive: true });
cpSync(gameDir, join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(
  `Tidebound handed in: game/, ${shots.length} screenshots and dossier.json written to ${out}`,
);
