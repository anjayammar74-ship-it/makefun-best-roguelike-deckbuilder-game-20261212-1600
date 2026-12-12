// Every screen the player sees, rendered as DOM from the run state:
// title, the terrace map, combat with a fanned hand, rewards, the shop,
// rest, events, treasure, victory and defeat. Clicks arrive through
// handleAction (main.js delegates), so rendering stays a pure function
// of state and screenshots are honest renders of the real game.

import { CARDS, RELICS, EVENTS, NODE_INFO, STATUS_INFO, CARD_PRICES } from './data.js';
import {
  G, ui, cardDef, makeCard, hasRelic, addRelic, randomRelic, randomRewardCards,
  healPlayer, logEvent, nodeById, completeNode, currentFloor, saveRun,
  newRun, loadRun, hasSave, clearSave, pick, randInt,
} from './state.js';
import {
  startCombat, playCard, endTurn, describeCard, cardNeedsTarget, intentPreview,
} from './combat.js';
import { backdropSvg, heroSvg, enemySvg, titleArtSvg, cardArtSvg } from './art.js';
import { sfx, setMuted, startAmbience } from './audio.js';

const $app = () => document.getElementById('app');

export function cardHtml(card, opts = {}) {
  const def = cardDef(card.id);
  const classes = ['card'];
  if (card.up) classes.push('upgraded');
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  const rot = opts.rot || 0;
  const lift = opts.lift || 0;
  return `<button type="button" class="${classes.join(' ')}" style="--hue:${def.hue};--rot:${rot}deg;--lift:${lift}px"
      data-action="${opts.action || 'card'}" data-uid="${card.uid}" data-card-uid="${card.uid}"
      ${opts.index !== undefined ? `data-index="${opts.index}"` : ''}
      aria-label="${def.name}${card.up ? ' upgraded' : ''}, costs ${def.cost} energy">
    ${opts.price !== undefined ? `<span class="price">🪙 ${opts.price}</span>` : ''}
    <span class="cost">${def.cost}</span>
    <h3>${def.name}${card.up ? '+' : ''}</h3>
    <div class="type">${def.type}</div>
    <div class="art">${cardArtSvg(def)}</div>
    <p>${describeCard(card)}</p>
    ${opts.key ? `<span class="key">${opts.key}</span>` : ''}
    <span class="rarity">${def.rarity}</span>
  </button>`;
}

function statusChips(status) {
  return Object.entries(STATUS_INFO)
    .filter(([key]) => status[key] > 0)
    .map(([key, info]) => `<span class="status ${info.cls}" title="${info.label}">${info.glyph} ${info.label} ${status[key]}</span>`)
    .join('');
}

function hudHtml() {
  const hpPct = Math.max(0, Math.round((G.hp / G.maxHp) * 100));
  const relics = G.relics.map((id) =>
    `<span class="relic" data-tip="${RELICS[id].name} — ${RELICS[id].text}">${RELICS[id].glyph}</span>`).join('');
  return `<header class="hud">
    <div class="logo">GLASS<em style="font-style:normal;color:#fff3cf">GARDEN</em><small>ROGUE LIKE DECKBUILDER</small></div>
    <span class="pill hp">♥ <b>${G.hp}/${G.maxHp}</b><span class="hpbar"><i style="width:${hpPct}%"></i></span></span>
    <span class="pill gold">🪙 <b>${G.gold}</b> gold</span>
    <span class="pill">🂠 Deck <b>${G.deck.length}</b></span>
    <span class="pill">♜ Terrace <b>${Math.max(1, currentFloor())}/9</b></span>
    <div class="relics">${relics || '<span class="pill" style="opacity:.75">no relics yet</span>'}</div>
    <div class="spacer"></div>
    <button class="iconbtn" data-action="deck" title="View your deck" aria-label="View deck">🂠</button>
    <button class="iconbtn" data-action="howto" title="How to play" aria-label="How to play">?</button>
    <button class="iconbtn" data-action="mute" title="Sound on/off (M)" aria-label="Toggle sound">${G.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function backdropHtml() {
  return `<div class="backdrop">${backdropSvg()}<div class="vignette"></div></div>`;
}

/* ---------------- title ---------------- */

function titleHtml() {
  const showcase = ['sunbeam', 'elderbloom', 'swarmofbees', 'bramblewall']
    .map((id, i) => cardHtml(makeCard(id), { rot: (i - 1.5) * 7, lift: Math.abs(i - 1.5) * 9 }))
    .join('');
  return `${backdropHtml()}<main class="screen"><div class="title-wrap">
    <div class="title-art">${titleArtSvg()}</div>
    <h1 class="game-title">GLASS<em>GARDEN</em></h1>
    <p class="tagline">You are <b>Wren</b>, last gardener of a floating glass greenhouse.
      Build a deck of seeds, thorns and sunlight, read every pest's intent,
      climb nine terraces — and prune the <b>Mother of Thorns</b>.</p>
    <div class="title-cards">${showcase}</div>
    <div class="howto">
      <div><b>🂠 Build your deck</b>Win fights, draft 1 of 3 cards, buy and compost at the shop, upgrade at rest.</div>
      <div><b>☀ Spend Energy</b>3 Energy a turn. Click a card, then click a pest — or drag it onto one. Keys 1–9 work too.</div>
      <div><b>◎ Read intents</b>Every pest shows its next move. Block the slam, wilt the biter, blight the brute.</div>
      <div><b>♜ Choose your path</b>Branching terraces: elites, shops, mysteries, relics — and the Mother at the top.</div>
    </div>
    <div class="row" style="justify-content:center">
      <button class="btn" data-action="start" style="font-size:21px;padding:16px 42px">🌱 Begin the Climb</button>
      ${hasSave() ? '<button class="btn ghost" data-action="continue">Continue saved climb</button>' : ''}
      <button class="btn ghost" data-action="howto">How to play</button>
    </div>
    <p style="color:#bfe8dd;font-size:13px;margin-top:16px">A complete roguelike deckbuilder · 30 cards · 10 relics · 9 kinds of pest · one Mother · plays offline, mouse + keyboard</p>
  </div></main>`;
}

/* ---------------- map ---------------- */

// The map climbs left to right: 9 terraces across, 3 lanes down,
// the Mother of Thorns enthroned at the far right.
const mapX = (row) => 58 + row * 110;
const MAP_Y = [74, 226, 378];

function mapHtml() {
  const nodes = G.map.flat();
  let wires = '';
  for (const node of nodes) {
    for (const nextId of node.next) {
      const next = nodeById(nextId);
      const walked = G.visited.has(node.id) && G.visited.has(nextId);
      const open = G.reachable.has(nextId) && (G.currentNodeId === node.id || !G.currentNodeId);
      wires += `<line x1="${mapX(node.row)}" y1="${MAP_Y[node.col]}" x2="${mapX(next.row)}" y2="${MAP_Y[next.col]}"
        stroke="${walked ? '#f2b544' : open ? 'rgba(255,209,102,.85)' : 'rgba(191,232,221,.35)'}"
        stroke-width="${walked || open ? 6 : 4}" stroke-dasharray="${walked ? '0' : '10 9'}" stroke-linecap="round"/>`;
    }
  }
  const nodeEls = nodes.map((node) => {
    const info = NODE_INFO[node.type];
    const state = G.visited.has(node.id) ? 'visited'
      : G.reachable.has(node.id) ? 'reachable' : 'locked';
    const here = G.currentNodeId === node.id;
    return `<button type="button" class="map-node ${state} ${node.type === 'boss' ? 'bossnode' : ''}"
        style="left:${mapX(node.row) / 10}%;top:${MAP_Y[node.col] / 4.52}%"
        data-action="map-node" data-id="${node.id}" ${state !== 'reachable' ? 'disabled' : ''}
        aria-label="${info.label}, terrace ${node.row + 1}${state === 'reachable' ? ', reachable' : ''}">
      <span><span class="glyph">${here ? '🌱' : info.glyph}</span><small>${here ? 'Wren is here' : info.label}</small></span>
    </button>`;
  }).join('');
  const legend = Object.values(NODE_INFO)
    .map((info) => `<span><b>${info.glyph}</b> ${info.label}</span>`).join('');
  return `${backdropHtml()}${hudHtml()}<main class="screen"><section class="panel map-panel">
    <h2>♜ The Terraces</h2>
    <p class="sub">Choose Wren's next room. Golden rooms are reachable; the path only climbs.
      The <b style="color:#ff9d76">Mother of Thorns</b> waits at the top — rest on the last terrace before you face her.</p>
    <div class="map-wrap"><svg class="wires" viewBox="0 0 1000 452" preserveAspectRatio="none">${wires}</svg>${nodeEls}</div>
    <div class="map-legend">${legend}</div>
    <p style="color:#d8efe4;font-size:14px;margin:12px 0 0">Deck: <b style="color:#ffd166">${G.deck.length} cards</b> ·
      Relics: <b style="color:#ffd166">${G.relics.length ? G.relics.map((id) => RELICS[id].name).join(', ') : 'none yet'}</b> ·
      ${G.log[0] || ''}</p>
  </section></main>`;
}

/* ---------------- combat ---------------- */

function intentHtml(enemy) {
  const intent = enemy.intent;
  if (!intent) return '';
  const icons = { attack: '⚔', drain: '♥', defend: '🛡', buff: '✊', debuff: '🍂', summon: '✿' };
  const cls = intent.kind === 'buff' ? 'buff'
    : intent.kind === 'debuff' ? 'debuff'
    : intent.kind === 'defend' ? 'defend' : '';
  const preview = intentPreview(enemy);
  const detail = intent.kind === 'defend' ? `+${intent.block} Block`
    : intent.kind === 'buff' ? `+${intent.str} Strength`
    : intent.kind === 'debuff' ? (intent.poison ? `Blight ${intent.poison}` : 'Wilt / Expose')
    : intent.kind === 'summon' ? 'Summon' : preview;
  return `<div class="intent ${cls}" title="Intent: ${intent.label} — ${detail}">
    <span>${icons[intent.kind] || '?'}</span><span>${detail}</span><small>${intent.label}</small></div>`;
}

function enemyHtml(enemy) {
  const pct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
  const selected = G.selectedUid !== null;
  return `<div class="enemy ${enemy.boss ? 'boss' : ''} ${selected && enemy.hp > 0 ? 'targetable' : ''} ${enemy.hp <= 0 ? 'dead' : ''}"
      data-enemy-uid="${enemy.uid}" data-action="enemy" data-uid="${enemy.uid}" title="${enemy.blurb}">
    ${enemy.hp > 0 ? intentHtml(enemy) : ''}
    <div class="art">${enemySvg(enemy.kind)}</div>
    ${enemy.block > 0 ? `<div class="blockbadge" title="Block">${enemy.block}</div>` : ''}
    <div class="nameplate">${enemy.elite ? '♞ ' : enemy.boss ? '♛ ' : ''}${enemy.name}
      <small>${enemy.boss ? 'the final pruning' : enemy.elite ? 'elite pest' : 'pest'}</small></div>
    <div class="bigbar"><i style="width:${pct}%"></i><span>♥ ${enemy.hp} / ${enemy.maxHp}</span></div>
    <div class="statuses">${statusChips(enemy.status)}</div>
  </div>`;
}

function combatHtml() {
  const c = G.combat;
  const hpPct = Math.max(0, Math.round((G.hp / G.maxHp) * 100));
  const hand = c.hand.map((card, i) => {
    const mid = (c.hand.length - 1) / 2;
    return cardHtml(card, {
      rot: (i - mid) * 4.5,
      lift: Math.abs(i - mid) * 7,
      key: i + 1,
      selected: G.selectedUid === card.uid,
      unplayable: CARDS[card.id].cost > c.energy,
    });
  }).join('');
  const prompt = G.pendingCompost
    ? '<div class="prompt">♻ Choose a card in hand to compost — draw 2, gain 1 Energy</div>'
    : G.selectedUid !== null
      ? '<div class="prompt">◎ Choose a pest to strike — or press Esc to cancel</div>' : '';
  const incoming = c.enemies.filter((e) => e.hp > 0)
    .reduce((sum, e) => {
      const intent = e.intent;
      if (!intent || (intent.kind !== 'attack' && intent.kind !== 'drain')) return sum;
      const per = parseInt(intentPreview(e), 10) || 0;
      return sum + per * (intent.hits || 1);
    }, 0);
  return `${backdropHtml()}${hudHtml()}
  <main class="stage">
    <div class="floor"></div>
    <div class="log"><h4>🌿 Garden log</h4>${G.log.map((line) => `<div>${line}</div>`).join('')}</div>
    <div class="objective"><b>${c.nodeType === 'boss' ? '♛ Final terrace' : `Terrace ${c.row + 1} of 9`}</b><br>
      Incoming damage: <b>${incoming}</b> · Your Block: <b>${c.block}</b><br>
      ${incoming > c.block + G.hp ? '⚠ Lethal! Block or kill something!' : incoming > c.block ? 'Some of that will bite. Block up or end it fast.' : 'Your Block covers the intents. Go on the offensive.'}</div>
    <div class="turnbanner">Turn <b>${c.turn}</b> · ${G.busy ? 'The garden moves…' : 'Your move, Wren'}</div>
    <div class="combatants">
      <div class="hero" data-hero>
        <div class="art">${heroSvg()}</div>
        ${c.block > 0 ? `<div class="blockbadge" title="Block">${c.block}</div>` : ''}
        <div class="nameplate">🌱 Wren <small>the last gardener</small></div>
        <div class="bigbar hero-hp"><i style="width:${hpPct}%"></i><span>♥ ${G.hp} / ${G.maxHp}</span></div>
        <div class="statuses">${statusChips(c.status)}</div>
      </div>
      <div class="enemies">${c.enemies.map(enemyHtml).join('')}</div>
    </div>
    ${prompt}
  </main>
  <section class="handzone">
    <div class="energy-orb" title="Energy"><div><b>${c.energy}</b><small>ENERGY ☀</small></div></div>
    <button class="pile draw" data-action="deck" title="Draw pile — click to view deck"><span>🂠<b>${c.drawPile.length}</b>DRAW</span></button>
    <div class="hand">${hand || '<p style="color:#d8efe4;font-size:17px;padding-bottom:70px">Hand empty — end the turn to draw fresh seeds.</p>'}</div>
    <button class="pile discard" data-action="discard" title="Discard pile"><span>♻<b>${c.discard.length}</b>DISCARD</span></button>
    <button class="endturn" data-action="endturn" ${G.busy ? 'disabled' : ''}>End Turn ⏎</button>
  </section>`;
}

/* ---------------- reward / shop / rest / event / treasure ---------------- */

function rewardHtml() {
  const r = G.reward;
  const cards = r.cards.map((id, i) =>
    cardHtml(makeCard(id), { action: 'reward-card', index: i })).join('');
  const relicBlock = r.relic ? `<div class="row" style="justify-content:center;margin:6px 0">
      <button class="btn" data-action="reward-relic">${RELICS[r.relic].glyph} Claim relic: ${RELICS[r.relic].name}</button>
      <span style="color:#d8efe4">${RELICS[r.relic].text}</span></div>` : '';
  return `${backdropHtml()}${hudHtml()}<main class="screen"><section class="panel" style="text-align:center">
    <h2>${r.nodeType === 'elite' ? '♞ Elite pruned!' : '🌿 Terrace cleared!'}</h2>
    <p class="sub" style="margin-inline:auto">Wren gathers <b style="color:#ffd166">🪙 ${r.gold} gold</b>${r.healed ? ` and the watering can restores <b style="color:#8fe388">♥ ${r.healed} HP</b>` : ''}.
      Choose <b>one seed</b> to plant in your deck — or skip and keep the deck lean.</p>
    ${relicBlock}
    <div class="choices">${cards}</div>
    <button class="btn ghost" data-action="reward-skip">Skip — keep the deck lean</button>
  </section></main>`;
}

function shopPrice(base) {
  return hasRelic('luckyacorn') ? Math.round(base * 0.8) : base;
}

function shopHtml() {
  const s = G.shop;
  if (s.removing) {
    const cards = G.deck.map((card) => cardHtml(card, { action: 'remove-card' })).join('');
    return `${backdropHtml()}${hudHtml()}<main class="screen"><section class="panel" style="text-align:center">
      <h2>✂ Compost a card</h2>
      <p class="sub" style="margin-inline:auto">The shopkeeper's compost heap hungers. Choose one card to remove from your deck forever.</p>
      <div class="deckgrid">${cards}</div>
      <p><button class="btn ghost" data-action="shop-cancel-remove">Never mind</button></p>
    </section></main>`;
  }
  const cards = s.cards.map((item, i) => item.sold
    ? `<div class="service"><span class="big">🌱</span><b>Sold</b><br>May it grow well.</div>`
    : cardHtml(makeCard(item.id), { action: 'shop-card', index: i, price: shopPrice(item.price) })).join('');
  const relicBtn = s.relic && !s.relicSold
    ? `<button class="service" data-action="shop-relic" ${G.gold < shopPrice(150) ? 'disabled' : ''}>
        <span class="big">${RELICS[s.relic].glyph}</span><b>${RELICS[s.relic].name}</b><br>
        ${RELICS[s.relic].text}<br><b>🪙 ${shopPrice(150)}</b></button>`
    : `<div class="service"><span class="big">✦</span><b>Relic shelf</b><br>${s.relicSold ? 'Sold. It suits you.' : 'Bare today.'}</div>`;
  return `${backdropHtml()}${hudHtml()}<main class="screen"><section class="panel" style="text-align:center">
    <h2>⚖ The Pollen Exchange</h2>
    <p class="sub" style="margin-inline:auto">A beetle in a waistcoat polishes her scales. “Seeds, relics, composting — everything for the climb, dear.
      You carry <b style="color:#ffd166">🪙 ${G.gold}</b>.”${G.hp <= G.maxHp * 0.35
        ? `<br><b style="color:#ff8a7a">⚠ Wren is badly hurt (${G.hp}/${G.maxHp} HP) — honey &amp; herbs below will heal 14.</b>` : ''}</p>
    <div class="shopgrid">${cards}${relicBtn}</div>
    <div class="choices" style="margin-top:22px">
      <button class="service" data-action="shop-remove" ${G.gold < shopPrice(50) || G.deck.length <= 5 ? 'disabled' : ''}>
        <span class="big">✂</span><b>Compost a card</b><br>Remove one card from your deck.<br><b>🪙 ${shopPrice(50)}</b></button>
      <button class="service" data-action="shop-heal" ${G.gold < shopPrice(30) || G.hp >= G.maxHp ? 'disabled' : ''}>
        <span class="big">🍯</span><b>Honey &amp; herbs</b><br>Heal 14 HP, right now.<br><b>🪙 ${shopPrice(30)}</b></button>
      <button class="service" data-action="leave-node">
        <span class="big">♜</span><b>Climb on</b><br>Leave the shop and choose the next terrace.</button>
    </div>
  </section></main>`;
}

function restHtml() {
  if (G.restUpgrading) {
    const cards = G.deck.filter((c) => !c.up)
      .map((card) => cardHtml({ ...card, up: true }, { action: 'upgrade-card' })).join('');
    return `${backdropHtml()}${hudHtml()}<main class="screen"><section class="panel" style="text-align:center">
      <h2>☀ Tend a card</h2>
      <p class="sub" style="margin-inline:auto">Morning light through the panes. Choose one card to upgrade forever — shown here already upgraded.</p>
      <div class="deckgrid">${cards || '<p>Every card is already upgraded.</p>'}</div>
      <p><button class="btn ghost" data-action="rest-back">Back to the bench</button></p>
    </section></main>`;
  }
  const healAmount = Math.round(G.maxHp * (hasRelic('luckyacorn') ? 0.4 : 0.3));
  return `${backdropHtml()}${hudHtml()}<main class="screen"><section class="panel" style="text-align:center">
    <h2>☾ A Quiet Bench</h2>
    <p class="sub" style="margin-inline:auto">Rain ticks on the glass. Wren's boots steam gently by a brazier.
      Rest, or spend the quiet hour tending one card until it blooms stronger.</p>
    <div class="choices">
      <button class="service" data-action="rest-heal" ${G.hp >= G.maxHp ? 'disabled' : ''}>
        <span class="big">🛏</span><b>Rest</b><br>Heal <b>♥ ${healAmount} HP</b> (30% of max).<br>Now: ${G.hp}/${G.maxHp}</button>
      <button class="service" data-action="rest-upgrade">
        <span class="big">☀</span><b>Tend a card</b><br>Upgrade one card in your deck, forever.</button>
    </div>
  </section></main>`;
}

function eventHtml() {
  const ev = G.event;
  const choices = ev.choices.map((choice, i) =>
    `<button class="service" data-action="event-choice" data-index="${i}" style="width:262px">
      <b>${choice.label}</b><br>${choice.detail}</button>`).join('');
  return `${backdropHtml()}${hudHtml()}<main class="screen"><section class="panel" style="text-align:center">
    <div style="font-size:64px">${ev.glyph}</div>
    <h2>${ev.title}</h2>
    <p class="sub" style="margin-inline:auto">${ev.body}</p>
    <div class="choices">${choices}</div>
  </section></main>`;
}

function treasureHtml() {
  const options = G.treasure.options.map((id, i) =>
    `<button class="service" data-action="treasure-relic" data-index="${i}" style="width:262px">
      <span class="big">${RELICS[id].glyph}</span><b>${RELICS[id].name}</b><br>${RELICS[id].text}</button>`).join('');
  return `${backdropHtml()}${hudHtml()}<main class="screen"><section class="panel" style="text-align:center">
    <div style="font-size:64px">✦</div>
    <h2>A Relic in the Roots</h2>
    <p class="sub" style="margin-inline:auto">Something old and brass glints between the roots. Choose one relic to carry up the terraces.</p>
    <div class="choices">${options}
      <button class="service" data-action="treasure-gold" style="width:262px">
        <span class="big">🪙</span><b>Take the gold instead</b><br>Gain 70 gold.</button>
    </div>
  </section></main>`;
}

function endHtml(won) {
  const s = G.stats;
  const deck = G.deck.map((card) => cardHtml(card, { action: 'noop' })).join('');
  return `${backdropHtml()}${hudHtml()}<main class="screen"><section class="panel" style="text-align:center">
    <div style="font-size:70px">${won ? '☀' : '🍂'}</div>
    <h2>${won ? 'The Glassgarden Blooms Again' : 'Wren Falls Among the Leaves'}</h2>
    <p class="sub" style="margin-inline:auto">${won
      ? 'The Mother of Thorns is pruned at last. Sunlight pours through unbroken panes, bees return to the rafters, and Wren plants a seed in the warm soil of the top terrace. The climb is complete.'
      : 'The pests close over the path. But seeds remember: every run teaches the garden a new shape. Climb again, Wren.'}</p>
    <div class="stats">
      <div class="stat"><b>${s.floor}/9</b><small>Terraces</small></div>
      <div class="stat"><b>${s.combatsWon}</b><small>Fights won</small></div>
      <div class="stat"><b>${s.cardsPlayed}</b><small>Cards played</small></div>
      <div class="stat"><b>${s.damageDealt}</b><small>Damage dealt</small></div>
      <div class="stat"><b>${G.deck.length}</b><small>Deck size</small></div>
      <div class="stat"><b>${G.relics.length}</b><small>Relics</small></div>
    </div>
    <div class="deckgrid" style="max-height:240px;overflow:auto">${deck}</div>
    <p style="margin-top:20px"><button class="btn" data-action="start" style="font-size:19px">🌱 Climb Again</button>
    <button class="btn ghost" data-action="title">Title screen</button></p>
  </section></main>`;
}

/* ---------------- modal ---------------- */

function modalHtml() {
  if (!G.modal) return '';
  let body = '';
  if (G.modal === 'howto') {
    body = `<h2>🌿 How to play GLASSGARDEN</h2>
      <p><b>Goal:</b> climb 9 terraces and prune the Mother of Thorns. If Wren's HP reaches 0, the run ends — the next climb starts fresh with a new map.</p>
      <p><b>Combat:</b> you have <b>3 Energy ☀</b> per turn and draw 5 cards. Click a card to play it; attacks ask you to click a pest (or drag the card onto one). <span class="kbd">1</span>–<span class="kbd">9</span> select cards, <span class="kbd">E</span> ends the turn, <span class="kbd">Esc</span> cancels, <span class="kbd">M</span> mutes.</p>
      <p><b>Intents:</b> the badge over each pest is its next move — ⚔ attack (exact damage), 🛡 Block, ✊ Strength, 🍂 a debuff, ✿ a summon. Plan around it: that is the whole game.</p>
      <p><b>Status:</b> 🛡 Block absorbs damage and fades each turn. ☠ Blight bites at the start of the owner's turn, ignoring Block. 🍂 Wilted attacks deal 25% less. ◎ Exposed takes 50% more. ✊ Strength adds to every hit. ✜ Thorns prick attackers.</p>
      <p><b>Deckbuilding:</b> after each fight draft 1 of 3 cards (or skip). Elites and root-relics grant relics. Shops sell cards and composting; rest benches heal or upgrade. A lean, upgraded deck beats a fat one.</p>
      <p><b>Combos to hunt:</b> Mirror Leaf after Rain Barrel · Root Slam behind Ironwood · Pollen Burst + Moon Moth · Glass Shards with Overgrow Strength · Compost your starter Prunes away.</p>`;
  } else if (G.modal === 'deck' || G.modal === 'discard') {
    const cards = G.modal === 'deck'
      ? (G.combat ? [...G.combat.drawPile, ...G.combat.hand] : G.deck)
      : (G.combat ? G.combat.discard : []);
    body = `<h2>${G.modal === 'deck' ? '🂠 Your deck' : '♻ Discard pile'} (${cards.length})</h2>
      <p>${G.modal === 'deck' ? 'Every seed Wren carries up the terraces.' : 'Spent cards, shuffled back when the draw pile empties.'}</p>
      <div class="deckgrid">${cards.map((card) => cardHtml(card, { action: 'noop' })).join('') || '<p>Empty.</p>'}</div>`;
  }
  return `<div class="modal-back" data-action="close-modal"><section class="modal" role="dialog" aria-modal="true">
    ${body}<p style="text-align:center;margin-top:20px"><button class="btn" data-action="close-modal">Close</button></p>
  </section></div>`;
}

export function render() {
  const screens = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml, treasure: treasureHtml,
    victory: () => endHtml(true), defeat: () => endHtml(false),
  };
  $app().innerHTML = (screens[G.screen] || titleHtml)();
  document.getElementById('modal-root').innerHTML = modalHtml();
  const status = document.getElementById('sr-status');
  if (status) status.textContent = G.log[0] || '';
}

/* ---------------- node entry & actions ---------------- */

function enterNode(node) {
  G.lastNodeType = node.type;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node);
    return;
  }
  completeNode(node);
  if (node.type === 'shop') {
    G.shop = {
      cards: randomRewardCards(3).map((id) => ({
        id, price: CARD_PRICES[CARDS[id].rarity] + randInt(-6, 10), sold: false,
      })),
      relic: randomRelic(), relicSold: false, removing: false,
    };
    G.screen = 'shop';
  } else if (node.type === 'rest') {
    G.restUpgrading = false;
    G.screen = 'rest';
  } else if (node.type === 'event') {
    G.event = pick(EVENTS);
    G.screen = 'event';
  } else if (node.type === 'treasure') {
    const options = [];
    let guard = 0;
    while (options.length < 2 && guard++ < 50) {
      const id = randomRelic();
      if (id && !options.includes(id)) options.push(id);
    }
    G.treasure = { options };
    G.screen = 'treasure';
  }
  saveRun();
  render();
}

function claimRewardRelic() {
  if (G.reward && G.reward.relic) {
    addRelic(G.reward.relic);
    ui.toast(`${RELICS[G.reward.relic].glyph} Relic: ${RELICS[G.reward.relic].name}`);
    sfx('power');
    G.reward.relic = null;
  }
}

function toMap(message) {
  if (message) { logEvent(message); ui.toast(message); }
  G.screen = 'map';
  saveRun();
  render();
}

function applyEventChoice(choice) {
  const fx = choice.fx;
  const notes = [];
  if (fx.maxHp) {
    G.maxHp = Math.max(30, G.maxHp + fx.maxHp);
    G.hp = Math.min(G.hp, G.maxHp);
    notes.push(`${fx.maxHp > 0 ? '+' : ''}${fx.maxHp} Max HP`);
  }
  if (fx.heal) {
    const healed = healPlayer(fx.heal, true);
    if (healed > 0) notes.push(`healed ${healed} HP`);
  }
  if (fx.gold) { G.gold += fx.gold; G.stats.goldEarned += fx.gold; notes.push(`gained ${fx.gold} gold`); }
  if (fx.selfDmg) { G.hp -= fx.selfDmg; notes.push(`lost ${fx.selfDmg} HP`); }
  if (fx.card || fx.rareCard) {
    const pool = fx.rareCard
      ? Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare')
      : randomRewardCards(1);
    const id = pick(pool);
    G.deck.push(makeCard(id));
    notes.push(`gained ${CARDS[id].name}`);
  }
  if (fx.upgradeRandom) {
    const candidates = G.deck.filter((c) => !c.up);
    if (candidates.length) {
      const card = pick(candidates);
      card.up = true;
      notes.push(`${CARDS[card.id].name} upgraded`);
    }
  }
  if (fx.relic) {
    const id = randomRelic();
    if (id) { addRelic(id); notes.push(`gained ${RELICS[id].name}`); }
  }
  if (fx.removeStarter) {
    const index = G.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
    if (index >= 0) notes.push(`composted ${CARDS[G.deck.splice(index, 1)[0].id].name}`);
  }
  sfx('heal');
  if (G.hp <= 0) {
    G.hp = 0;
    G.screen = 'defeat';
    clearSave();
    render();
    return;
  }
  toMap(`${G.event.title}: Wren ${notes.join(', ') || 'walks on'}.`);
}

export async function handleAction(action, el, event) {
  const index = el && el.dataset.index !== undefined ? Number(el.dataset.index) : null;
  const uid = el && el.dataset.uid !== undefined ? Number(el.dataset.uid) : null;
  startAmbience();
  switch (action) {
    case 'noop': return;
    case 'start': {
      clearSave();
      newRun(Math.floor(Math.random() * 1e9) + 1);
      sfx('power');
      render();
      return;
    }
    case 'continue':
      if (loadRun()) { sfx('click'); render(); }
      return;
    case 'title': G.screen = 'title'; render(); return;
    case 'howto': G.modal = 'howto'; sfx('click'); render(); return;
    case 'deck': G.modal = 'deck'; sfx('click'); render(); return;
    case 'discard': G.modal = 'discard'; sfx('click'); render(); return;
    case 'close-modal':
      if (el && el.classList.contains('modal-back') && event && event.target !== el) return;
      G.modal = null; render(); return;
    case 'mute':
      G.muted = setMuted(!G.muted);
      render();
      return;
    case 'map-node': {
      const node = nodeById(el.dataset.id);
      if (node && G.reachable.has(node.id)) { sfx('click'); enterNode(node); }
      return;
    }
    case 'card': {
      const card = G.combat && G.combat.hand.find((c) => c.uid === uid);
      if (!card) return;
      if (G.pendingCompost) { await playCard(uid); return; }
      if (CARDS[card.id].cost > G.combat.energy) {
        ui.toast('Not enough Energy ☀'); sfx('error'); return;
      }
      if (cardNeedsTarget(card)
          && G.combat.enemies.filter((e) => e.hp > 0).length > 1
          && G.selectedUid !== uid) {
        G.selectedUid = uid;
        sfx('click');
        render();
        return;
      }
      await playCard(uid);
      return;
    }
    case 'enemy':
      if (G.selectedUid !== null) await playCard(G.selectedUid, uid);
      return;
    case 'endturn': await endTurn(); return;
    case 'reward-card': {
      claimRewardRelic();
      const id = G.reward.cards[index];
      G.deck.push(makeCard(id));
      sfx('power');
      toMap(`🌱 ${CARDS[id].name} planted in the deck (${G.deck.length} cards).`);
      return;
    }
    case 'reward-skip':
      claimRewardRelic();
      toMap('Wren keeps the deck lean and climbs on.');
      return;
    case 'reward-relic': claimRewardRelic(); render(); return;
    case 'shop-card': {
      const item = G.shop.cards[index];
      const price = shopPrice(item.price);
      if (item.sold || G.gold < price) { sfx('error'); return; }
      G.gold -= price;
      item.sold = true;
      G.deck.push(makeCard(item.id));
      logEvent(`Bought ${CARDS[item.id].name} for ${price} gold.`);
      sfx('coin');
      saveRun(); render();
      return;
    }
    case 'shop-relic': {
      const price = shopPrice(150);
      if (!G.shop.relic || G.shop.relicSold || G.gold < price) { sfx('error'); return; }
      G.gold -= price;
      addRelic(G.shop.relic);
      G.shop.relicSold = true;
      sfx('power');
      saveRun(); render();
      return;
    }
    case 'shop-remove': G.shop.removing = true; render(); return;
    case 'shop-cancel-remove': G.shop.removing = false; render(); return;
    case 'remove-card': {
      const price = shopPrice(50);
      const at = G.deck.findIndex((c) => c.uid === uid);
      if (at < 0 || G.gold < price) { sfx('error'); return; }
      G.gold -= price;
      const [gone] = G.deck.splice(at, 1);
      G.shop.removing = false;
      logEvent(`Composted ${CARDS[gone.id].name}. The deck breathes easier.`);
      sfx('coin');
      saveRun(); render();
      return;
    }
    case 'shop-heal': {
      const price = shopPrice(30);
      if (G.gold < price || G.hp >= G.maxHp) { sfx('error'); return; }
      G.gold -= price;
      healPlayer(14);
      sfx('heal');
      saveRun(); render();
      return;
    }
    case 'leave-node': toMap('Wren climbs on.'); return;
    case 'rest-heal': {
      const amount = Math.round(G.maxHp * (hasRelic('luckyacorn') ? 0.4 : 0.3));
      const healed = healPlayer(amount, true);
      sfx('heal');
      toMap(`☾ Wren rests and heals ${healed} HP (${G.hp}/${G.maxHp}).`);
      return;
    }
    case 'rest-upgrade': G.restUpgrading = true; render(); return;
    case 'rest-back': G.restUpgrading = false; render(); return;
    case 'upgrade-card': {
      const card = G.deck.find((c) => c.uid === uid);
      if (card && !card.up) {
        card.up = true;
        sfx('power');
        toMap(`☀ ${CARDS[card.id].name}+ blooms stronger.`);
      }
      return;
    }
    case 'event-choice': applyEventChoice(G.event.choices[index]); return;
    case 'treasure-relic': {
      const id = G.treasure.options[index];
      addRelic(id);
      sfx('power');
      toMap(`${RELICS[id].glyph} Relic claimed: ${RELICS[id].name}.`);
      return;
    }
    case 'treasure-gold':
      G.gold += 70;
      G.stats.goldEarned += 70;
      sfx('coin');
      toMap('🪙 Wren pockets 70 gold from the roots.');
      return;
    default:
  }
}
