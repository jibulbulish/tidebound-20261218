// Tidebound — Duel for the Drowned Crown (v2: the campaign up the stair).
//
// One shared tide track (-6..+6) is the whole argument of the game:
//   tide >= +3  the keeper's hand lies open — you read its intent exactly
//   tide >= +6  your cards strike +2
//   tide <= -3  the keeper reads YOUR hand instead
//   tide <= -6  its cards strike +2
// Four suits (Ember strikes, Tide moves water, Thorn guards/poisons, Star
// bends luck), Surge combos for the second card of a suit in a turn, three
// keepers in a campaign, and between duels a card draft + a relic, so the
// deck that faces the Drowned King is one you built on the way up.

import { SUITS, CARD_POOL, STARTING_DECK, SURGE, makeCard, buildDeck } from './cards.js';
import { OPPONENTS, RELICS, draftOffers, relicOffers } from './campaign.js';
import { planAiTurn, aiIntent } from './ai.js';
import { cardArt, portrait, backdrop, relicIcon } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const fxLayer = document.getElementById('fx-layer');
document.getElementById('backdrop').innerHTML = backdrop();

// ---------- deterministic rng (seeded for screenshot scenes, else time) ----------
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed')) || (Date.now() % 2147483647);
function rng() {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- game state ----------
const G = {
  screen: 'title', // title | battle | draft | victory | defeat
  stage: 0,
  deckIds: [...STARTING_DECK],
  relics: [],
  playerMaxHp: 34,
  playerHp: 34,
  quickDuel: false,
  duel: null,
  draft: null,
  stats: { rounds: 0, cardsPlayed: 0, surges: 0, damageDealt: 0 },
  banner: null,
};

function hasRelic(id) { return G.relics.includes(id); }

function newSide(hp, deckIds) {
  return {
    hp, maxHp: hp, shield: 0, poison: 0,
    hand: [], deck: buildDeck(deckIds, shuffle), discard: [],
    energy: 4, maxEnergy: 4,
  };
}

function aiDeckIds(opp) {
  const base = [...STARTING_DECK];
  for (const id of opp.deckBias) base.push(id, id);
  return base;
}

function startCampaign(quick = false) {
  G.quickDuel = quick;
  G.stage = quick ? OPPONENTS.length - 1 : 0;
  G.deckIds = [...STARTING_DECK];
  G.relics = [];
  G.playerMaxHp = 34;
  G.playerHp = 34;
  G.stats = { rounds: 0, cardsPlayed: 0, surges: 0, damageDealt: 0 };
  startDuel();
}

function startDuel() {
  const opp = OPPONENTS[G.stage];
  const player = newSide(G.playerMaxHp, G.deckIds);
  player.hp = G.playerHp;
  const ai = newSide(opp.hp, aiDeckIds(opp));
  G.duel = {
    opp, player, ai,
    tide: hasRelic('salt-crown') ? 2 : 0,
    round: 1, turn: 'player', busy: false,
    playedSuits: [], aiPlayedSuits: [],
    table: { player: null, ai: null },
    log: [`${opp.name} — ${opp.title}.`, opp.taunt],
    firstEmberUsed: false,
  };
  drawCards(player, 5 + (hasRelic('lantern-oil-relic') ? 1 : 0));
  drawCards(ai, 5);
  player.energy = player.maxEnergy + (hasRelic('brass-bell') ? 1 : 0);
  G.screen = 'battle';
  sfx.bell();
  render();
}

function drawCards(side, n) {
  for (let i = 0; i < n; i++) {
    if (side.hand.length >= 7) return;
    if (!side.deck.length) {
      side.deck = shuffle(side.discard);
      side.discard = [];
    }
    if (!side.deck.length) return;
    side.hand.push(side.deck.pop());
  }
}

function log(line) {
  G.duel.log.push(line);
  if (G.duel.log.length > 5) G.duel.log.shift();
}

function floater(text, cls, xPct, yPct) {
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${xPct}%`;
  el.style.top = `${yPct}%`;
  fxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}

function showBanner(text, sub = '') {
  G.banner = { text, sub };
  render();
  setTimeout(() => { G.banner = null; render(); }, 1350);
}

// Apply one card's effects. `who` is 'player' or 'ai'; tide moves toward who.
function applyFx(who, card, fx, { surge = false } = {}) {
  const d = G.duel;
  const me = who === 'player' ? d.player : d.ai;
  const foe = who === 'player' ? d.ai : d.player;
  const dir = who === 'player' ? 1 : -1;
  const notes = [];

  if (fx.tide) {
    const before = d.tide;
    d.tide = clamp(d.tide + dir * fx.tide, hasRelic('tide-anchor') && who === 'ai' ? -2 : -6, 6);
    notes.push(`tide ${d.tide >= 0 ? '+' : ''}${d.tide}`);
    if (before < 3 && d.tide >= 3) { log('The tide turns — his hand lies open.'); sfx.bell(); }
    if (before > -3 && d.tide <= -3) log('The tide falls — he reads your hand now.');
  }
  if (fx.dmg) {
    let dmg = fx.dmg;
    if (who === 'player' && d.tide >= 6) dmg += 2;
    if (who === 'ai' && d.tide <= -6) dmg += 2;
    if (who === 'player' && card?.suit === 'ember' && hasRelic('ember-seal') && !d.firstEmberUsed && !surge) {
      dmg += 2; d.firstEmberUsed = true;
    }
    const absorbed = Math.min(foe.shield, dmg);
    foe.shield -= absorbed;
    foe.hp -= dmg - absorbed;
    if (who === 'player') G.stats.damageDealt += dmg - absorbed;
    notes.push(`${dmg} damage${absorbed ? ` (${absorbed} shielded)` : ''}`);
    floater(`−${dmg}`, who === 'player' ? 'hurt-foe' : 'hurt-me', who === 'player' ? 22 : 78, 16);
    if (dmg - absorbed > 0) sfx.hurt();
  }
  if (fx.poison) {
    let p = fx.poison + (who === 'player' && hasRelic('widow-thread') ? 1 : 0);
    foe.poison += p;
    notes.push(`poison ${p}`);
  }
  if (fx.shield) { me.shield += fx.shield; notes.push(`+${fx.shield} shield`); }
  if (fx.heal) { me.hp = Math.min(me.maxHp, me.hp + fx.heal); notes.push(`heal ${fx.heal}`); }
  if (fx.energy) { me.energy += fx.energy; notes.push(`+${fx.energy} energy`); }
  if (fx.draw) { drawCards(me, fx.draw); notes.push(`draw ${fx.draw}`); sfx.draw(); }
  return notes;
}

function checkEnd() {
  const d = G.duel;
  if (d.ai.hp <= 0) {
    d.ai.hp = 0;
    G.playerHp = Math.max(1, d.player.hp);
    if (G.stage >= OPPONENTS.length - 1) {
      G.screen = 'victory';
      sfx.win();
    } else {
      G.draft = {
        step: 'card',
        cards: draftOffers(CARD_POOL, G.deckIds, rng),
        relics: relicOffers(G.relics, rng),
      };
      G.screen = 'draft';
      sfx.win();
    }
    render();
    return true;
  }
  if (d.player.hp <= 0) {
    d.player.hp = 0;
    G.screen = 'defeat';
    sfx.lose();
    render();
    return true;
  }
  return false;
}

function playCard(who, card) {
  const d = G.duel;
  const me = who === 'player' ? d.player : d.ai;
  me.hand = me.hand.filter((c) => c.uid !== card.uid);
  me.energy -= card.cost;
  me.discard.push(card);
  d.table[who] = card;
  sfx.play(card.suit);
  const notes = applyFx(who, card, card.fx);
  log(`${who === 'player' ? 'You play' : `${d.opp.name.split(' ').pop()} plays`} ${card.name} — ${notes.join(', ')}.`);
  if (who === 'player') G.stats.cardsPlayed++;

  const suits = who === 'player' ? d.playedSuits : d.aiPlayedSuits;
  if (suits.includes(card.suit)) {
    const surge = SURGE[card.suit];
    const fx = { ...surge.fx };
    if (who === 'player' && hasRelic('star-compass')) fx.draw = (fx.draw || 0) + 1;
    const sNotes = applyFx(who, card, fx, { surge: true });
    log(`${surge.label}! ${sNotes.join(', ')}.`);
    if (who === 'player') G.stats.surges++;
    sfx.surge();
    showBanner(surge.label, surge.text);
    suits.length = 0; // a third card starts a fresh pair
  } else {
    suits.push(card.suit);
  }
  render();
  return checkEnd();
}

function playerPlay(uid) {
  const d = G.duel;
  if (!d || d.turn !== 'player' || d.busy || G.screen !== 'battle') return;
  const card = d.player.hand.find((c) => c.uid === uid);
  if (!card || card.cost > d.player.energy) return;
  playCard('player', card);
}

function poisonTick(side, label) {
  if (side.poison > 0) {
    side.hp -= side.poison;
    log(`${label} takes ${side.poison} poison damage.`);
    side.poison = Math.max(0, side.poison - 1);
  }
}

async function endTurn() {
  const d = G.duel;
  if (!d || d.turn !== 'player' || d.busy) return;
  d.turn = 'ai';
  d.busy = true;
  d.playedSuits = [];
  d.firstEmberUsed = false;
  render();
  await wait(650);

  poisonTick(d.ai, d.opp.name);
  if (checkEnd()) return;
  d.ai.maxEnergy = d.round >= 5 ? 5 : 4;
  d.ai.energy = d.ai.maxEnergy;
  drawCards(d.ai, 2);
  d.aiPlayedSuits = [];
  const plan = planAiTurn({ ai: d.ai, player: d.player, tide: d.tide });
  if (!plan.length) log(`${d.opp.name} watches the water, and waits.`);
  for (const card of plan) {
    if (G.screen !== 'battle') return;
    await wait(720);
    if (playCard('ai', card)) return;
  }
  await wait(550);

  // New round.
  d.round++;
  G.stats.rounds++;
  poisonTick(d.player, 'You');
  if (checkEnd()) return;
  d.player.maxEnergy = d.round >= 5 ? 5 : 4;
  d.player.energy = d.player.maxEnergy;
  d.player.shield = Math.floor(d.player.shield / 2);
  d.ai.shield = Math.floor(d.ai.shield / 2);
  drawCards(d.player, 2);
  d.turn = 'player';
  d.busy = false;
  log(`Round ${d.round}. Your move, Captain.`);
  render();
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- draft / campaign flow ----------
function chooseDraftCard(id) {
  G.deckIds.push(id);
  G.draft.step = 'relic';
  sfx.click();
  render();
}
function chooseRelic(id) {
  G.relics.push(id);
  if (id === 'coral-heart') {
    G.playerMaxHp += 6;
    G.playerHp = Math.min(G.playerMaxHp, G.playerHp + 6);
  }
  G.playerHp = Math.min(G.playerMaxHp, G.playerHp + 8); // catch your breath on the stair
  G.stage++;
  G.draft = null;
  startDuel();
}

// ---------- rendering ----------
function cardHtml(card, { playable = false, key = null, small = false, faceDown = false } = {}) {
  if (faceDown) {
    return `<div class="card card-back ${small ? 'card-small' : ''}" aria-label="Hidden card">
      <div class="card-back-moon">☾</div><div class="card-back-name">TIDEBOUND</div></div>`;
  }
  const suit = SUITS[card.suit];
  return `<button type="button" class="card suit-${card.suit} rarity-${card.rarity} ${small ? 'card-small' : ''} ${playable ? 'playable' : ''}"
      ${playable ? `data-action="play" data-uid="${card.uid}"` : 'tabindex="-1"'}
      style="--suit:${suit.color};--suit-deep:${suit.deep}" aria-label="${esc(card.name)}, cost ${card.cost}, ${esc(card.text)}">
    <span class="card-cost">${card.cost}</span>
    <span class="card-suit">${suit.glyph} ${suit.name}</span>
    <span class="card-art">${cardArt(card)}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-text">${esc(card.text)}</span>
    ${small ? '' : `<span class="card-flavor">${esc(card.flavor)}</span>`}
    <span class="card-rarity" title="${card.rarity}"></span>
    ${key ? `<span class="card-key">${key}</span>` : ''}
  </button>`;
}

function hpBar(side, cls) {
  const pct = clamp((side.hp / side.maxHp) * 100, 0, 100);
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span>${side.hp} / ${side.maxHp}</span></div>`;
}

function statusChips(side, extra = '') {
  const chips = [];
  if (side.shield) chips.push(`<span class="chip chip-shield">⛨ ${side.shield} shield</span>`);
  if (side.poison) chips.push(`<span class="chip chip-poison">☠ ${side.poison} poison</span>`);
  return chips.join('') + extra;
}

function tideTrack() {
  const d = G.duel;
  const pct = ((d.tide + 6) / 12) * 100;
  const label = d.tide === 0 ? 'THE TIDE IS STILL'
    : d.tide > 0 ? `YOUR TIDE +${d.tide}` : `HIS TIDE ${d.tide}`;
  return `<div class="tide-box">
    <div class="tide-labels"><span>◀ his tide</span><strong class="${d.tide >= 3 ? 'tide-good' : d.tide <= -3 ? 'tide-bad' : ''}">${label}</strong><span>your tide ▶</span></div>
    <div class="tide-track">
      <div class="tide-zone zone-his"></div><div class="tide-zone zone-mid"></div><div class="tide-zone zone-yours"></div>
      <div class="tide-mark" style="left:25%"></div><div class="tide-mark" style="left:50%"></div><div class="tide-mark" style="left:75%"></div>
      <div class="tide-moon" style="left:${pct}%">☾</div>
    </div>
    <div class="tide-note">${d.tide >= 6 ? 'Your cards strike +2. The crown is close.'
      : d.tide >= 3 ? 'His hand lies open — read his intent, then answer it.'
      : d.tide <= -6 ? 'His cards strike +2. Push the water back!'
      : d.tide <= -3 ? 'He reads your hand. Push the tide past +3 to turn the table.'
      : 'At +3 his hand is revealed. At +6 your cards strike +2.'}</div>
  </div>`;
}

function relicBar() {
  if (!G.relics.length) return '';
  return `<div class="relic-bar">${G.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return `<span class="relic-chip" title="${esc(r.text)}">${esc(r.name)}</span>`;
  }).join('')}</div>`;
}

function renderBattle() {
  const d = G.duel;
  const revealed = d.tide >= 3;
  const intent = aiIntent({ ai: d.ai, player: d.player, tide: d.tide });
  const energyPips = Array.from({ length: Math.max(d.player.maxEnergy, d.player.energy) }, (_, i) =>
    `<span class="pip ${i < d.player.energy ? 'pip-on' : ''}"></span>`).join('');

  app.innerHTML = `
  <section class="battle">
    <header class="battle-top">
      <div class="fighter fighter-foe">
        <div class="portrait">${portrait(d.opp.portrait, d.opp.hue)}</div>
        <div class="fighter-info">
          <h2>${esc(d.opp.name)}</h2>
          <p class="fighter-title">${esc(d.opp.title)} · duel ${G.stage + 1} of 3</p>
          ${hpBar(d.ai, 'hp-foe')}
          <div class="chips">${statusChips(d.ai, revealed ? '<span class="chip chip-revealed">◉ hand revealed</span>' : '')}</div>
        </div>
        <div class="deck-count"><strong>${d.ai.deck.length}</strong><span>deck</span></div>
      </div>
      ${tideTrack()}
      <div class="fighter fighter-me">
        <div class="portrait">${portrait('captain', '#ffb454')}</div>
        <div class="fighter-info">
          <h2>You — Captain of the Lantern</h2>
          <p class="fighter-title">${d.turn === 'player' ? 'your move' : 'the keeper moves…'}</p>
          ${hpBar(d.player, 'hp-me')}
          <div class="chips">${statusChips(d.player, d.tide <= -3 ? '<span class="chip chip-read">◉ your hand is read</span>' : '')}</div>
        </div>
        <div class="energy-box"><div class="pips">${energyPips}</div><span>${d.player.energy} energy</span>
          <div class="deck-count inline"><strong>${d.player.deck.length}</strong><span>deck</span></div></div>
      </div>
    </header>

    <div class="foe-hand" aria-label="Opponent hand">
      ${d.ai.hand.map((c) => revealed ? cardHtml(c, { small: true }) : cardHtml(c, { small: true, faceDown: true })).join('')}
    </div>

    <div class="table">
      <div class="table-slot">${d.table.ai ? cardHtml(d.table.ai, { small: true }) : '<div class="slot-empty">his last card</div>'}</div>
      <div class="table-centre">
        <div class="round-label">ROUND ${d.round}</div>
        <div class="table-star">✦</div>
        <div class="table-score">you ${d.player.hp} — ${d.ai.hp} ${esc(d.opp.name.replace('The ', ''))}</div>
        ${intent ? `<div class="intent">◉ intent: <strong>${esc(intent.card.name)}</strong> · ${esc(intent.label)}</div>` : ''}
        ${relicBar()}
      </div>
      <div class="table-slot">${d.table.player ? cardHtml(d.table.player, { small: true }) : '<div class="slot-empty">your last card</div>'}</div>
    </div>

    <div class="log" aria-live="polite">${d.log.slice(-2).map((l) => `<p>${esc(l)}</p>`).join('')}</div>

    <div class="hand" aria-label="Your hand">
      ${d.player.hand.map((c, i) => cardHtml(c, {
        playable: d.turn === 'player' && !d.busy && c.cost <= d.player.energy,
        key: i + 1,
      })).join('') || '<p class="hand-empty">No cards — end the turn and draw.</p>'}
    </div>

    <footer class="battle-foot">
      <button class="btn btn-end" data-action="end" ${d.turn !== 'player' || d.busy ? 'disabled' : ''}>End turn <kbd>Enter</kbd></button>
      <p class="hint">Click a card — or press <kbd>1</kbd>–<kbd>7</kbd>. Two cards of one suit in a turn trigger a <strong>Surge</strong>.</p>
      <button class="btn btn-ghost" data-action="sound">${isMuted() ? '♪ sound off' : '♪ sound on'}</button>
    </footer>
    ${G.banner ? `<div class="banner"><strong>${esc(G.banner.text)}</strong><span>${esc(G.banner.sub)}</span></div>` : ''}
  </section>`;
}

function renderTitle() {
  const heroes = ['ninth-wave', 'pyre-names', 'gilded-comet', 'coral-ward'].map((id) => makeCard(id));
  app.innerHTML = `
  <section class="title-screen">
    <div class="title-left">
      <div class="title-crown">♛</div>
      <h1>TIDEBOUND</h1>
      <p class="title-sub">DUEL FOR THE DROWNED CROWN</p>
      <p class="title-story">The sea took his court a hundred years ago. Tonight it gives it back —
        one tide, two decks, and a crown that only surfaces for the duelist who commands the water.
        Climb the drowned stair: three keepers, a deck you draft, relics you earn.</p>
      <div class="title-rules">
        <p><strong class="tide-good">Tide +3</strong> his hand lies open · <strong class="tide-good">+6</strong> your cards strike +2</p>
        <p><strong class="tide-bad">Tide −3</strong> he reads your hand · <strong class="tide-bad">−6</strong> his cards strike +2</p>
        <p>${Object.values(SUITS).map((s) => `<span style="color:${s.color}">${s.glyph} ${s.name}</span> ${s.verb}`).join(' · ')}</p>
        <p>Two cards of one suit in a turn trigger a <strong>Surge</strong>.</p>
      </div>
      <div class="title-actions">
        <button class="btn btn-big" data-action="campaign">⚓ Take the stair — 3 duels</button>
        <button class="btn btn-ghost" data-action="quick">Quick duel vs the King</button>
      </div>
    </div>
    <div class="title-right">
      <div class="campaign-map">
        ${OPPONENTS.map((o, i) => `
          <div class="map-node">
            <div class="portrait portrait-map">${portrait(o.portrait, o.hue)}</div>
            <div><strong>${i + 1}. ${esc(o.name)}</strong><span>${esc(o.title)} · ${o.hp} life</span></div>
          </div>${i < 2 ? '<div class="map-stair">⌁ draft a card · take a relic ⌁</div>' : ''}`).join('')}
      </div>
      <div class="hero-fan">${heroes.map((c, i) => `<div class="hero-card" style="--tilt:${(i - 1.5) * 5}deg">${cardHtml(c, { small: true })}</div>`).join('')}</div>
    </div>
  </section>`;
}

function renderDraft() {
  const d = G.duel;
  const step = G.draft.step;
  app.innerHTML = `
  <section class="draft-screen">
    <div class="draft-head">
      <div class="title-crown">✦</div>
      <h1>${esc(d.opp.name)} yields</h1>
      <p>${esc(d.opp.defeatLine)} You have ${G.playerHp} life left. The stair goes up.</p>
      <h2>${step === 'card' ? 'Draft one card into your deck' : 'Take one relic'}</h2>
    </div>
    ${step === 'card'
      ? `<div class="draft-row">${G.draft.cards.map((c) => `
          <div class="draft-pick">${cardHtml(makeCard(c.id))}
          <button class="btn" data-action="draft-card" data-id="${c.id}">Add ${esc(c.name)}</button></div>`).join('')}</div>`
      : `<div class="draft-row">${G.draft.relics.map((r) => `
          <div class="draft-pick relic-pick">${relicIcon(r.icon)}
          <strong>${esc(r.name)}</strong><p>${esc(r.text)}</p>
          <button class="btn" data-action="draft-relic" data-id="${r.id}">Take the ${esc(r.name)}</button></div>`).join('')}</div>`}
    <p class="hint">Deck: ${G.deckIds.length} cards${G.relics.length ? ` · Relics: ${G.relics.map((id) => RELICS.find((r) => r.id === id).name).join(', ')}` : ''} · Next: ${esc(OPPONENTS[G.stage + 1].name)}</p>
  </section>`;
}

function statsHtml() {
  return `<div class="end-stats">
    <div><strong>${G.stats.rounds + 1}</strong><span>rounds</span></div>
    <div><strong>${G.stats.cardsPlayed}</strong><span>cards played</span></div>
    <div><strong>${G.stats.surges}</strong><span>Surges</span></div>
    <div><strong>${G.stats.damageDealt}</strong><span>damage dealt</span></div>
    <div><strong>${G.deckIds.length}</strong><span>cards in deck</span></div>
  </div>`;
}

function renderVictory() {
  app.innerHTML = `
  <section class="end-screen victory">
    <div class="end-portrait">${portrait('king', '#39c2d7')}</div>
    <div class="title-crown">♛</div>
    <h1>THE CROWN SURFACES</h1>
    <p class="title-sub">VICTORY — THE TIDE IS YOURS</p>
    <p class="end-story">${esc(OPPONENTS[2].defeatLine)} Every bell in the sunken city rings once, for you —
      and the deck that did it was built one draft at a time, up the whole drowned stair.</p>
    ${statsHtml()}
    ${G.relics.length ? `<p class="hint">Relics carried: ${G.relics.map((id) => RELICS.find((r) => r.id === id).name).join(' · ')}</p>` : ''}
    <div class="title-actions">
      <button class="btn btn-big" data-action="campaign">⚓ Duel again — new campaign</button>
      <button class="btn btn-ghost" data-action="title">Title</button>
    </div>
  </section>`;
}

function renderDefeat() {
  const d = G.duel;
  app.innerHTML = `
  <section class="end-screen defeat">
    <div class="end-portrait">${portrait(d.opp.portrait, d.opp.hue)}</div>
    <div class="title-crown moon">☾</div>
    <h1>THE SEA KEEPS HIM</h1>
    <p class="title-sub">DEFEAT — THE COURT SINKS AGAIN</p>
    <p class="end-story">Your lantern gutters out under black water, ${d.ai.hp} life short of ${esc(d.opp.name)}.
      Somewhere below, a keeper who cannot drown shuffles his deck and waits for the next captain.
      Push the tide earlier; read his hand before he reads yours.</p>
    ${statsHtml()}
    <div class="title-actions">
      <button class="btn btn-big" data-action="retry-duel">⚓ Retry this duel (keep deck & relics)</button>
      <button class="btn btn-ghost" data-action="campaign">New campaign</button>
    </div>
  </section>`;
}

function render() {
  if (G.screen === 'title') renderTitle();
  else if (G.screen === 'battle') renderBattle();
  else if (G.screen === 'draft') renderDraft();
  else if (G.screen === 'victory') renderVictory();
  else if (G.screen === 'defeat') renderDefeat();
}

// ---------- input ----------
app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = el.dataset.action;
  if (action === 'play') playerPlay(Number(el.dataset.uid));
  else if (action === 'end') endTurn();
  else if (action === 'campaign') startCampaign(false);
  else if (action === 'quick') startCampaign(true);
  else if (action === 'title') { G.screen = 'title'; render(); }
  else if (action === 'draft-card') chooseDraftCard(el.dataset.id);
  else if (action === 'draft-relic') chooseRelic(el.dataset.id);
  else if (action === 'retry-duel') { G.playerHp = G.playerMaxHp; startDuel(); }
  else if (action === 'sound') { setMuted(!isMuted()); render(); }
});

document.addEventListener('keydown', (e) => {
  if (G.screen === 'battle') {
    if (e.key >= '1' && e.key <= '7') {
      const card = G.duel.player.hand[Number(e.key) - 1];
      if (card) playerPlay(card.uid);
    } else if (e.key === 'Enter') endTurn();
  }
  if (e.key === 'm' || e.key === 'M') { setMuted(!isMuted()); render(); }
});

// ---------- screenshot scenes: real game states, staged deterministically ----------
function stageScene(name) {
  if (name === 'title') { G.screen = 'title'; render(); return; }
  seed = 20261218;
  G.stage = 2;
  G.deckIds = [...STARTING_DECK, 'crown-of-stars', 'drowned-stair', 'mangrove-heart'];
  G.relics = ['salt-crown', 'star-compass'];
  G.playerMaxHp = 40;
  G.playerHp = 26;
  startDuel();
  const d = G.duel;
  if (name === 'battle') {
    d.round = 4;
    d.tide = 4;
    d.player.hp = 26; d.player.shield = 6; d.player.energy = 3;
    d.ai.hp = 21; d.ai.poison = 2;
    d.player.hand = ['pyre-names', 'undertow', 'coral-ward', 'star-chart', 'ember-brand'].map(makeCard);
    d.ai.hand = ['ninth-wave', 'widow-thorn', 'barnacle-aegis', 'gilded-comet'].map(makeCard);
    d.table.player = makeCard('moonpull');
    d.table.ai = makeCard('kelp-snare');
    d.log = ['You play Moonpull — tide +4, and his hand lies open.', 'Tide Surge! tide +1, draw 1. Your move, Captain.'];
    G.banner = { text: 'Tide Surge', sub: 'tide +1 · draw 1' };
    render();
  } else if (name === 'victory') {
    d.ai.hp = 0; d.player.hp = 14;
    G.stats = { rounds: 11, cardsPlayed: 34, surges: 6, damageDealt: 71 };
    G.screen = 'victory';
    render();
  } else if (name === 'defeat') {
    d.player.hp = 0; d.ai.hp = 9; d.tide = -5;
    G.stats = { rounds: 9, cardsPlayed: 27, surges: 4, damageDealt: 48 };
    G.screen = 'defeat';
    render();
  } else if (name === 'draft') {
    G.stage = 1;
    d.ai.hp = 0;
    G.draft = { step: 'card', cards: draftOffers(CARD_POOL, G.deckIds, rng), relics: relicOffers(G.relics, rng) };
    G.screen = 'draft';
    render();
  }
}

if (params.get('scene')) stageScene(params.get('scene'));
else render();
