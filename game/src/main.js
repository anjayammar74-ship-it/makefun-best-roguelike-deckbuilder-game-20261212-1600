// Boot, input and effects. Mouse: click a card then a pest, or drag the
// card onto one. Keyboard: 1-9 select/play, E end turn, Esc cancel,
// M mute. Also the ?shot= poses used to take the entry's screenshots
// from real game state, and ?seed= for reproducible runs.

import { G, ui, newRun, makeCard, addRelic, logEvent } from './state.js';
import { render, handleAction } from './screens.js';
import { startCombat, playCard, endTurn } from './combat.js';
import { sfx, setMuted } from './audio.js';

const fxLayer = () => document.getElementById('fx');

function floater(el, text, color = '#fff', size = 28, yOffset = 0) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const node = document.createElement('div');
  node.className = 'floater';
  node.textContent = text;
  node.style.left = `${rect.left + rect.width / 2}px`;
  node.style.top = `${rect.top + rect.height / 3 + yOffset}px`;
  node.style.color = color;
  node.style.fontSize = `${size}px`;
  fxLayer().appendChild(node);
  setTimeout(() => node.remove(), 1150);
}

function sparks(el, color = '#ffd166', count = 12) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  for (let i = 0; i < count; i++) {
    const node = document.createElement('div');
    node.className = 'spark';
    const size = 5 + Math.random() * 7;
    node.style.width = `${size}px`;
    node.style.height = `${size}px`;
    node.style.left = `${rect.left + rect.width / 2}px`;
    node.style.top = `${rect.top + rect.height / 3}px`;
    node.style.background = color;
    node.style.setProperty('--dx', `${(Math.random() - 0.5) * 190}px`);
    node.style.setProperty('--dy', `${(Math.random() - 0.7) * 170}px`);
    fxLayer().appendChild(node);
    setTimeout(() => node.remove(), 750);
  }
}

function slash(el) {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const node = document.createElement('div');
  node.className = 'slash';
  node.style.left = `${rect.left + rect.width / 2}px`;
  node.style.top = `${rect.top + rect.height / 3}px`;
  fxLayer().appendChild(node);
  setTimeout(() => node.remove(), 340);
}

let toastTimer = null;
function toast(text) {
  document.querySelectorAll('.toast').forEach((n) => n.remove());
  const node = document.createElement('div');
  node.className = 'toast';
  node.textContent = text;
  document.body.appendChild(node);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => node.remove(), 2700);
}

ui.render = render;
ui.floater = floater;
ui.floaterOnHero = (text, color, size) => floater(document.querySelector('[data-hero]'), text, color, size);
ui.sparks = sparks;
ui.slash = slash;
ui.toast = toast;
ui.announce = (text) => { document.getElementById('sr-status').textContent = text; };

/* ---------------- input ---------------- */

let dragSuppressUntil = 0;

document.addEventListener('click', (event) => {
  if (Date.now() < dragSuppressUntil) return;
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  handleAction(el.dataset.action, el, event);
});

let drag = null;
document.addEventListener('pointerdown', (event) => {
  const cardEl = event.target.closest('.hand .card');
  if (!cardEl || G.screen !== 'combat' || G.busy) return;
  drag = {
    uid: Number(cardEl.dataset.uid), el: cardEl,
    startX: event.clientX, startY: event.clientY, active: false,
  };
});
document.addEventListener('pointermove', (event) => {
  if (!drag) return;
  const dx = event.clientX - drag.startX;
  const dy = event.clientY - drag.startY;
  if (!drag.active && Math.hypot(dx, dy) > 14) {
    drag.active = true;
    drag.el.style.zIndex = '40';
    drag.el.style.transition = 'none';
  }
  if (drag.active) {
    drag.el.style.transform = `translate(${dx}px, ${dy - 30}px) rotate(0deg) scale(1.08)`;
  }
});
document.addEventListener('pointerup', async (event) => {
  if (!drag) return;
  const finished = drag;
  drag = null;
  if (!finished.active) return;
  dragSuppressUntil = Date.now() + 250;
  finished.el.style.transform = '';
  finished.el.style.transition = '';
  const under = document.elementFromPoint(event.clientX, event.clientY);
  const enemyEl = under && under.closest ? under.closest('[data-enemy-uid]') : null;
  if (enemyEl) {
    await playCard(finished.uid, Number(enemyEl.dataset.enemyUid));
  } else if (finished.startY - event.clientY > 90) {
    await playCard(finished.uid);
  } else {
    render();
  }
});

document.addEventListener('keydown', async (event) => {
  if (event.key === 'm' || event.key === 'M') {
    G.muted = setMuted(!G.muted);
    render();
    return;
  }
  if (event.key === 'Escape') {
    if (G.modal) { G.modal = null; render(); }
    else if (G.selectedUid !== null) { G.selectedUid = null; render(); }
    return;
  }
  if (G.screen !== 'combat' || G.busy || G.modal) return;
  if (event.key === 'e' || event.key === 'E' || event.key === 'Enter') {
    event.preventDefault();
    await endTurn();
    return;
  }
  const num = Number(event.key);
  if (num >= 1 && num <= 9 && G.combat && G.combat.hand[num - 1]) {
    const card = G.combat.hand[num - 1];
    const el = document.querySelector(`[data-card-uid="${card.uid}"]`);
    if (el) handleAction('card', el, event);
  }
});

/* ---------------- screenshot poses & boot ---------------- */

function richDeck() {
  ['sunspike', 'pollenburst', 'glassshards', 'mirrorleaf', 'nightshade', 'ironwood']
    .forEach((id) => G.deck.push(makeCard(id)));
  G.deck[0].up = true;
}

function shotPose(name, seed) {
  newRun(seed);
  richDeck();
  G.gold = 137;
  if (name === 'title') { G.screen = 'title'; return; }
  if (name === 'map') {
    ['sunlens', 'thorncrown', 'pollencompass'].forEach(addRelic);
    G.hp = 54;
    const path = [G.map[0][1], G.map[1][1], G.map[2][0], G.map[3][1]];
    path.forEach((node) => G.visited.add(node.id));
    G.currentNodeId = path[path.length - 1].id;
    G.reachable = new Set(path[path.length - 1].next);
    G.stats.floor = 4;
    logEvent('Elite pruned on terrace 4. Three roads climb from here.');
    G.screen = 'map';
    return;
  }
  if (name === 'reward') {
    ['sunlens', 'wateringcan'].forEach(addRelic);
    G.hp = 47;
    G.stats.floor = 4;
    G.currentNodeId = G.map[3][0].id;
    G.visited.add(G.currentNodeId);
    G.reward = {
      gold: 46, healed: 4, nodeType: 'elite',
      cards: ['elderbloom', 'swarmofbees', 'mirrorleaf'], relic: 'moonmoth',
    };
    logEvent('Elite pruned! Choose a seed for the deck.');
    G.screen = 'reward';
    return;
  }
  if (name === 'boss') {
    ['sunlens', 'thorncrown', 'seedvault', 'amberheart'].forEach(addRelic);
    G.hp = 49;
    const bossNode = G.map[8][0];
    G.map[7].forEach((node) => G.visited.add(node.id));
    startCombat(bossNode);
    const boss = G.combat.enemies[0];
    boss.hp = 78;
    boss.block = 10;
    boss.status.poison = 6;
    boss.status.vuln = 1;
    boss.intent = { kind: 'attack', dmg: 11, label: 'Vine Lash' };
    G.combat.hand = ['sunbeam', 'ironwood', 'nightshade', 'photosynth', 'seedshot']
      .map((id) => makeCard(id));
    G.combat.energy = 4;
    G.combat.block = 12;
    G.combat.status.str = 2;
    G.combat.status.thorns = 3;
    G.combat.turn = 5;
    G.log = [
      'Blight bites the Mother for 6. She is Exposed!',
      'Wren plays Ironwood. Block 12.',
      'The Mother calls her brood — then thinks better of it.',
      'Turn 5 on the top terrace. Finish the pruning.',
    ];
    return;
  }
  // Default pose: mid-combat, two pests, a full hand, intents showing.
  ['sunlens', 'thorncrown', 'seedvault'].forEach(addRelic);
  G.hp = 58;
  const node = G.map[4].find((n) => n.type === 'combat') || G.map[4][1];
  node.type = 'combat';
  startCombat(node);
  while (G.combat.enemies.length < 2) {
    const extra = { ...G.combat.enemies[0], uid: 9000 + G.combat.enemies.length, status: { ...G.combat.enemies[0].status } };
    G.combat.enemies.push(extra);
  }
  const [first, second] = G.combat.enemies;
  Object.assign(first, { id: 'moldbrute', kind: 'brute', name: 'Mold Brute', maxHp: 58 });
  first.hp = 36;
  first.status.poison = 4;
  first.status.vuln = 1;
  first.intent = { kind: 'attack', dmg: 13, label: 'Slam' };
  Object.assign(second, { id: 'glasswasp', kind: 'wasp', name: 'Glass Wasp', maxHp: 34 });
  second.hp = 29;
  second.block = 6;
  second.status.str = 1;
  second.intent = { kind: 'attack', dmg: 4, hits: 2, label: 'Twin Sting' };
  G.combat.hand = ['glassshards', 'bramblewall', 'thornlash', 'rainbarrel', 'sunspike']
    .map((id, i) => makeCard(id, i === 4));
  G.combat.energy = 3;
  G.combat.block = 9;
  G.combat.status.str = 1;
  G.combat.status.thorns = 3;
  G.combat.turn = 3;
  G.log = [
    'Thorn Lash: 5 damage, Blight +3. It is Exposed!',
    'Wren plays Barkguard. Block 9.',
    'Turn 3 — two intents to answer. Spend Energy wisely.',
  ];
}

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
if (params.get('shot')) {
  shotPose(params.get('shot'), seed);
} else if (params.get('seed')) {
  newRun(seed);
} else {
  G.screen = 'title';
  G.stats = { combatsWon: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0, floor: 0 };
}
render();
sfx('click');

// A small handle for automated play-tests; harmless in the browser.
window.__glassgarden = { G, handleAction, playCard, endTurn, render };
