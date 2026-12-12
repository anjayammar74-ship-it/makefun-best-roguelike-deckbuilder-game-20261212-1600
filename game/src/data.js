// GLASSGARDEN content: every card, pest, relic and event in the greenhouse.
// Effects are small descriptors the combat engine interprets, so a card is
// pure data: cost, words, art hue, and what it does when played.

export const CARD_TYPES = { attack: 'Attack', skill: 'Skill', power: 'Power' };

// fx keys: dmg, hits[], aoe, block, draw, energy, poison, aoePoison, str,
// weak, vuln, heal, thorns, gold, selfDmg, exhaust, power (a lasting rule),
// blockPerCard, dmgFromBlock, killGold, exhaustHand (choose a card to compost)
export const CARDS = {
  prune:        { name: 'Prune', cost: 1, type: 'attack', rarity: 'starter', hue: 145, icon: 'shears',
                  text: 'Deal <b>6</b> damage.', fx: { dmg: 6 }, up: { dmg: 3 } },
  barkguard:    { name: 'Barkguard', cost: 1, type: 'skill', rarity: 'starter', hue: 96, icon: 'bark',
                  text: 'Gain <b>5</b> Block.', fx: { block: 5 }, up: { block: 3 } },
  seedshot:     { name: 'Seedshot', cost: 1, type: 'attack', rarity: 'starter', hue: 42, icon: 'seed',
                  text: 'Deal <b>4</b> damage. Draw <b>1</b> card.', fx: { dmg: 4, draw: 1 }, up: { dmg: 3 } },
  sunspike:     { name: 'Sunspike', cost: 2, type: 'attack', rarity: 'common', hue: 38, icon: 'sun',
                  text: 'Deal <b>12</b> damage.', fx: { dmg: 12 }, up: { dmg: 5 } },
  bramblewall:  { name: 'Bramble Wall', cost: 2, type: 'skill', rarity: 'common', hue: 130, icon: 'bramble',
                  text: 'Gain <b>9</b> Block and <b>2</b> Thorns.', fx: { block: 9, thorns: 2 }, up: { block: 4, thorns: 1 } },
  pollenburst:  { name: 'Pollen Burst', cost: 1, type: 'attack', rarity: 'common', hue: 52, icon: 'pollen',
                  text: 'Deal <b>4</b> damage to ALL enemies. Apply <b>2</b> Blight to all.', fx: { aoe: 4, aoePoison: 2 }, up: { aoe: 2, aoePoison: 1 } },
  photosynth:   { name: 'Photosynthesis', cost: 1, type: 'skill', rarity: 'common', hue: 84, icon: 'leaf',
                  text: 'Gain <b>2</b> Energy. Draw <b>1</b>. Exhaust.', fx: { energy: 2, draw: 1, exhaust: true }, up: { draw: 1 } },
  deeproots:    { name: 'Deep Roots', cost: 2, type: 'power', rarity: 'uncommon', hue: 110, icon: 'roots',
                  text: 'At the start of your turn, gain <b>4</b> Block.', fx: { power: 'roots' }, up: { powerUp: true } },
  thornlash:    { name: 'Thorn Lash', cost: 1, type: 'attack', rarity: 'common', hue: 160, icon: 'thorn',
                  text: 'Deal <b>5</b> damage. Apply <b>3</b> Blight.', fx: { dmg: 5, poison: 3 }, up: { dmg: 2, poison: 2 } },
  ambersap:     { name: 'Amber Sap', cost: 1, type: 'skill', rarity: 'common', hue: 30, icon: 'amber',
                  text: 'Gain <b>6</b> Block. Heal <b>2</b> HP.', fx: { block: 6, heal: 2 }, up: { block: 3, heal: 2 } },
  glassshards:  { name: 'Glass Shards', cost: 1, type: 'attack', rarity: 'common', hue: 190, icon: 'shard',
                  text: 'Deal <b>3</b> damage <b>3</b> times.', fx: { hits: [3, 3, 3] }, up: { hit: 1 } },
  overgrow:     { name: 'Overgrow', cost: 2, type: 'power', rarity: 'uncommon', hue: 140, icon: 'sprout',
                  text: 'Gain <b>2</b> Strength. Attacks hit harder all combat.', fx: { str: 2 }, up: { str: 1 } },
  wilt:         { name: 'Wilt', cost: 1, type: 'skill', rarity: 'common', hue: 265, icon: 'wilt',
                  text: 'Apply <b>2</b> Wilted and <b>1</b> Exposed.', fx: { weak: 2, vuln: 1 }, up: { weak: 1, vuln: 1 } },
  rainbarrel:   { name: 'Rain Barrel', cost: 0, type: 'skill', rarity: 'common', hue: 205, icon: 'rain',
                  text: 'Draw <b>2</b> cards. Exhaust.', fx: { draw: 2, exhaust: true }, up: { draw: 1 } },
  beehivekick:  { name: 'Beehive Kick', cost: 2, type: 'attack', rarity: 'uncommon', hue: 46, icon: 'bee',
                  text: 'Deal <b>10</b> damage. If this kills, gain <b>18</b> gold.', fx: { dmg: 10, killGold: 18 }, up: { dmg: 4, killGold: 10 } },
  mirrorleaf:   { name: 'Mirror Leaf', cost: 1, type: 'skill', rarity: 'uncommon', hue: 170, icon: 'mirror',
                  text: 'Gain Block equal to <b>2×</b> cards in your hand.', fx: { blockPerCard: 2 }, up: { blockPerCard: 1 } },
  compost:      { name: 'Compost', cost: 1, type: 'skill', rarity: 'uncommon', hue: 70, icon: 'compost',
                  text: 'Compost a card from your hand. Draw <b>2</b>, gain <b>1</b> Energy.', fx: { exhaustHand: true, draw: 2, energy: 1 }, up: { draw: 1 } },
  nightshade:   { name: 'Nightshade', cost: 2, type: 'skill', rarity: 'uncommon', hue: 285, icon: 'berry',
                  text: 'Apply <b>8</b> Blight. Blight bites every turn.', fx: { poison: 8 }, up: { poison: 4 } },
  sunbeam:      { name: 'Sunbeam', cost: 3, type: 'attack', rarity: 'rare', hue: 36, icon: 'beam',
                  text: 'Deal <b>19</b> damage. Apply <b>2</b> Exposed.', fx: { dmg: 19, vuln: 2 }, up: { dmg: 7 } },
  petalshield:  { name: 'Petal Shield', cost: 0, type: 'skill', rarity: 'common', hue: 330, icon: 'petal',
                  text: 'Gain <b>4</b> Block.', fx: { block: 4 }, up: { block: 3 } },
  vinesnare:    { name: 'Vine Snare', cost: 1, type: 'attack', rarity: 'common', hue: 125, icon: 'vine',
                  text: 'Deal <b>4</b> damage. Apply <b>2</b> Wilted.', fx: { dmg: 4, weak: 2 }, up: { dmg: 2, weak: 1 } },
  harvestmoon:  { name: 'Harvest Moon', cost: 2, type: 'skill', rarity: 'rare', hue: 48, icon: 'moon',
                  text: 'Heal <b>9</b> HP. Draw <b>1</b>. Exhaust.', fx: { heal: 9, draw: 1, exhaust: true }, up: { heal: 5 } },
  splinterstorm:{ name: 'Splinter Storm', cost: 2, type: 'attack', rarity: 'uncommon', hue: 24, icon: 'storm',
                  text: 'Deal <b>8</b> damage to ALL enemies.', fx: { aoe: 8 }, up: { aoe: 3 } },
  rootslam:     { name: 'Root Slam', cost: 2, type: 'attack', rarity: 'uncommon', hue: 100, icon: 'slam',
                  text: 'Deal <b>8</b> damage plus half your Block.', fx: { dmg: 8, dmgFromBlock: 0.5 }, up: { dmg: 4 } },
  goldenfig:    { name: 'Golden Fig', cost: 0, type: 'skill', rarity: 'uncommon', hue: 44, icon: 'fig',
                  text: 'Lose <b>2</b> HP. Gain <b>2</b> Energy. Exhaust.', fx: { selfDmg: 2, energy: 2, exhaust: true }, up: { energy: 1 } },
  elderbloom:   { name: 'Elder Bloom', cost: 3, type: 'power', rarity: 'rare', hue: 315, icon: 'bloom',
                  text: 'Each turn: heal <b>3</b>, gain <b>1</b> Strength.', fx: { power: 'bloom' }, up: { powerUp: true } },
  dewdrop:      { name: 'Dewdrop', cost: 0, type: 'skill', rarity: 'common', hue: 198, icon: 'dew',
                  text: 'Heal <b>3</b> HP. Draw <b>1</b>. Exhaust.', fx: { heal: 3, draw: 1, exhaust: true }, up: { heal: 2 } },
  ironwood:     { name: 'Ironwood', cost: 2, type: 'skill', rarity: 'uncommon', hue: 28, icon: 'ironwood',
                  text: 'Gain <b>15</b> Block.', fx: { block: 15 }, up: { block: 6 } },
  swarmofbees:  { name: 'Swarm of Bees', cost: 2, type: 'attack', rarity: 'rare', hue: 50, icon: 'swarm',
                  text: 'Deal <b>2</b> damage <b>5</b> times. Apply <b>2</b> Blight.', fx: { hits: [2, 2, 2, 2, 2], poison: 2 }, up: { hit: 1 } },
  canopy:       { name: 'Canopy', cost: 1, type: 'power', rarity: 'uncommon', hue: 150, icon: 'canopy',
                  text: 'Gain <b>3</b> Thorns. Attackers prick themselves.', fx: { thorns: 3 }, up: { thorns: 2 } },
};

export const STARTER_DECK = [
  'prune', 'prune', 'prune', 'prune',
  'barkguard', 'barkguard', 'barkguard', 'barkguard',
  'seedshot', 'thornlash',
];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
export const CARD_PRICES = { common: 45, uncommon: 75, rare: 130, starter: 35 };

// Intent kinds: attack (dmg x hits), defend (block), buff (str / thorns),
// debuff (weak / vuln / poison on the player), summon (boss only), drain.
export const ENEMIES = {
  aphidhound: { name: 'Aphid Hound', kind: 'aphid', hp: 30, tier: 1, blurb: 'It fetches sap and trouble.',
    moves: [
      { kind: 'attack', dmg: 7, label: 'Bite', w: 3 },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Nip', w: 2 },
      { kind: 'buff', str: 1, label: 'Howl', w: 1 },
    ] },
  rustmite: { name: 'Rust Mite', kind: 'mite', hp: 24, tier: 1, blurb: 'It eats hinges and courage.',
    moves: [
      { kind: 'attack', dmg: 6, label: 'Nibble', w: 3 },
      { kind: 'defend', block: 9, label: 'Shell Up', w: 2 },
      { kind: 'debuff', weak: 1, label: 'Rust Dust', w: 2 },
    ] },
  thornimp: { name: 'Thorn Imp', kind: 'imp', hp: 32, tier: 1, blurb: 'Grinning, poisonous, punctual.',
    moves: [
      { kind: 'attack', dmg: 6, poison: 1, label: 'Poison Poke', w: 3 },
      { kind: 'debuff', vuln: 1, label: 'Mocking Grin', w: 2 },
      { kind: 'attack', dmg: 9, label: 'Thorn Jab', w: 2 },
    ] },
  glasswasp: { name: 'Glass Wasp', kind: 'wasp', hp: 28, tier: 2, blurb: 'Beautiful. Do not touch.',
    moves: [
      { kind: 'attack', dmg: 9, label: 'Sting', w: 3 },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Twin Sting', w: 2 },
      { kind: 'defend', block: 11, label: 'Glass Veil', w: 2 },
    ] },
  moldbrute: { name: 'Mold Brute', kind: 'brute', hp: 52, tier: 2, blurb: 'A compost heap with opinions.',
    moves: [
      { kind: 'attack', dmg: 13, label: 'Slam', w: 3 },
      { kind: 'debuff', poison: 3, label: 'Spore Cloud', w: 2 },
      { kind: 'defend', block: 13, label: 'Brace', w: 2 },
    ] },
  suneater: { name: 'Sun-Eater Bat', kind: 'bat', hp: 40, tier: 2, blurb: 'It nests in the rafters of noon.',
    moves: [
      { kind: 'drain', dmg: 9, label: 'Drain Light', w: 3 },
      { kind: 'debuff', weak: 2, label: 'Screech', w: 2 },
      { kind: 'attack', dmg: 12, label: 'Raking Bite', w: 2 },
    ] },
  kilntortoise: { name: 'Kiln Tortoise', kind: 'tortoise', hp: 60, tier: 3, elite: true, blurb: 'Elite. Its shell is a small furnace.',
    moves: [
      { kind: 'attack', dmg: 14, label: 'Magma Ram', w: 3 },
      { kind: 'defend', block: 20, thorns: 2, label: 'Kiln Shell', w: 2 },
      { kind: 'buff', str: 2, label: 'Stoke', w: 1 },
    ] },
  widowmoth: { name: 'Widow Moth', kind: 'moth', hp: 50, tier: 3, elite: true, blurb: 'Elite. Her wings are funeral curtains.',
    moves: [
      { kind: 'attack', dmg: 5, hits: 3, label: 'Wing Razors', w: 3 },
      { kind: 'debuff', vuln: 2, weak: 1, label: 'Widow Dust', w: 2 },
      { kind: 'attack', dmg: 14, label: 'Funeral Dive', w: 2 },
    ] },
  motherofthorns: { name: 'Mother of Thorns', kind: 'boss', hp: 112, tier: 4, boss: true,
    blurb: 'She planted this garden. She will not be pruned.',
    moves: [
      { kind: 'attack', dmg: 11, label: 'Vine Lash', w: 3 },
      { kind: 'summon', label: 'Call the Brood', w: 2 },
      { kind: 'defend', block: 16, thorns: 3, label: 'Thorn Armor', w: 2 },
      { kind: 'buff', str: 2, label: 'Bloom', w: 1 },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Root Spears', w: 2 },
    ] },
};

export const RELICS = {
  wateringcan: { name: 'Brass Watering Can', glyph: '🫗', text: 'Heal 4 HP after every combat.' },
  sunlens:     { name: 'Sun Lens', glyph: '☀', text: '+1 Energy on the first turn of combat.' },
  thorncrown:  { name: 'Thorn Crown', glyph: '♛', text: 'Start combat with 3 Thorns.' },
  seedvault:   { name: 'Seed Vault', glyph: '✿', text: 'Draw 1 extra card on the first turn.' },
  amberheart:  { name: 'Amber Heart', glyph: '♥', text: '+10 Max HP, and heal 10 now.' },
  pollencompass:{ name: 'Pollen Compass', glyph: '✦', text: 'Gain 25% more gold from combat.' },
  glassboots:  { name: 'Glass Boots', glyph: '◆', text: 'Start combat with 7 Block.' },
  moonmoth:    { name: 'Moon Moth', glyph: '☾', text: 'Your Blight applies 1 extra stack.' },
  irontrowel:  { name: 'Iron Trowel', glyph: '⚒', text: 'Start combat with 1 Strength.' },
  luckyacorn:  { name: 'Lucky Acorn', glyph: '♣', text: 'Shops cost 20% less. Resting heals more.' },
};

export const EVENTS = [
  {
    id: 'fountain', title: 'The Singing Fountain', glyph: '⛲',
    body: 'A fountain hums in a forgotten corner. Its water smells of rain and old coins. Something glints at the bottom.',
    choices: [
      { label: 'Drink deeply', detail: 'Heal 14 HP', fx: { heal: 14 } },
      { label: 'Fish for the glint', detail: 'Gain 55 gold, lose 6 HP', fx: { gold: 55, selfDmg: 6 } },
      { label: 'Bottle the song', detail: 'Gain a random card', fx: { card: true } },
    ],
  },
  {
    id: 'moth', title: 'A Moth Made of Letters', glyph: '✉',
    body: 'A moth with envelope wings lands on your glove. The letter it carries is addressed to you, in your own handwriting, dated next spring.',
    choices: [
      { label: 'Read it', detail: 'Upgrade a random card', fx: { upgradeRandom: true } },
      { label: 'Trade it a secret', detail: 'Gain a relic, lose 8 Max HP', fx: { relic: true, maxHp: -8 } },
      { label: 'Let it fly', detail: 'Heal 8 HP, gain 25 gold', fx: { heal: 8, gold: 25 } },
    ],
  },
  {
    id: 'greenhouse-heart', title: 'The Greenhouse Heart', glyph: '❀',
    body: 'Behind a cracked pane, a great warm heart of amber beats slowly. Roots reach for your boots like curious fingers.',
    choices: [
      { label: 'Press your palm to it', detail: '+8 Max HP and heal 8', fx: { maxHp: 8, heal: 8 } },
      { label: 'Prune one root', detail: 'Remove a random starter card', fx: { removeStarter: true } },
      { label: 'Take a cutting', detail: 'Gain a rare card, take 7 damage', fx: { rareCard: true, selfDmg: 7 } },
    ],
  },
];

export const NODE_INFO = {
  combat:   { glyph: '⚔', label: 'Pests' },
  elite:    { glyph: '♞', label: 'Elite' },
  shop:     { glyph: '⚖', label: 'Shop' },
  rest:     { glyph: '☾', label: 'Rest' },
  event:    { glyph: '?', label: 'Mystery' },
  treasure: { glyph: '✦', label: 'Relic' },
  boss:     { glyph: '♛', label: 'Mother of Thorns' },
};

export const STATUS_INFO = {
  poison: { glyph: '☠', label: 'Blight', cls: 'poison' },
  str:    { glyph: '✊', label: 'Strength', cls: 'str' },
  weak:   { glyph: '🍂', label: 'Wilted', cls: 'weak' },
  vuln:   { glyph: '◎', label: 'Exposed', cls: 'vuln' },
  thorns: { glyph: '✜', label: 'Thorns', cls: 'thorns' },
  roots:  { glyph: '♧', label: 'Deep Roots', cls: 'buff' },
  bloom:  { glyph: '❀', label: 'Elder Bloom', cls: 'buff' },
};
