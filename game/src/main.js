// Tidebound engine: you and the Drowned King trade turns over one shared tide.
// The tide is the whole game — it reveals hands, sharpens cards, and decides whose court rules.
import { SUITS, buildDeck, cardById, seededRng } from './cards.js';
import { sound } from './audio.js';

const params = new URLSearchParams(location.search);
const rng = seededRng(Number(params.get('seed') ?? (Date.now() % 100000)));
const $ = (id) => document.getElementById(id);
const MAX_HP = 34;

const state = {
  round: 1, tide: 0, over: false, busy: false, started: false,
  you: fighter(), foe: fighter(),
  playedYou: [], playedFoe: [], suitsThisTurn: {},
};
function fighter() {
  return { hp: MAX_HP, shield: 0, poison: 0, energy: 3, maxEnergy: 3, hand: [], deck: [], discard: [] };
}

function log(html) { $('log').innerHTML = html; }
function draw(who, n) {
  for (let i = 0; i < n; i++) {
    if (!who.deck.length) { who.deck = who.discard.splice(0).reverse(); }
    if (who.deck.length && who.hand.length < 7) who.hand.push(who.deck.pop());
  }
}

// Tide bonus: at |tide| >= 6 the favoured side's damage cards strike +2.
const tideBonus = (isYou) => ((isYou && state.tide >= 6) || (!isYou && state.tide <= -6) ? 2 : 0);
const foeRevealed = () => state.tide >= 3;
const yourHandRevealed = () => state.tide <= -3; // he reads you, and his AI plays around your guard

function damage(target, amount) {
  const soaked = Math.min(target.shield, amount);
  target.shield -= soaked;
  target.hp -= amount - soaked;
  return amount - soaked;
}

function applyCard(card, actor, target, isYou) {
  const notes = [];
  if (card.tide) {
    state.tide = Math.max(-6, Math.min(6, state.tide + (isYou ? card.tide : -card.tide)));
    notes.push(`the tide moves to <b>${state.tide > 0 ? '+' : ''}${state.tide}</b>`);
    sound.tide();
  }
  if (card.dmg) {
    const dealt = damage(target, card.dmg + tideBonus(isYou));
    notes.push(`<b>${dealt}</b> damage${tideBonus(isYou) ? ' (tide-sharpened)' : ''}`);
    sound.hurt();
  }
  if (card.poison) { target.poison += card.poison; notes.push(`poison <b>${target.poison}</b>`); }
  if (card.shield) { actor.shield += card.shield; notes.push(`<b>${actor.shield}</b> shield`); sound.shield(); }
  if (card.heal) { actor.hp = Math.min(MAX_HP, actor.hp + card.heal); notes.push(`mends <b>${card.heal}</b>`); }
  if (card.energy) { actor.energy += card.energy; notes.push(`+<b>${card.energy}</b> energy`); }
  if (card.draw) { draw(actor, card.draw); notes.push(`draws <b>${card.draw}</b>`); }
  return notes;
}

function playFromHand(who, target, isYou, index) {
  const card = cardById(who.hand[index]);
  if (!card || card.cost > who.energy || state.over) return false;
  who.hand.splice(index, 1);
  who.energy -= card.cost;
  who.discard.push(card.id);
  (isYou ? state.playedYou : state.playedFoe).push(card.id);
  sound.play(card.suit);
  const notes = applyCard(card, who, target, isYou);
  // Surge: the second card of one suit in a turn ripples — +3 damage, or +3 shield if harmless.
  state.suitsThisTurn[card.suit] = (state.suitsThisTurn[card.suit] ?? 0) + 1;
  if (state.suitsThisTurn[card.suit] === 2) {
    sound.surge();
    if (card.dmg || card.poison) { damage(target, 3); notes.push('<b>SURGE +3</b>'); }
    else { who.shield += 3; notes.push('<b>SURGE +3 shield</b>'); }
  }
  log(`${isYou ? 'You play' : 'The King plays'} <b>${card.name}</b> — ${notes.join(', ')}.`);
  render();
  checkEnd();
  return true;
}

function checkEnd() {
  if (state.over) return true;
  if (state.foe.hp <= 0 || state.you.hp <= 0) {
    state.over = true;
    const won = state.foe.hp <= 0;
    setTimeout(() => showEnd(won), 650);
    return true;
  }
  return false;
}

function startTurn(who, isYou) {
  who.maxEnergy = Math.min(6, 2 + state.round);
  who.energy = who.maxEnergy;
  who.shield = 0;
  state.suitsThisTurn = {};
  if (isYou) state.playedYou = []; else state.playedFoe = [];
  if (who.poison > 0) {
    who.hp -= who.poison;
    log(`${isYou ? 'Your' : "The King's"} poison festers for <b>${who.poison}</b>.`);
    who.poison = Math.max(0, who.poison - 1);
    if (checkEnd()) { render(); return; }
  }
  draw(who, 2);
  render();
}

// The King's brain: value every affordable card, keep the tide his, finish when he can.
function aiValue(card) {
  let v = (card.dmg ?? 0) * 1.4 + (card.poison ?? 0) * 2.2 + (card.shield ?? 0) * 0.8
    + (card.heal ?? 0) * (state.foe.hp < 16 ? 1.3 : 0.5) + (card.draw ?? 0) * 2.4 + (card.energy ?? 0) * 1.6;
  if (card.tide) v += card.tide * (state.tide > -3 ? 2.6 : 1.1); // he fights hardest to keep his hand hidden
  if (yourHandRevealed() && state.you.shield >= 8 && card.dmg) v -= 3; // he sees your guard and waits
  if ((state.suitsThisTurn[card.suit] ?? 0) === 1) v += 3.2; // chase the Surge
  if (card.dmg && card.dmg + tideBonus(false) >= state.you.hp + state.you.shield) v += 100;
  return v / (card.cost + 0.4);
}

async function foeTurn() {
  state.busy = true;
  $('turn-word').textContent = 'the King is thinking…';
  render();
  await wait(750);
  startTurn(state.foe, false);
  for (let guard = 0; guard < 8 && !state.over; guard++) {
    let best = -1, bestV = 0.9;
    state.foe.hand.forEach((id, i) => {
      const c = cardById(id);
      if (c.cost <= state.foe.energy && aiValue(c) > bestV) { bestV = aiValue(c); best = i; }
    });
    if (best < 0) break;
    playFromHand(state.foe, state.you, false, best);
    await wait(880);
  }
  if (state.over) return;
  state.round++;
  state.busy = false;
  $('turn-word').textContent = 'your move';
  startTurn(state.you, true);
  log(`Round <b>${state.round}</b>. ${foeRevealed() ? 'His hand lies open to the tide.' : 'The court holds its breath.'}`);
  render();
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Rendering ----------
function cardEl(id, { faceUp = true, key = null, affordable = true } = {}) {
  const el = document.createElement('article');
  if (!faceUp) { el.className = 'card back'; el.innerHTML = '<span>♛</span>'; return el; }
  const c = cardById(id);
  el.className = `card ${c.suit}${c.rare ? ' rare' : ''}${affordable ? '' : ' unaffordable'}`;
  el.innerHTML = `<span class="cost">${c.cost}</span>
    <div class="suitline"><span>${SUITS[c.suit].label}</span><span>${c.rare ? '✦' : SUITS[c.suit].word}</span></div>
    <div class="glyph">${SUITS[c.suit].glyph}</div><h3>${c.name}</h3><p>${c.text}</p>
    ${key ? `<span class="key">${key}</span>` : ''}`;
  el.title = `${c.name} — ${c.text}`;
  return el;
}

function statusChips(who) {
  const chips = [];
  if (who.shield) chips.push(`<span class="chip">⛨ ${who.shield} shield</span>`);
  if (who.poison) chips.push(`<span class="chip">☠ ${who.poison} poison</span>`);
  return chips.join('') || '<span class="chip">no ward, no venom</span>';
}

function render() {
  const { you, foe } = state;
  $('you-hp').textContent = `${Math.max(0, you.hp)} / ${MAX_HP}`;
  $('foe-hp').textContent = `${Math.max(0, foe.hp)} / ${MAX_HP}`;
  $('you-hp-fill').style.width = `${Math.max(0, you.hp) / MAX_HP * 100}%`;
  $('foe-hp-fill').style.width = `${Math.max(0, foe.hp) / MAX_HP * 100}%`;
  $('you-status').innerHTML = statusChips(you);
  $('foe-status').innerHTML = statusChips(foe) + (foeRevealed() ? '<span class="chip">👁 hand revealed</span>' : '');
  $('you-deck').textContent = you.deck.length;
  $('foe-deck').textContent = foe.deck.length;
  $('energy-orbs').innerHTML = Array.from({ length: you.maxEnergy }, (_, i) =>
    `<span class="${i < you.energy ? '' : 'spent'}">●</span>`).join('');
  $('energy-word').textContent = `${you.energy} ENERGY`;
  $('round-word').textContent = `ROUND ${state.round}`;
  $('score-word').textContent = `you ${Math.max(0, you.hp)} — ${Math.max(0, foe.hp)} the King`;

  const pct = (state.tide + 6) / 12 * 100;
  $('tide-moon').style.left = `${pct}%`;
  const fill = $('tide-fill');
  fill.style.left = `${Math.min(50, pct)}%`;
  fill.style.width = `${Math.abs(pct - 50)}%`;
  $('tide-word').textContent = state.tide === 0 ? 'THE TIDE IS STILL'
    : state.tide > 0 ? `YOUR TIDE +${state.tide}` : `HIS TIDE ${state.tide}`;

  const foeHand = $('foe-hand');
  foeHand.replaceChildren(...foe.hand.map((id) => cardEl(id, { faceUp: foeRevealed() })));
  const yourHand = $('your-hand');
  yourHand.replaceChildren(...you.hand.map((id, i) => {
    const el = cardEl(id, { key: i + 1, affordable: cardById(id).cost <= you.energy && !state.busy });
    el.tabIndex = 0;
    el.addEventListener('click', () => { if (!state.busy && state.started) playFromHand(you, foe, true, i); });
    return el;
  }));
  $('played-you').replaceChildren(...state.playedYou.map((id) => cardEl(id)));
  $('played-foe').replaceChildren(...state.playedFoe.map((id) => cardEl(id)));
  $('end-turn').disabled = state.busy || state.over || !state.started;
}

// ---------- Screens ----------
function showTitle() {
  $('overlay-panel').innerHTML = `
    <div class="crown">♛</div>
    <h1>TIDEBOUND</h1>
    <h2>DUEL FOR THE DROWNED CROWN</h2>
    <p>The sea took his court a hundred years ago. Tonight it gives it back — one tide, two decks,
    and a crown that only surfaces for the duelist who commands the water. Push the tide to
    <b>+3</b> and his hand lies open; hold it at <b>+6</b> and every card you play strikes harder.
    Let it fall, and he reads <em>your</em> hand instead.</p>
    <div class="suits">
      <span class="ember"><b>♨</b>EMBER<br>strike</span>
      <span class="tide"><b>≋</b>TIDE<br>move the water</span>
      <span class="thorn"><b>♧</b>THORN<br>guard &amp; poison</span>
      <span class="star"><b>✦</b>STAR<br>bend luck</span>
    </div>
    <p>Two cards of one suit in a turn trigger a <b>Surge</b>. First to sink the other takes the crown.</p>
    <button id="begin" type="button">⚓ &nbsp;Take the duel</button>`;
  $('overlay').classList.add('show');
  $('begin').addEventListener('click', begin);
}

function showEnd(won) {
  if (won) sound.win(); else sound.lose();
  $('overlay-panel').innerHTML = won ? `
    <div class="crown">♛</div><h1>THE CROWN SURFACES</h1><h2>VICTORY — THE TIDE IS YOURS</h2>
    <p>The Drowned King bows beneath the ninth wave, and the court rises dripping into moonlight.
    Every bell in the sunken city rings once, for you.</p>
    <div class="stats"><span><b>${state.round}</b>rounds</span><span><b>${Math.max(0, state.you.hp)}</b>life left</span><span><b>${state.tide > 0 ? '+' : ''}${state.tide}</b>final tide</span></div>
    <button id="again" type="button">⚓ &nbsp;Duel again</button>` : `
    <div class="crown">☾</div><h1>THE SEA KEEPS HIM</h1><h2>DEFEAT — THE COURT SINKS AGAIN</h2>
    <p>Your lantern gutters out under black water. Somewhere below, a king who cannot drown
    shuffles his deck and waits for the next captain.</p>
    <div class="stats"><span><b>${state.round}</b>rounds</span><span><b>${Math.max(0, state.foe.hp)}</b>his life left</span><span><b>${state.tide}</b>final tide</span></div>
    <button id="again" type="button">⚓ &nbsp;Duel again</button>`;
  $('overlay').classList.add('show');
  $('again').addEventListener('click', () => location.reload());
}

function begin() {
  state.started = true;
  $('overlay').classList.remove('show');
  sound.deal();
  log('The King deals from a deck of wet ivory. <b>Your move, Captain.</b>');
  render();
}

function setup() {
  state.you.deck = buildDeck(rng);
  state.foe.deck = buildDeck(rng);
  draw(state.you, 5);
  draw(state.foe, 5);
  render();
  showTitle();
}

// Deterministic screenshot states: real renders of this same code, posed mid-duel.
function poseShot(kind) {
  setup();
  state.started = true;
  state.round = 4;
  state.you.hp = 26; state.foe.hp = 21;
  state.you.shield = 6; state.foe.poison = 2;
  state.you.maxEnergy = 5; state.you.energy = 4;
  state.you.hand = ['pyre-of-names', 'undertow', 'coral-ward', 'star-chart', 'ember-brand'];
  state.foe.hand = ['ninth-wave', 'widows-thorn', 'barnacle-aegis', 'gilded-comet'];
  state.playedYou = ['moonpull'];
  state.playedFoe = ['kelp-snare'];
  state.tide = 4;
  if (kind === 'title') { state.tide = 0; render(); return; }
  $('overlay').classList.remove('show');
  if (kind === 'win') { state.foe.hp = 0; state.you.hp = 14; state.round = 7; render(); showEnd(true); return; }
  if (kind === 'loss') { state.you.hp = 0; state.foe.hp = 9; state.tide = -5; state.round = 8; render(); showEnd(false); return; }
  log('You play <b>Moonpull</b> — the tide moves to <b>+4</b>, and his hand lies open. <b>Your move.</b>');
  render();
}

$('end-turn').addEventListener('click', () => { if (!state.busy && state.started && !state.over) foeTurn(); });
$('sound').addEventListener('click', (e) => {
  e.currentTarget.textContent = sound.toggle() ? '♪ sound on' : '♪ sound off';
  e.currentTarget.setAttribute('aria-pressed', String(sound.on));
});
document.addEventListener('keydown', (e) => {
  if (!state.started || state.busy || state.over) return;
  if (e.key === 'Enter') foeTurn();
  const i = Number(e.key) - 1;
  if (i >= 0 && i < state.you.hand.length) playFromHand(state.you, state.foe, true, i);
});

// A slow brass shimmer on the tide moon keeps the table feeling alive between turns.
setInterval(() => {
  const moon = $('tide-moon');
  if (moon) moon.style.textShadow = `0 0 ${10 + Math.round(6 * Math.sin(Date.now() / 700))}px var(--tide)`;
}, 240);

const shot = params.get('shot');
if (shot) poseShot(shot); else setup();
