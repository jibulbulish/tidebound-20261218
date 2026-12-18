// SPDX-License-Identifier: MIT
// Tidebound — Duel for the Drowned Crown: hand-in program (Node 22, stdlib only).
// The game is a three-duel campaign up a drowned stair, built around one
// shared tide track: at +3 the keeper's hand lies open, at +6 your cards
// strike +2, and below zero the same gifts belong to him. Between duels you
// draft a card and take a relic, so the deck that faces the Drowned King is
// one you built. This program copies game/ and screenshots/ into the output
// directory and writes dossier.json with the kit's vendored buildDossier.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`Tidebound handed in: game/, screenshots/ and dossier.json written to ${out}`);
