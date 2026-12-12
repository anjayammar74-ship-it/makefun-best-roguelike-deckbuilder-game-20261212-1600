// Run state and the map of terraces. One mutable G object holds the whole
// run; the combat engine and the screens read and write it, and `ui` hooks
// (registered by main.js) let the engine ask for renders and effects
// without importing the DOM layer.

import { CARDS, STARTER_DECK, RELICS, REWARD_POOL } from './data.js';

export const ui = {
  render: () => {},
  floater: () => {},
  sparks: () => {},
  slash: () => {},
  toast: () => {},
  announce: () => {},
};

let uidCounter = 1;
export const nextUid = () => uidCounter++;

export const G = {
  screen: 'title', // title | map | combat | reward | shop | rest | event | treasure | victory | defeat
  seed: 1,
  rngState: 1,
  hp: 72, maxHp: 72, gold: 60,
  deck: [], relics: [],
  map: [], currentNodeId: null, visited: new Set(), reachable: new Set(),
  combat: null, reward: null, shop: null, event: null, treasure: null,
  selectedUid: null, pendingCompost: false, busy: false,
  log: [], stats: null, muted: false, lastNodeType: null,
};

// mulberry32: tiny deterministic RNG so ?seed= runs repeat exactly.
export function rand() {
  G.rngState |= 0;
  G.rngState = (G.rngState + 0x6D2B79F5) | 0;
  let t = Math.imul(G.rngState ^ (G.rngState >>> 15), 1 | G.rngState);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));
export const pick = (arr) => arr[Math.floor(rand() * arr.length)];
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function weightedPick(items) {
  const total = items.reduce((sum, it) => sum + (it.w || 1), 0);
  let roll = rand() * total;
  for (const it of items) { roll -= it.w || 1; if (roll <= 0) return it; }
  return items[items.length - 1];
}

export const cardDef = (id) => CARDS[id];
export const makeCard = (id, up = false) => ({ uid: nextUid(), id, up });
export const hasRelic = (id) => G.relics.includes(id);

export function logEvent(text) {
  G.log.unshift(text);
  G.log = G.log.slice(0, 6);
}

export function healPlayer(amount, quiet = false) {
  const before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + amount);
  const healed = G.hp - before;
  if (healed > 0 && !quiet) logEvent(`Wren heals ${healed} HP.`);
  return healed;
}

export function addRelic(id) {
  if (hasRelic(id)) return false;
  G.relics.push(id);
  if (id === 'amberheart') { G.maxHp += 10; healPlayer(10, true); }
  logEvent(`Relic gained: ${RELICS[id].name}.`);
  return true;
}

export function randomRelic() {
  const pool = Object.keys(RELICS).filter((id) => !hasRelic(id));
  return pool.length ? pick(pool) : null;
}

export function randomRewardCards(count = 3) {
  const weights = { common: 55, uncommon: 32, rare: 13 };
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 200) {
    const id = pick(REWARD_POOL);
    if (chosen.includes(id)) continue;
    if (rand() * 100 > weights[CARDS[id].rarity] + 30) continue;
    chosen.push(id);
  }
  while (chosen.length < count) {
    const id = pick(REWARD_POOL);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}

// The climb: 8 terraces of 3 rooms, then the Mother of Thorns at the top.
// Row types are shuffled per row so every run asks different questions.
const ROW_RECIPES = [
  ['combat', 'combat', 'combat'],
  ['combat', 'event', 'combat'],
  ['shop', 'combat', 'rest'],
  ['elite', 'combat', 'event'],
  ['treasure', 'combat', 'shop'],
  ['combat', 'elite', 'rest'],
  ['event', 'shop', 'combat'],
  ['rest', 'combat', 'rest'],
];

export function generateMap() {
  const rows = ROW_RECIPES.map((recipe, row) =>
    shuffle(recipe).map((type, col) => ({
      id: `r${row}c${col}`, row, col, type, next: [],
    })));
  rows.push([{ id: 'boss', row: 8, col: 1, type: 'boss', next: [] }]);
  for (let row = 0; row < 7; row++) {
    for (const node of rows[row]) {
      const targets = rows[row + 1].filter((n) => Math.abs(n.col - node.col) <= 1);
      // Keep the straight path plus one diagonal, so routes branch and merge.
      const straight = targets.find((n) => n.col === node.col);
      const diagonals = targets.filter((n) => n.col !== node.col);
      node.next = [straight.id];
      if (diagonals.length && rand() < 0.85) node.next.push(pick(diagonals).id);
      node.next = [...new Set(node.next)];
    }
    // Every room above must be reachable from somewhere below.
    for (const above of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(above.id))) {
        const below = rows[row].reduce((best, n) =>
          Math.abs(n.col - above.col) < Math.abs(best.col - above.col) ? n : best);
        below.next.push(above.id);
      }
    }
  }
  for (const node of rows[7]) node.next = ['boss'];
  return rows;
}

export const allNodes = () => G.map.flat();
export const nodeById = (id) => allNodes().find((n) => n.id === id);

export function newRun(seed) {
  G.seed = seed;
  G.rngState = seed >>> 0 || 1;
  G.hp = 72; G.maxHp = 72; G.gold = 60;
  G.deck = STARTER_DECK.map((id) => makeCard(id));
  G.relics = [];
  G.map = generateMap();
  G.currentNodeId = null;
  G.visited = new Set();
  G.reachable = new Set(G.map[0].map((n) => n.id));
  G.combat = null; G.reward = null; G.shop = null; G.event = null; G.treasure = null;
  G.selectedUid = null; G.pendingCompost = false; G.busy = false;
  G.log = ['Wren climbs into the glass. The Mother is waiting at the top.'];
  G.stats = { combatsWon: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, turns: 0, floor: 0 };
  G.screen = 'map';
}

export function currentFloor() {
  if (G.combat && G.screen === 'combat') return G.combat.row + 1;
  const node = G.currentNodeId ? nodeById(G.currentNodeId) : null;
  return node ? node.row + 1 : 0;
}

export function completeNode(node) {
  G.visited.add(node.id);
  G.currentNodeId = node.id;
  G.stats.floor = Math.max(G.stats.floor, node.row + 1);
  G.reachable = new Set(node.next);
}

export function saveRun() {
  try {
    localStorage.setItem('glassgarden-run', JSON.stringify({
      seed: G.seed, hp: G.hp, maxHp: G.maxHp, gold: G.gold,
      deck: G.deck.map((c) => [c.id, c.up]), relics: G.relics,
      map: G.map, currentNodeId: G.currentNodeId,
      visited: [...G.visited], reachable: [...G.reachable], stats: G.stats,
    }));
  } catch { /* storage is a convenience, never required */ }
}

export function loadRun() {
  try {
    const raw = localStorage.getItem('glassgarden-run');
    if (!raw) return false;
    const s = JSON.parse(raw);
    G.seed = s.seed; G.rngState = (s.seed * 2654435761) >>> 0;
    G.hp = s.hp; G.maxHp = s.maxHp; G.gold = s.gold;
    G.deck = s.deck.map(([id, up]) => makeCard(id, up));
    G.relics = s.relics; G.map = s.map;
    G.currentNodeId = s.currentNodeId;
    G.visited = new Set(s.visited); G.reachable = new Set(s.reachable);
    G.stats = s.stats; G.combat = null; G.screen = 'map';
    G.log = ['The climb resumes where Wren left it.'];
    return true;
  } catch { return false; }
}

export function clearSave() {
  try { localStorage.removeItem('glassgarden-run'); } catch { /* ignore */ }
}
export function hasSave() {
  try { return !!localStorage.getItem('glassgarden-run'); } catch { return false; }
}
