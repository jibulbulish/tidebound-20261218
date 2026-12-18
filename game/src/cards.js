// Tidebound card pool: four suits, each with a job in the shared-tide duel.
// Ember strikes, Tide moves the water, Thorn guards and poisons, Star bends luck.
// Every card carries an art motif so the table reads as a painted deck, not a spreadsheet.

export const SUITS = {
  ember: { name: 'Ember', verb: 'strike', color: '#ff7a45', deep: '#7a2410', glyph: '♨' },
  tide: { name: 'Tide', verb: 'push the water', color: '#39c2d7', deep: '#0b4a5e', glyph: '≋' },
  thorn: { name: 'Thorn', verb: 'guard & poison', color: '#8fd14f', deep: '#2c5214', glyph: '♣' },
  star: { name: 'Star', verb: 'bend luck', color: '#c792ff', deep: '#43206e', glyph: '✦' },
};

// fx keys: dmg, tide (toward the player who plays it), shield, poison, draw, heal, energy, surgeDraw
export const CARD_POOL = [
  // ---- Ember: direct damage, some of it reckless ----
  { id: 'ember-brand', suit: 'ember', name: 'Ember Brand', cost: 1, rarity: 'common', motif: 'flame', fx: { dmg: 4 }, text: 'Deal 4 damage.', flavor: 'It signs its work.' },
  { id: 'lantern-oil', suit: 'ember', name: 'Lantern Oil', cost: 1, rarity: 'common', motif: 'lantern', fx: { dmg: 3, draw: 1 }, text: 'Deal 3 damage. Draw a card.', flavor: 'Light, weaponised.' },
  { id: 'pyre-names', suit: 'ember', name: 'Pyre of Names', cost: 4, rarity: 'rare', motif: 'pyre', fx: { dmg: 12 }, text: 'Deal 12 damage.', flavor: 'The court remembers every name it burned.' },
  { id: 'widow-candle', suit: 'ember', name: "Widow's Candle", cost: 2, rarity: 'common', motif: 'candle', fx: { dmg: 5, poison: 1 }, text: 'Deal 5 damage. Poison 1.', flavor: 'She lights one for every ship.' },
  { id: 'bell-founder', suit: 'ember', name: 'Bell-Founder', cost: 3, rarity: 'uncommon', motif: 'bell', fx: { dmg: 7, shield: 3 }, text: 'Deal 7 damage. Gain 3 shield.', flavor: 'Cast hot, rung louder.' },
  { id: 'ashen-oar', suit: 'ember', name: 'Ashen Oar', cost: 2, rarity: 'common', motif: 'oar', fx: { dmg: 6 }, text: 'Deal 6 damage.', flavor: 'Rowed out of a burning harbour.' },
  { id: 'crown-ember', suit: 'ember', name: 'Crown Ember', cost: 3, rarity: 'rare', motif: 'crown', fx: { dmg: 8, tide: 1 }, text: 'Deal 8 damage. Push the tide 1.', flavor: 'A coal that thinks it is a jewel.' },
  { id: 'signal-flare', suit: 'ember', name: 'Signal Flare', cost: 0, rarity: 'common', motif: 'flare', fx: { dmg: 2 }, text: 'Deal 2 damage.', flavor: 'Help is not coming. It is the help.' },
  { id: 'forge-tide', suit: 'ember', name: 'Forge Tide', cost: 2, rarity: 'uncommon', motif: 'forge', fx: { dmg: 4, energy: 1 }, text: 'Deal 4 damage. Gain 1 energy.', flavor: 'The sea, briefly, is a smithy.' },

  // ---- Tide: move the shared track; thresholds reveal hands and sharpen cards ----
  { id: 'undertow', suit: 'tide', name: 'Undertow', cost: 2, rarity: 'common', motif: 'wave', fx: { tide: 2, dmg: 4 }, text: 'Push the tide 2. Deal 4 damage.', flavor: 'The water takes sides.' },
  { id: 'moonpull', suit: 'tide', name: 'Moonpull', cost: 2, rarity: 'uncommon', motif: 'moon', fx: { tide: 3 }, text: 'Push the tide 3.', flavor: 'The moon signs the order; the sea obeys.' },
  { id: 'ninth-wave', suit: 'tide', name: 'The Ninth Wave', cost: 5, rarity: 'rare', motif: 'ninth', fx: { tide: 4, dmg: 9 }, text: 'Push the tide 4. Deal 9 damage.', flavor: 'Eight waves ask. The ninth decides.' },
  { id: 'harbour-bell', suit: 'tide', name: 'Harbour Bell', cost: 1, rarity: 'common', motif: 'bell', fx: { tide: 1, draw: 1 }, text: 'Push the tide 1. Draw a card.', flavor: 'It rings under water, for the drowned shift.' },
  { id: 'salt-mirror', suit: 'tide', name: 'Salt Mirror', cost: 2, rarity: 'uncommon', motif: 'mirror', fx: { tide: 2, shield: 5 }, text: 'Push the tide 2. Gain 5 shield.', flavor: 'See yourself, defended.' },
  { id: 'whale-road', suit: 'tide', name: 'Whale Road', cost: 3, rarity: 'uncommon', motif: 'whale', fx: { tide: 2, draw: 2 }, text: 'Push the tide 2. Draw 2 cards.', flavor: 'Old roads, wet feet.' },
  { id: 'ebb-confession', suit: 'tide', name: 'Ebb Confession', cost: 1, rarity: 'common', motif: 'shell', fx: { tide: 2, heal: 2 }, text: 'Push the tide 2. Heal 2.', flavor: 'What the water returns, it forgives.' },
  { id: 'drowned-stair', suit: 'tide', name: 'Drowned Stair', cost: 3, rarity: 'rare', motif: 'stair', fx: { tide: 3, dmg: 5 }, text: 'Push the tide 3. Deal 5 damage.', flavor: 'Every step down is a step toward him.' },
  { id: 'riptide-vow', suit: 'tide', name: 'Riptide Vow', cost: 0, rarity: 'common', motif: 'knot', fx: { tide: 1 }, text: 'Push the tide 1.', flavor: 'Sworn in salt, kept in current.' },

  // ---- Thorn: shield walls and slow poison ----
  { id: 'coral-ward', suit: 'thorn', name: 'Coral Ward', cost: 2, rarity: 'common', motif: 'coral', fx: { shield: 9, draw: 1 }, text: 'Gain 9 shield. Draw a card.', flavor: 'A reef with opinions.' },
  { id: 'kelp-snare', suit: 'thorn', name: 'Kelp Snare', cost: 1, rarity: 'common', motif: 'kelp', fx: { dmg: 2, poison: 2 }, text: 'Deal 2 damage. Poison 2.', flavor: 'It holds on like a grudge.' },
  { id: 'widow-thorn', suit: 'thorn', name: "Widow's Thorn", cost: 2, rarity: 'uncommon', motif: 'thorn', fx: { dmg: 3, poison: 3 }, text: 'Deal 3 damage. Poison 3.', flavor: 'She gardens at the waterline.' },
  { id: 'barnacle-aegis', suit: 'thorn', name: 'Barnacle Aegis', cost: 1, rarity: 'common', motif: 'barnacle', fx: { shield: 6 }, text: 'Gain 6 shield.', flavor: 'A thousand small tenants, all loyal.' },
  { id: 'mangrove-heart', suit: 'thorn', name: 'Mangrove Heart', cost: 3, rarity: 'rare', motif: 'mangrove', fx: { shield: 8, heal: 5 }, text: 'Gain 8 shield. Heal 5.', flavor: 'Roots in two worlds, loyal to neither.' },
  { id: 'saltbriar', suit: 'thorn', name: 'Saltbriar', cost: 2, rarity: 'uncommon', motif: 'briar', fx: { shield: 5, poison: 2 }, text: 'Gain 5 shield. Poison 2.', flavor: 'It blooms where ships went down.' },
  { id: 'urchin-court', suit: 'thorn', name: 'Urchin Court', cost: 3, rarity: 'uncommon', motif: 'urchin', fx: { dmg: 5, shield: 5 }, text: 'Deal 5 damage. Gain 5 shield.', flavor: 'All rise. Carefully.' },
  { id: 'green-bell', suit: 'thorn', name: 'Green Bell', cost: 1, rarity: 'common', motif: 'bell', fx: { shield: 4, draw: 1 }, text: 'Gain 4 shield. Draw a card.', flavor: 'Verdigris is just the sea signing bronze.' },

  // ---- Star: draw, energy, and the cards that break the pattern ----
  { id: 'star-chart', suit: 'star', name: 'Star Chart', cost: 1, rarity: 'common', motif: 'chart', fx: { draw: 2 }, text: 'Draw 2 cards.', flavor: 'The sky, annotated.' },
  { id: 'gilded-comet', suit: 'star', name: 'Gilded Comet', cost: 3, rarity: 'rare', motif: 'comet', fx: { dmg: 6, draw: 1 }, text: 'Deal 6 damage. Draw a card.', flavor: 'It only visits drowning courts.' },
  { id: 'captain-luck', suit: 'star', name: "Captain's Luck", cost: 0, rarity: 'uncommon', motif: 'anchor', fx: { energy: 1, draw: 1 }, text: 'Gain 1 energy. Draw a card.', flavor: 'Not luck. Preparation with a grin.' },
  { id: 'eclipse-ledger', suit: 'star', name: 'Eclipse Ledger', cost: 2, rarity: 'uncommon', motif: 'eclipse', fx: { draw: 2, tide: 1 }, text: 'Draw 2 cards. Push the tide 1.', flavor: 'Debts the sun cannot read.' },
  { id: 'north-needle', suit: 'star', name: 'North Needle', cost: 1, rarity: 'common', motif: 'compass', fx: { dmg: 3, draw: 1 }, text: 'Deal 3 damage. Draw a card.', flavor: 'It points at trouble, politely.' },
  { id: 'crown-of-stars', suit: 'star', name: 'Crown of Stars', cost: 4, rarity: 'rare', motif: 'crown', fx: { dmg: 7, heal: 4, tide: 1 }, text: 'Deal 7 damage. Heal 4. Push the tide 1.', flavor: 'The other crown. The one that stayed dry.' },
  { id: 'omen-gull', suit: 'star', name: 'Omen Gull', cost: 1, rarity: 'common', motif: 'gull', fx: { draw: 1, shield: 3 }, text: 'Draw a card. Gain 3 shield.', flavor: 'It knows. It is not telling.' },
  { id: 'tide-oracle', suit: 'star', name: 'Tide Oracle', cost: 2, rarity: 'uncommon', motif: 'eye', fx: { tide: 2, draw: 1 }, text: 'Push the tide 2. Draw a card.', flavor: 'She reads the water like a letter.' },

  // ---- v3 additions: one new answer per suit, plus two legendaries that
  // reward the tide thresholds the whole game is about. Drafting one of
  // these changes how the King duel plays, not just its numbers. ----
  { id: 'glass-harbour', suit: 'ember', name: 'Glass Harbour', cost: 3, rarity: 'uncommon', motif: 'flare', fx: { dmg: 5, draw: 1 }, text: 'Deal 5 damage. Draw a card.', flavor: 'Every window lit. Nobody home.' },
  { id: 'second-moon', suit: 'tide', name: 'The Second Moon', cost: 4, rarity: 'rare', motif: 'moon', fx: { tide: 3, shield: 4, draw: 1 }, text: 'Push the tide 3. Gain 4 shield. Draw a card.', flavor: 'The court kept a spare, for emergencies.' },
  { id: 'anemone-choir', suit: 'thorn', name: 'Anemone Choir', cost: 2, rarity: 'uncommon', motif: 'coral', fx: { shield: 4, poison: 2, heal: 2 }, text: 'Gain 4 shield. Poison 2. Heal 2.', flavor: 'They sing in a key only drowning men hear.' },
  { id: 'cartographer-ghost', suit: 'star', name: "Cartographer's Ghost", cost: 2, rarity: 'uncommon', motif: 'chart', fx: { draw: 2, shield: 2 }, text: 'Draw 2 cards. Gain 2 shield.', flavor: 'He still finishes maps. He just signs them wet.' },
  { id: 'leviathan-bell', suit: 'tide', name: 'Leviathan Bell', cost: 5, rarity: 'rare', motif: 'whale', fx: { tide: 2, dmg: 7, draw: 1 }, text: 'Push the tide 2. Deal 7 damage. Draw a card.', flavor: 'Something below answers. Something below always answers.' },
  { id: 'last-lantern', suit: 'ember', name: 'The Last Lantern', cost: 4, rarity: 'rare', motif: 'lantern', fx: { dmg: 8, heal: 3 }, text: 'Deal 8 damage. Heal 3.', flavor: 'Yours. Keep it lit. That is the whole job.' },
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));

// The starting deck: 30 cards, weighted so every suit shows up in most hands.
export const STARTING_DECK = [
  'ember-brand', 'ember-brand', 'lantern-oil', 'ashen-oar', 'widow-candle', 'signal-flare', 'bell-founder', 'pyre-names',
  'undertow', 'undertow', 'moonpull', 'harbour-bell', 'salt-mirror', 'ebb-confession', 'riptide-vow', 'ninth-wave',
  'coral-ward', 'kelp-snare', 'kelp-snare', 'widow-thorn', 'barnacle-aegis', 'saltbriar', 'green-bell',
  'star-chart', 'star-chart', 'captain-luck', 'north-needle', 'omen-gull', 'gilded-comet', 'tide-oracle',
];

// Surge: the second card of a suit in one turn triggers the suit's bonus.
export const SURGE = {
  ember: { label: 'Ember Surge', text: '+3 damage', fx: { dmg: 3 } },
  tide: { label: 'Tide Surge', text: 'tide +1, draw 1', fx: { tide: 1, draw: 1 } },
  thorn: { label: 'Thorn Surge', text: '+5 shield', fx: { shield: 5 } },
  star: { label: 'Star Surge', text: '+1 energy, draw 1', fx: { energy: 1, draw: 1 } },
};

let uid = 0;
export function makeCard(id) {
  return { ...CARD_BY_ID[id], uid: ++uid };
}
export function buildDeck(ids, shuffleFn) {
  return shuffleFn(ids.map(makeCard));
}
