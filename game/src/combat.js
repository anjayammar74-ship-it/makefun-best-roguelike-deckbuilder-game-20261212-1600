// The combat engine: turns, energy, intents, status effects, damage.
// Async with short sleeps so cards fly, numbers land, and pests lunge
// one at a time instead of everything resolving in a single frame.

import { CARDS, ENEMIES } from './data.js';
import {
  G, ui, rand, randInt, pick, shuffle, weightedPick, hasRelic, logEvent,
  healPlayer, randomRewardCards, randomRelic, completeNode, nodeById,
  saveRun, clearSave, nextUid,
} from './state.js';
import { sfx } from './audio.js';

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const blankStatus = () => ({ str: 0, weak: 0, vuln: 0, poison: 0, thorns: 0, roots: 0, bloom: 0 });

// Upgraded cards get their numbers boosted; describeCard rebuilds the
// card text from the effective effects so upgrades always read true.
export function effectiveFx(card) {
  const def = CARDS[card.id];
  const fx = { ...def.fx };
  if (card.up && def.up) {
    for (const [key, boost] of Object.entries(def.up)) {
      if (key === 'hit' && fx.hits) fx.hits = fx.hits.map((h) => h + boost);
      else if (key === 'powerUp') fx.powerUp = true;
      else if (typeof fx[key] === 'number') fx[key] += boost;
    }
  }
  return fx;
}

export function describeCard(card) {
  const fx = effectiveFx(card);
  const parts = [];
  if (fx.power === 'roots') parts.push(`At the start of your turn, gain <b>${fx.powerUp ? 7 : 4}</b> Block.`);
  if (fx.power === 'bloom') parts.push(`Each turn: heal <b>${fx.powerUp ? 5 : 3}</b>, gain <b>1</b> Strength.`);
  if (fx.exhaustHand) parts.push('Compost a card from your hand.');
  if (fx.selfDmg) parts.push(`Lose <b>${fx.selfDmg}</b> HP.`);
  if (fx.dmg) parts.push(`Deal <b>${fx.dmg}</b> damage${fx.dmgFromBlock ? ' plus half your Block' : ''}.`);
  if (fx.hits) parts.push(`Deal <b>${fx.hits[0]}</b> damage <b>${fx.hits.length}</b> times.`);
  if (fx.aoe) parts.push(`Deal <b>${fx.aoe}</b> damage to ALL enemies.`);
  if (fx.block) parts.push(`Gain <b>${fx.block}</b> Block.`);
  if (fx.blockPerCard) parts.push(`Gain Block equal to <b>${fx.blockPerCard}×</b> cards in hand.`);
  if (fx.poison) parts.push(`Apply <b>${fx.poison}</b> Blight.`);
  if (fx.aoePoison) parts.push(`Apply <b>${fx.aoePoison}</b> Blight to ALL.`);
  if (fx.weak) parts.push(`Apply <b>${fx.weak}</b> Wilted.`);
  if (fx.vuln) parts.push(`Apply <b>${fx.vuln}</b> Exposed.`);
  if (fx.str) parts.push(`Gain <b>${fx.str}</b> Strength.`);
  if (fx.thorns) parts.push(`Gain <b>${fx.thorns}</b> Thorns.`);
  if (fx.energy) parts.push(`Gain <b>${fx.energy}</b> Energy.`);
  if (fx.draw) parts.push(`Draw <b>${fx.draw}</b> card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.heal) parts.push(`Heal <b>${fx.heal}</b> HP.`);
  if (fx.killGold) parts.push(`If this kills, gain <b>${fx.killGold}</b> gold.`);
  if (fx.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}

export function cardNeedsTarget(card) {
  const fx = effectiveFx(card);
  return Boolean(fx.dmg || fx.hits || fx.poison || fx.weak || fx.vuln);
}

function makeEnemy(id, row) {
  const def = ENEMIES[id];
  // Pests toughen as Wren climbs; elites and the Mother are already sized.
  const scale = def.boss ? 1 : def.elite ? 1 + row * 0.015 : 1 + row * 0.04;
  const hp = Math.round(def.hp * scale) + randInt(-2, 3);
  const enemy = {
    uid: nextUid(), id, kind: def.kind, name: def.name, blurb: def.blurb,
    hp, maxHp: hp, block: 0, status: blankStatus(), intent: null,
    elite: Boolean(def.elite), boss: Boolean(def.boss), enraged: false, lastKinds: [],
  };
  enemy.intent = chooseIntent(enemy);
  return enemy;
}

function chooseIntent(enemy) {
  const def = ENEMIES[enemy.id];
  let moves = def.moves;
  if (enemy.boss && G.combat && G.combat.enemies.filter((e) => e.hp > 0).length >= 3) {
    moves = moves.filter((m) => m.kind !== 'summon');
  }
  let move = weightedPick(moves);
  // No pest buffs or turtles three turns running; variety keeps plans honest.
  if (enemy.lastKinds.length >= 2 && enemy.lastKinds.every((k) => k === move.kind)
      && (move.kind === 'buff' || move.kind === 'defend')) {
    move = weightedPick(moves.filter((m) => m.kind !== move.kind)) || move;
  }
  return { ...move };
}

function encounterFor(node) {
  const row = node.row;
  if (node.type === 'boss') return ['motherofthorns'];
  if (node.type === 'elite') return [pick(['kilntortoise', 'widowmoth'])];
  const tier1 = ['aphidhound', 'rustmite', 'thornimp'];
  const tier2 = ['glasswasp', 'moldbrute', 'suneater'];
  if (row === 0) return [pick(tier1)];
  // Pairs are always two different pests: mixed intents make better plans.
  const pair = (a, b) => {
    const first = pick(a);
    let second = pick(b);
    let guard = 0;
    while (second === first && guard++ < 20) second = pick(b);
    return [first, second];
  };
  if (row <= 2) return rand() < 0.45 ? pair(tier1, tier1) : [pick([...tier1, ...tier2])];
  if (row <= 5) return rand() < 0.6 ? pair(tier2, tier1) : [pick(tier2)];
  return pair(tier2, [...tier1, ...tier2]);
}

export function startCombat(node) {
  const enemies = encounterFor(node).map((id) => makeEnemy(id, node.row));
  G.combat = {
    nodeId: node.id, nodeType: node.type, row: node.row,
    enemies,
    drawPile: shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, block: 0, status: blankStatus(),
    turn: 0, over: false,
  };
  if (hasRelic('thorncrown')) G.combat.status.thorns += 3;
  if (hasRelic('glassboots')) G.combat.block += 7;
  if (hasRelic('irontrowel')) G.combat.status.str += 1;
  G.selectedUid = null;
  G.pendingCompost = false;
  G.stats.floor = Math.max(G.stats.floor, node.row + 1);
  G.screen = 'combat';
  const names = enemies.map((e) => e.name).join(' and ');
  logEvent(node.type === 'boss'
    ? 'The Mother of Thorns rises from her throne of roots.'
    : `${names} ${enemies.length > 1 ? 'block' : 'blocks'} the terrace path.`);
  beginPlayerTurn(true);
}

function drawCards(count) {
  const c = G.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) break;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) break;
      c.drawPile = shuffle(c.discard);
      c.discard = [];
      logEvent('The discard pile is shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
  if (count > 0) sfx('draw');
}

function beginPlayerTurn(first = false) {
  const c = G.combat;
  c.turn += 1;
  G.stats.turns += 1;
  if (!first) c.block = 0;
  if (c.status.roots > 0) c.block += c.status.roots;
  c.energy = c.maxEnergy + (first && hasRelic('sunlens') ? 1 : 0);
  if (c.status.bloom > 0) {
    healPlayer(c.status.bloom >= 5 ? 5 : 3, true);
    c.status.str += 1;
    logEvent('Elder Bloom opens: Wren heals and grows stronger.');
  }
  if (c.status.poison > 0) {
    G.hp -= c.status.poison;
    ui.floaterOnHero(`☠ ${c.status.poison}`, '#b6f09a', 30);
    logEvent(`Blight bites Wren for ${c.status.poison}.`);
    c.status.poison -= 1;
    if (G.hp <= 0) { loseRun(); return; }
  }
  drawCards(5 + (first && hasRelic('seedvault') ? 1 : 0));
  ui.render();
}

const enemyEl = (enemy) => document.querySelector(`[data-enemy-uid="${enemy.uid}"]`);
const heroEl = () => document.querySelector('[data-hero]');

function attackDamage(base, attackerStatus, defenderStatus) {
  let dmg = base + (attackerStatus.str || 0);
  if (attackerStatus.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderStatus.vuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

export function intentPreview(enemy) {
  const intent = enemy.intent;
  if (!intent) return '';
  if (intent.kind === 'attack' || intent.kind === 'drain') {
    const per = attackDamage(intent.dmg, enemy.status, G.combat ? G.combat.status : blankStatus());
    return intent.hits ? `${per}×${intent.hits}` : `${per}`;
  }
  return '';
}

async function damageEnemy(enemy, rawAmount, { ignoreBlock = false, fromThorns = false } = {}) {
  if (enemy.hp <= 0) return 0;
  let amount = rawAmount;
  let blocked = 0;
  if (!ignoreBlock && enemy.block > 0) {
    blocked = Math.min(enemy.block, amount);
    enemy.block -= blocked;
    amount -= blocked;
  }
  enemy.hp -= amount;
  G.stats.damageDealt += amount;
  const el = enemyEl(enemy);
  if (el) {
    el.classList.add('hit');
    ui.floater(el, amount > 0 ? `-${amount}` : 'Blocked', amount >= 14 ? '#ffd166' : '#fff', amount >= 14 ? 40 : 31);
    if (blocked > 0 && amount > 0) ui.floater(el, `🛡 ${blocked}`, '#bdf3ff', 19, -44);
    ui.sparks(el, amount >= 14 ? '#ffd166' : '#ff9d76', amount >= 14 ? 18 : 10);
    if (!fromThorns) ui.slash(el);
    setTimeout(() => el.classList.remove('hit'), 400);
  }
  sfx(amount >= 14 ? 'bigHit' : 'hit');
  if (enemy.boss && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.35) {
    enemy.enraged = true;
    enemy.status.str += 3;
    logEvent('The Mother of Thorns SCREAMS. Her roots thicken (+3 Strength).');
    ui.toast('♛ The Mother of Thorns is enraged! +3 Strength');
    sfx('bigHit');
  }
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    logEvent(`${enemy.name} is pruned.`);
    sfx('death');
    if (el) el.classList.add('dead');
  }
  ui.render();
  await sleep(210);
  return amount;
}

async function damagePlayer(rawAmount, sourceEnemy = null) {
  const c = G.combat;
  let amount = rawAmount;
  let blocked = 0;
  if (c.block > 0) {
    blocked = Math.min(c.block, amount);
    c.block -= blocked;
    amount -= blocked;
  }
  G.hp -= amount;
  const el = heroEl();
  if (el) {
    el.classList.add('hit');
    ui.floater(el, amount > 0 ? `-${amount}` : 'Blocked!', amount > 0 ? '#ff8a7a' : '#bdf3ff', 32);
    if (blocked > 0 && amount > 0) ui.floater(el, `🛡 ${blocked}`, '#bdf3ff', 19, -44);
    ui.sparks(el, '#ef6f5c', 10);
    setTimeout(() => el.classList.remove('hit'), 400);
  }
  sfx(amount > 0 ? 'hurt' : 'block');
  if (amount > 0) logEvent(`Wren takes ${amount} damage${blocked ? ` (${blocked} blocked)` : ''}.`);
  else logEvent(`Wren's Block absorbs the blow.`);
  ui.render();
  await sleep(240);
  if (sourceEnemy && c.status.thorns > 0 && sourceEnemy.hp > 0) {
    logEvent(`Thorns prick ${sourceEnemy.name} for ${c.status.thorns}.`);
    await damageEnemy(sourceEnemy, c.status.thorns, { fromThorns: true });
  }
  if (G.hp <= 0) loseRun();
  return amount;
}

function applyPoison(enemy, stacks) {
  const total = stacks + (hasRelic('moonmoth') ? 1 : 0);
  enemy.status.poison += total;
  const el = enemyEl(enemy);
  if (el) ui.floater(el, `☠ +${total}`, '#b6f09a', 24);
  sfx('poison');
}

export async function playCard(uid, targetUid = null) {
  const c = G.combat;
  if (!c || c.over || G.busy) return false;
  const index = c.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return false;
  const card = c.hand[index];
  const def = CARDS[card.id];
  const fx = effectiveFx(card);

  // Compost is waiting: this click chooses the card to compost.
  if (G.pendingCompost) {
    G.pendingCompost = false;
    c.hand.splice(index, 1);
    c.exhausted.push(card);
    logEvent(`${def.name} is composted into rich soil.`);
    sfx('poison');
    drawCards(2);
    c.energy += 1;
    ui.render();
    return true;
  }

  if (def.cost > c.energy) {
    ui.toast('Not enough Energy ☀');
    sfx('error');
    return false;
  }
  let target = null;
  if (cardNeedsTarget(card)) {
    target = c.enemies.find((e) => e.uid === targetUid && e.hp > 0)
      || (c.enemies.filter((e) => e.hp > 0).length === 1
        ? c.enemies.find((e) => e.hp > 0) : null);
    if (!target) {
      G.selectedUid = uid;
      ui.render();
      return false;
    }
  }

  G.busy = true;
  G.selectedUid = null;
  c.energy -= def.cost;
  G.stats.cardsPlayed += 1;

  // Fly the card toward its target, then resolve.
  const cardEl = document.querySelector(`[data-card-uid="${uid}"]`);
  if (cardEl) {
    const from = cardEl.getBoundingClientRect();
    const toEl = target ? enemyEl(target) : heroEl();
    if (toEl) {
      const to = toEl.getBoundingClientRect();
      cardEl.style.setProperty('--fx', `${to.left + to.width / 2 - (from.left + from.width / 2)}px`);
      cardEl.style.setProperty('--fy', `${to.top + to.height / 3 - from.top}px`);
    }
    cardEl.classList.add('flying');
  }
  sfx('card');
  await sleep(280);
  c.hand.splice(c.hand.findIndex((x) => x.uid === uid), 1);
  if (fx.exhaust || def.type === 'power') c.exhausted.push(card);
  else c.discard.push(card);
  logEvent(`Wren plays ${def.name}${card.up ? '+' : ''}.`);
  ui.render();

  const alive = () => c.enemies.filter((e) => e.hp > 0);
  if (fx.selfDmg) {
    G.hp -= fx.selfDmg;
    ui.floaterOnHero(`-${fx.selfDmg}`, '#ff8a7a', 26);
    ui.render();
    await sleep(200);
    if (G.hp <= 0) { G.busy = false; loseRun(); return true; }
  }
  if (fx.power === 'roots') { c.status.roots = Math.max(c.status.roots, fx.powerUp ? 7 : 4); sfx('power'); }
  if (fx.power === 'bloom') { c.status.bloom = Math.max(c.status.bloom, fx.powerUp ? 5 : 3); sfx('power'); }
  if (fx.str) { c.status.str += fx.str; ui.floaterOnHero(`✊ +${fx.str}`, '#ffd166', 26); sfx('power'); }
  if (fx.thorns) { c.status.thorns += fx.thorns; ui.floaterOnHero(`✜ Thorns ${c.status.thorns}`, '#a8e6cf', 23); }
  if (fx.block || fx.blockPerCard) {
    const gained = (fx.block || 0) + (fx.blockPerCard ? fx.blockPerCard * c.hand.length : 0);
    c.block += gained;
    ui.floaterOnHero(`🛡 +${gained}`, '#bdf3ff', 28);
    sfx('block');
  }
  if (fx.energy) { c.energy += fx.energy; ui.floaterOnHero(`☀ +${fx.energy}`, '#ffd166', 28); }
  if (fx.heal) {
    const healed = healPlayer(fx.heal, true);
    if (healed) ui.floaterOnHero(`♥ +${healed}`, '#8fe388', 28);
    sfx('heal');
  }
  ui.render();
  await sleep(170);

  if (fx.exhaustHand) {
    if (c.hand.length > 0) {
      G.pendingCompost = true;
      ui.toast('Choose a card in hand to compost ♻');
      G.busy = false;
      ui.render();
      return true;
    }
    drawCards(2); c.energy += 1;
  }

  if (target && target.hp > 0) {
    if (fx.weak) { target.status.weak += fx.weak; ui.floater(enemyEl(target), `🍂 Wilted ${target.status.weak}`, '#cdbcf2', 22); }
    if (fx.vuln) { target.status.vuln += fx.vuln; ui.floater(enemyEl(target), `◎ Exposed ${target.status.vuln}`, '#ffb3a7', 22); }
    if (fx.poison) applyPoison(target, fx.poison);
    ui.render();
    if (fx.weak || fx.vuln || fx.poison) await sleep(200);
  }

  const strike = async (enemy, base) => {
    const dmg = attackDamage(base, c.status, enemy.status);
    await damageEnemy(enemy, dmg);
    if (enemy.hp <= 0 && fx.killGold) {
      G.gold += fx.killGold;
      G.stats.goldEarned += fx.killGold;
      ui.toast(`🐝 +${fx.killGold} gold from the hive!`);
      sfx('coin');
    }
    if (enemy.status.thorns > 0 && enemy.hp > 0) {
      await damagePlayer(enemy.status.thorns, null);
    }
  };

  if (fx.dmg && target && target.hp > 0) {
    const bonus = fx.dmgFromBlock ? Math.floor(c.block * fx.dmgFromBlock) : 0;
    await strike(target, fx.dmg + bonus);
  }
  if (fx.hits && target) {
    for (const hit of fx.hits) {
      if (target.hp <= 0) break;
      await strike(target, hit);
    }
  }
  if (fx.aoe || fx.aoePoison) {
    for (const enemy of alive()) {
      if (fx.aoePoison) applyPoison(enemy, fx.aoePoison);
      if (fx.aoe) await strike(enemy, fx.aoe);
    }
    ui.render();
  }
  if (fx.draw) { drawCards(fx.draw); ui.render(); await sleep(160); }

  G.busy = false;
  if (alive().length === 0) await winCombat();
  else ui.render();
  return true;
}

export async function endTurn() {
  const c = G.combat;
  if (!c || c.over || G.busy) return;
  G.busy = true;
  G.selectedUid = null;
  G.pendingCompost = false;
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.status.weak > 0) c.status.weak -= 1;
  if (c.status.vuln > 0) c.status.vuln -= 1;
  sfx('turn');
  logEvent('— The pests move —');
  ui.render();
  await sleep(420);

  for (const enemy of c.enemies) {
    if (enemy.hp <= 0 || c.over) continue;
    if (enemy.status.poison > 0) {
      logEvent(`Blight bites ${enemy.name} for ${enemy.status.poison}.`);
      sfx('poison');
      await damageEnemy(enemy, enemy.status.poison, { ignoreBlock: true });
      enemy.status.poison = Math.max(0, enemy.status.poison - 1);
      if (enemy.hp <= 0) continue;
    }
    enemy.block = 0;
    const intent = enemy.intent;
    enemy.lastKinds = [...enemy.lastKinds.slice(-1), intent.kind];
    const el = enemyEl(enemy);
    logEvent(`${enemy.name}: ${intent.label}.`);
    ui.render();

    if (intent.kind === 'attack' || intent.kind === 'drain') {
      const hits = intent.hits || 1;
      for (let i = 0; i < hits; i++) {
        if (el) { el.classList.add('lunge'); setTimeout(() => el.classList.remove('lunge'), 520); }
        await sleep(300);
        const dmg = attackDamage(intent.dmg, enemy.status, c.status);
        const dealt = await damagePlayer(dmg, enemy);
        if (intent.kind === 'drain' && dealt > 0 && enemy.hp > 0) {
          enemy.hp = Math.min(enemy.maxHp, enemy.hp + dealt);
          ui.floater(enemyEl(enemy), `♥ +${dealt}`, '#f9a8d4', 24);
          ui.render();
        }
        if (intent.poison && dealt > 0) {
          c.status.poison += intent.poison;
          ui.floaterOnHero(`☠ +${intent.poison}`, '#b6f09a', 23);
          logEvent(`Wren is Blighted (+${intent.poison}).`);
          ui.render();
        }
        if (c.over) break;
      }
    } else if (intent.kind === 'defend') {
      enemy.block += intent.block || 0;
      if (intent.thorns) enemy.status.thorns += intent.thorns;
      ui.floater(el, `🛡 +${intent.block}`, '#bdf3ff', 26);
      sfx('block');
      ui.render();
      await sleep(380);
    } else if (intent.kind === 'buff') {
      if (intent.str) enemy.status.str += intent.str;
      ui.floater(el, `✊ +${intent.str} Strength`, '#ffd166', 24);
      sfx('power');
      ui.render();
      await sleep(380);
    } else if (intent.kind === 'debuff') {
      if (intent.weak) c.status.weak += intent.weak;
      if (intent.vuln) c.status.vuln += intent.vuln;
      if (intent.poison) c.status.poison += intent.poison;
      ui.floaterOnHero(intent.poison ? `☠ Blight +${intent.poison}` : '🍂 Wilted!', '#cdbcf2', 24);
      sfx('poison');
      ui.render();
      await sleep(380);
    } else if (intent.kind === 'summon') {
      if (c.enemies.filter((e) => e.hp > 0).length < 3) {
        const imp = makeEnemy('thornimp', c.row);
        c.enemies.push(imp);
        logEvent('A Thorn Imp bursts from the soil!');
        ui.toast('✿ The Mother calls her brood!');
        sfx('power');
      }
      ui.render();
      await sleep(420);
    }
    if (enemy.status.weak > 0) enemy.status.weak -= 1;
    if (enemy.status.vuln > 0) enemy.status.vuln -= 1;
    enemy.intent = chooseIntent(enemy);
    ui.render();
    await sleep(200);
    if (c.enemies.every((e) => e.hp <= 0)) break;
  }

  G.busy = false;
  if (c.over) return;
  if (c.enemies.every((e) => e.hp <= 0)) { await winCombat(); return; }
  beginPlayerTurn();
}

async function winCombat() {
  const c = G.combat;
  if (c.over) return;
  c.over = true;
  G.stats.combatsWon += 1;
  const node = nodeById(c.nodeId);
  if (node) completeNode(node);
  sfx('victory');
  if (c.nodeType === 'boss') {
    G.screen = 'victory';
    clearSave();
    logEvent('The Mother of Thorns falls. Sunlight returns to the glass.');
    ui.render();
    return;
  }
  let gold = c.nodeType === 'elite' ? randInt(38, 55) : randInt(16, 30) + c.row * 2;
  if (hasRelic('pollencompass')) gold = Math.round(gold * 1.25);
  G.gold += gold;
  G.stats.goldEarned += gold;
  let healed = 0;
  if (hasRelic('wateringcan')) healed = healPlayer(4, true);
  G.reward = {
    gold,
    healed,
    cards: randomRewardCards(3),
    relic: c.nodeType === 'elite' ? randomRelic() : null,
    nodeType: c.nodeType,
  };
  logEvent(`Terrace cleared! +${gold} gold. Choose a seed for the deck.`);
  G.screen = 'reward';
  saveRun();
  await sleep(350);
  ui.render();
}

function loseRun() {
  if (G.combat) G.combat.over = true;
  G.hp = 0;
  G.screen = 'defeat';
  clearSave();
  sfx('defeat');
  logEvent('Wren falls among the leaves. The garden keeps her seeds.');
  ui.render();
}
