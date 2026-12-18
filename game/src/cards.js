/**
 * Suit definitions, counter-wheel relationships, and original card archetypes
 * for Astrolabe: Four-Suit Duel.
 */

export const SUITS = {
  pyre: {
    id: 'pyre',
    name: 'Pyre',
    color: '#ff5a36',
    glow: 'rgba(255, 90, 54, 0.45)',
    bgTop: '#3a1714',
    bgBottom: '#1d0d0d',
    beats: 'verdant',
    resonanceText: '+2 Damage',
    shortTag: 'BURN',
  },
  verdant: {
    id: 'verdant',
    name: 'Verdant',
    color: '#34d399',
    glow: 'rgba(52, 211, 153, 0.45)',
    bgTop: '#103326',
    bgBottom: '#0a1c15',
    beats: 'tide',
    resonanceText: '+2 Heal',
    shortTag: 'GROW',
  },
  tide: {
    id: 'tide',
    name: 'Tide',
    color: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.45)',
    bgTop: '#0f2d3c',
    bgBottom: '#091822',
    beats: 'bastion',
    resonanceText: 'Draw 1',
    shortTag: 'FLOW',
  },
  bastion: {
    id: 'bastion',
    name: 'Bastion',
    color: '#fbbf24',
    glow: 'rgba(251, 191, 36, 0.45)',
    bgTop: '#382a10',
    bgBottom: '#1b1509',
    beats: 'pyre',
    resonanceText: '+3 Ward',
    shortTag: 'WARD',
  },
};

export const SUIT_ORDER = ['pyre', 'verdant', 'tide', 'bastion'];

/**
 * Selectable Astral Relics that customize each match's strategy.
 */
export const RELICS = {
  sunfire_lens: {
    id: 'sunfire_lens',
    name: 'Sunfire Lens',
    suit: 'pyre',
    short: '+2 Dmg on 1st Counter/Pyre',
    desc: 'First Pyre or Counter-Break each turn deals +2 bonus damage.',
  },
  clockwork_aegis: {
    id: 'clockwork_aegis',
    name: 'Clockwork Aegis',
    suit: 'bastion',
    short: 'Start +4 Ward, +1 on Cycle',
    desc: 'Start the duel with 4 Ward. Cycling a card grants +1 Ward.',
  },
  aether_prism: {
    id: 'aether_prism',
    name: 'Aether Prism',
    suit: 'tide',
    short: '2 Resonances = +1 Mana',
    desc: 'Every 2 Resonances triggered refunds +1 Mana immediately.',
  },
};

export const RELIC_ORDER = ['sunfire_lens', 'clockwork_aegis', 'aether_prism'];

/**
 * Returns true if attackerSuit counters defenderSuit on the Astrolabe wheel:
 * Pyre > Verdant > Tide > Bastion > Pyre.
 */
export function isCounterSuit(attackerSuit, defenderSuit) {
  if (!attackerSuit || !defenderSuit) return false;
  return SUITS[attackerSuit]?.beats === defenderSuit;
}

/**
 * Original card templates (3 per suit = 12 archetypes, 2 copies each = 24-card deck).
 */
export const CARD_TEMPLATES = [
  // PYRE (Aggression & Direct Damage)
  {
    key: 'spark_dart',
    name: 'Cinder Dart',
    suit: 'pyre',
    cost: 1,
    power: 3,
    kind: 'attack',
    damage: 3,
    ward: 0,
    heal: 0,
    draw: 0,
    sap: 0,
    desc: 'Deal 3 dmg.',
    art: 'dart',
  },
  {
    key: 'ember_lance',
    name: 'Solar Lance',
    suit: 'pyre',
    cost: 2,
    power: 5,
    kind: 'attack',
    damage: 5,
    ward: 0,
    heal: 0,
    draw: 0,
    sap: 0,
    desc: 'Deal 5 dmg.',
    art: 'lance',
  },
  {
    key: 'crimson_nova',
    name: 'Forge Nova',
    suit: 'pyre',
    cost: 3,
    power: 7,
    kind: 'attack',
    damage: 7,
    ward: 1,
    heal: 0,
    draw: 0,
    sap: 0,
    desc: 'Deal 7 dmg. +1 Ward.',
    art: 'nova',
  },

  // VERDANT (Sustain, Drain & Growth)
  {
    key: 'thorn_sip',
    name: 'Briar Sip',
    suit: 'verdant',
    cost: 1,
    power: 2,
    kind: 'drain',
    damage: 2,
    ward: 0,
    heal: 2,
    draw: 0,
    sap: 0,
    desc: 'Deal 2 dmg. Heal 2.',
    art: 'thorn',
  },
  {
    key: 'canopy_mend',
    name: 'Grove Mend',
    suit: 'verdant',
    cost: 2,
    power: 4,
    kind: 'vital',
    damage: 0,
    ward: 2,
    heal: 4,
    draw: 1,
    sap: 0,
    desc: 'Heal 4, +2 Ward, Draw 1.',
    art: 'leaf',
  },
  {
    key: 'elder_fang',
    name: 'Bramble Fang',
    suit: 'verdant',
    cost: 3,
    power: 6,
    kind: 'drain',
    damage: 5,
    ward: 0,
    heal: 3,
    draw: 0,
    sap: 0,
    desc: 'Deal 5 dmg. Heal 3.',
    art: 'fang',
  },

  // TIDE (Tempo, Draw & Sap)
  {
    key: 'ripple_bolt',
    name: 'Aether Bolt',
    suit: 'tide',
    cost: 1,
    power: 2,
    kind: 'tempo',
    damage: 2,
    ward: 0,
    heal: 0,
    draw: 1,
    sap: 0,
    desc: 'Deal 2 dmg. Draw 1.',
    art: 'ripple',
  },
  {
    key: 'undertow',
    name: 'Undertow',
    suit: 'tide',
    cost: 2,
    power: 4,
    kind: 'sap',
    damage: 3,
    ward: 0,
    heal: 0,
    draw: 1,
    sap: 2,
    desc: 'Deal 3 dmg, Draw 1, Sap 2.',
    art: 'wave',
  },
  {
    key: 'astral_surge',
    name: 'Starlight Surge',
    suit: 'tide',
    cost: 3,
    power: 6,
    kind: 'tempo',
    damage: 5,
    ward: 2,
    heal: 0,
    draw: 1,
    sap: 0,
    desc: 'Deal 5 dmg, +2 Ward, Draw 1.',
    art: 'surge',
  },

  // BASTION (Armor, Counter-Fortify & Heavy Bash)
  {
    key: 'iron_buckler',
    name: 'Brass Buckler',
    suit: 'bastion',
    cost: 1,
    power: 4,
    kind: 'ward',
    damage: 0,
    ward: 4,
    heal: 0,
    draw: 0,
    sap: 0,
    desc: 'Gain 4 Ward.',
    art: 'buckler',
  },
  {
    key: 'shield_bash',
    name: 'Aegis Bash',
    suit: 'bastion',
    cost: 2,
    power: 5,
    kind: 'hybrid',
    damage: 3,
    ward: 3,
    heal: 0,
    draw: 0,
    sap: 0,
    desc: 'Deal 3 dmg. +3 Ward.',
    art: 'aegis',
  },
  {
    key: 'citadel_slam',
    name: 'Citadel Slam',
    suit: 'bastion',
    cost: 3,
    power: 7,
    kind: 'hybrid',
    damage: 5,
    ward: 4,
    heal: 0,
    draw: 0,
    sap: 0,
    desc: 'Deal 5 dmg. +4 Ward.',
    art: 'citadel',
  },
];

/**
 * Deterministic PRNG (Mulberry32) so seeded runs and screenshots are reproducible.
 */
export function createRng(seed = 1) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Builds and shuffles a 24-card deck (2 copies of each archetype).
 */
export function createDeck(rng = Math.random, owner = 'player') {
  const deck = [];
  let idx = 0;
  for (let copy = 0; copy < 2; copy++) {
    for (const tpl of CARD_TEMPLATES) {
      deck.push({
        ...tpl,
        uid: `${owner}_${tpl.key}_${copy}_${idx++}`,
      });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  return deck;
}
